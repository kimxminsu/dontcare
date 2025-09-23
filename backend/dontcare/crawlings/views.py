import urllib
import hashlib
from django.shortcuts import render
from django.http import JsonResponse
from django.views import View
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework.exceptions import (
    ValidationError,
    PermissionDenied,
    NotFound,
    AuthenticationFailed,
)
from django_ratelimit.decorators import ratelimit
from django.utils.decorators import method_decorator
from django_ratelimit.exceptions import Ratelimited
import os
import pandas as pd
import json
import re
import requests
from bs4 import BeautifulSoup
from urllib.parse import urlparse
import logging

from .models import NewsArticle, NewsCrawlingLog
from .serializers import (
    NewsArticleSerializer,
    NewsSearchRequestSerializer,
    NewsSearchResponseSerializer,
    NewsCrawlingLogSerializer,
)

# 로거 설정
logger = logging.getLogger(__name__)

# 네이버 API 키
client_id = os.getenv("CLIENT_ID")
client_secret = os.getenv("CLIENT_SECRET")


def handle_ratelimit_exception(func):
    """
    Rate limiting 예외를 처리하는 데코레이터 (accounts 앱과 동일한 패턴)
    """

    def wrapper(self, request, *args, **kwargs):
        try:
            return func(self, request, *args, **kwargs)
        except Ratelimited:
            logger.warning(
                f"Rate limit exceeded for IP: {request.META.get('REMOTE_ADDR', 'Unknown')}, endpoint: {request.path}"
            )
            return Response(
                {"detail": "요청 횟수가 초과되었습니다. 잠시 후 다시 시도해주세요."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

    return wrapper


def handle_authentication_exception(func):
    """
    JWT 인증 예외를 처리하는 데코레이터 (accounts 앱과 동일한 패턴)
    """

    def wrapper(self, request, *args, **kwargs):
        try:
            return func(self, request, *args, **kwargs)
        except AuthenticationFailed as e:
            logger.warning(
                f"Authentication failed for IP: {request.META.get('REMOTE_ADDR', 'Unknown')}, endpoint: {request.path}, error: {str(e)}"
            )
            return Response(
                {"detail": "인증에 실패했습니다. 유효한 토큰을 제공해주세요."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        except PermissionDenied as e:
            logger.warning(
                f"Permission denied for IP: {request.META.get('REMOTE_ADDR', 'Unknown')}, endpoint: {request.path}, error: {str(e)}"
            )
            return Response(
                {"detail": "이 작업을 수행할 권한이 없습니다."},
                status=status.HTTP_403_FORBIDDEN,
            )

    return wrapper


def generate_content_hash(title, link):
    """
    제목과 링크를 기반으로 해시값 생성 (중복 방지용)
    """
    content = f"{title}|{link}"
    return hashlib.sha256(content.encode("utf-8")).hexdigest()


def extract_publisher_from_link(link):
    """
    링크에서 발행처 정보를 추출하는 함수
    """
    if not link:
        return None

    try:
        parsed_url = urlparse(link)
        domain = parsed_url.netloc.lower()

        # 주요 언론사 도메인 매핑
        publisher_mapping = {
            "news.chosun.com": "조선일보",
            "www.chosun.com": "조선일보",
            "news.joins.com": "중앙일보",
            "www.joongang.co.kr": "중앙일보",
            "news.donga.com": "동아일보",
            "www.donga.com": "동아일보",
            "news.hankyung.com": "한국경제",
            "www.hankyung.com": "한국경제",
            "biz.chosun.com": "조선비즈",
            "www.mk.co.kr": "매일경제",
            "news.mk.co.kr": "매일경제",
            "www.edaily.co.kr": "이데일리",
            "news.mt.co.kr": "머니투데이",
            "www.mt.co.kr": "머니투데이",
            "www.yonhapnews.co.kr": "연합뉴스",
            "news.yonhapnews.co.kr": "연합뉴스",
            "www.yna.co.kr": "연합뉴스",
            "newsis.com": "뉴시스",
            "www.newsis.com": "뉴시스",
            "news.kbs.co.kr": "KBS",
            "imnews.imbc.com": "MBC",
            "news.sbs.co.kr": "SBS",
            "news.jtbc.joins.com": "JTBC",
            "news.tvchosun.com": "TV조선",
            "news.mbn.co.kr": "MBN",
            "www.etnews.com": "전자신문",
            "biz.newdaily.co.kr": "뉴데일리",
            "www.fnnews.com": "파이낸셜뉴스",
            "fnews.com": "파이낸셜뉴스",
            "www.asiae.co.kr": "아시아경제",
            "view.asiae.co.kr": "아시아경제",
            "www.sedaily.com": "서울경제",
            "news.heraldcorp.com": "헤럴드경제",
            "biz.heraldcorp.com": "헤럴드경제",
            "www.wowtv.co.kr": "한국경제TV",
            "news.wowtv.co.kr": "한국경제TV",
        }

        return publisher_mapping.get(domain, domain.replace("www.", "").split(".")[0])

    except Exception as e:
        logger.warning(f"Failed to extract publisher from link {link}: {str(e)}")
        return None


def crawl_and_save_securities_news(display=10, start=1, sort="sim"):
    """
    "오늘의 증권" 뉴스를 크롤링하고 DB에 저장하는 함수

    Args:
        display (int): 한 번에 가져올 뉴스 개수 (기본값 10, 최대 100)
        start (int): 검색 시작 위치 (기본값 1)
        sort (str): 정렬 방식 ("sim": 정확도순, "date": 날짜순)

    Returns:
        dict: 크롤링 및 저장 결과
    """
    search_query = "오늘의 증권"
    crawling_log = None

    try:
        # URL 인코딩
        encoded_query = urllib.parse.quote(search_query)

        # 네이버 뉴스 검색 API URL
        url = f"https://openapi.naver.com/v1/search/news.json?query={encoded_query}&display={display}&start={start}&sort={sort}"

        # 헤더 설정
        headers = {
            "X-Naver-Client-Id": client_id,
            "X-Naver-Client-Secret": client_secret,
        }

        # API 요청
        response = requests.get(url, headers=headers)

        if response.status_code != 200:
            error_msg = f"API 요청 실패: {response.status_code}"
            logger.error(
                f"Naver API request failed: {error_msg}, response: {response.text}"
            )

            # 실패 로그 생성
            crawling_log = NewsCrawlingLog.objects.create(
                search_query=search_query,
                total_found=0,
                total_crawled=0,
                total_saved=0,
                status="FAILED",
                error_message=error_msg,
            )

            return {
                "success": False,
                "action": "crawl",  # 필수 필드 추가
                "error": error_msg,
                "message": response.text,
                "log_id": crawling_log.id if crawling_log else None,
            }

        data = response.json()
        total_found = data.get("total", 0)
        items = data.get("items", [])

        # 크롤링 로그 생성
        crawling_log = NewsCrawlingLog.objects.create(
            search_query=search_query,
            total_found=total_found,
            total_crawled=len(items),
            total_saved=0,  # 나중에 업데이트
            status="SUCCESS",
        )

        # HTML 태그 제거를 위한 함수
        def clean_html(text):
            soup = BeautifulSoup(text, "html.parser")
            return soup.get_text()

        # 뉴스 데이터 처리 및 저장
        saved_count = 0
        saved_items = []
        duplicate_count = 0

        for item in items:
            try:
                # 데이터 정제
                title = clean_html(item.get("title", ""))
                link = item.get("link", "")
                original_link = item.get("originallink", link)
                description = clean_html(item.get("description", ""))
                pub_date = item.get("pubDate", "")

                # 발행처 추출
                publisher = extract_publisher_from_link(original_link)

                # 해시값 생성 (중복 방지용)
                content_hash = generate_content_hash(title, link)

                # 중복 체크
                if NewsArticle.objects.filter(content_hash=content_hash).exists():
                    duplicate_count += 1
                    logger.info(f"Duplicate news article skipped: {title[:50]}...")
                    continue

                # 뉴스 기사 저장
                news_article = NewsArticle.objects.create(
                    title=title,
                    description=description,
                    link=link,
                    original_link=original_link,
                    pub_date=pub_date,
                    publisher=publisher,
                    content_hash=content_hash,
                )

                saved_count += 1
                saved_items.append(
                    {
                        "id": news_article.id,
                        "title": title,
                        "link": link,
                        "original_link": original_link,
                        "description": description,
                        "pub_date": pub_date,
                        "publisher": publisher,
                        "created_at": news_article.created_at.isoformat(),
                        "updated_at": news_article.updated_at.isoformat(),
                    }
                )

                logger.info(f"News article saved: [{publisher}] {title[:50]}...")

            except Exception as e:
                logger.error(f"Failed to save news article: {str(e)}, item: {item}")
                continue

        # 크롤링 로그 업데이트
        crawling_log.total_saved = saved_count
        if saved_count < len(items):
            crawling_log.status = "PARTIAL"
            if duplicate_count > 0:
                crawling_log.error_message = f"중복 제거: {duplicate_count}건"
        crawling_log.save()

        logger.info(
            f"Securities news crawling completed: found={total_found}, crawled={len(items)}, saved={saved_count}, duplicates={duplicate_count}"
        )

        return {
            "success": True,
            "total_found": total_found,
            "total_crawled": len(items),
            "total_saved": saved_count,
            "duplicate_count": duplicate_count,
            "items": saved_items,
            "log_id": crawling_log.id,
        }

    except Exception as e:
        error_msg = f"크롤링 중 오류 발생: {str(e)}"
        logger.error(f"Unexpected error during crawling: {error_msg}")

        # 오류 로그 업데이트
        if crawling_log:
            crawling_log.status = "FAILED"
            crawling_log.error_message = error_msg
            crawling_log.save()
        else:
            crawling_log = NewsCrawlingLog.objects.create(
                search_query=search_query,
                total_found=0,
                total_crawled=0,
                total_saved=0,
                status="FAILED",
                error_message=error_msg,
            )

        return {
            "success": False,
            "action": "crawl",  # 필수 필드 추가
            "error": "크롤링 중 오류 발생",
            "message": str(e),
            "log_id": crawling_log.id if crawling_log else None,
        }


# Create your views here.
@method_decorator(
    ratelimit(key="ip", rate="5/m", method=["GET", "POST"]), name="dispatch"
)
class NewsView(APIView):
    """
    "오늘의 증권" 뉴스 크롤링 및 조회 API
    - 네이버 API를 통해 증권 뉴스를 크롤링하고 DB에 저장
    - 저장된 뉴스 조회 기능 제공
    - JWT 토큰 인증 필요
    """

    # JWT 인증이 필요한 API로 설정
    permission_classes = [permissions.IsAuthenticated]

    @handle_ratelimit_exception
    @handle_authentication_exception
    def get(self, request):
        """
        GET 요청 처리 - 증권 뉴스 크롤링 실행 또는 저장된 뉴스 조회

        Query Parameters:
        - action (str): "crawl" (크롤링 실행) 또는 "list" (저장된 뉴스 조회) (기본값: "crawl")
        - display (int): 크롤링 시 한 번에 가져올 뉴스 개수 (기본값: 10, 최대: 100)
        - start (int): 크롤링 시 검색 시작 위치 (기본값: 1)
        - sort (str): 크롤링 시 정렬 방식 ("sim": 정확도순, "date": 날짜순, 기본값: "sim")
        - page (int): 조회 시 페이지 번호 (기본값: 1)
        - page_size (int): 조회 시 페이지당 개수 (기본값: 20)

        Headers:
        - Authorization: Bearer <JWT_ACCESS_TOKEN>
        """

        # 네이버 API 키 확인
        if not client_id or not client_secret:
            logger.error("Naver API keys not configured")
            return Response(
                {
                    "success": False,
                    "error": "네이버 API 키가 설정되지 않았습니다.",
                    "message": ".env 파일에 CLIENT_ID와 CLIENT_SECRET을 설정해주세요.",
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        action = request.GET.get("action", "crawl")
        user_email = (
            request.user.email if request.user.is_authenticated else "Anonymous"
        )

        try:
            if action == "list":
                # 저장된 뉴스 조회
                page = int(request.GET.get("page", 1))
                page_size = min(
                    int(request.GET.get("page_size", 20)), 100
                )  # 최대 100개로 제한

                offset = (page - 1) * page_size
                articles = NewsArticle.objects.all()[offset : offset + page_size]
                total_count = NewsArticle.objects.count()

                # Serializer를 사용한 데이터 직렬화
                articles_serializer = NewsArticleSerializer(articles, many=True)

                response_data = {
                    "success": True,
                    "action": "list",
                    "total_count": total_count,
                    "page": page,
                    "page_size": page_size,
                    "has_next": total_count > offset + page_size,
                    "items": articles_serializer.data,
                }

                logger.info(
                    f"Securities news list requested by user: {user_email}, page={page}, page_size={page_size}"
                )

                # 응답 시리얼라이저로 검증 (개발/디버깅 목적)
                response_serializer = NewsSearchResponseSerializer(data=response_data)
                if response_serializer.is_valid():
                    return Response(response_serializer.data, status=status.HTTP_200_OK)
                else:
                    logger.warning(
                        f"Response serializer validation failed: {response_serializer.errors}"
                    )
                    return Response(response_data, status=status.HTTP_200_OK)

            else:
                # 크롤링 실행 - 요청 파라미터 검증
                request_data = {
                    "action": action,
                    "display": int(request.GET.get("display", 10)),
                    "start": int(request.GET.get("start", 1)),
                    "sort": request.GET.get("sort", "sim"),
                }

                # 요청 시리얼라이저로 파라미터 검증
                request_serializer = NewsSearchRequestSerializer(data=request_data)
                request_serializer.is_valid(raise_exception=True)

                validated_data = request_serializer.validated_data
                display = validated_data["display"]
                start = validated_data["start"]
                sort_option = validated_data["sort"]

                logger.info(
                    f"Securities news crawling requested by user: {user_email}, display={display}, start={start}, sort={sort_option}, IP={request.META.get('REMOTE_ADDR', 'Unknown')}"
                )

                result = crawl_and_save_securities_news(display, start, sort_option)

                # 성공 시 사용자 정보 추가 로깅
                if result["success"]:
                    logger.info(
                        f"Securities news crawling completed successfully by user: {user_email}, saved={result.get('total_saved', 0)} articles"
                    )

                # 응답 시리얼라이저로 검증 (개발/디버깅 목적)
                response_serializer = NewsSearchResponseSerializer(data=result)
                if response_serializer.is_valid():
                    return Response(
                        response_serializer.data,
                        status=(
                            status.HTTP_200_OK
                            if result["success"]
                            else status.HTTP_500_INTERNAL_SERVER_ERROR
                        ),
                    )
                else:
                    logger.warning(
                        f"Response serializer validation failed: {response_serializer.errors}"
                    )
                    return Response(
                        result,
                        status=(
                            status.HTTP_200_OK
                            if result["success"]
                            else status.HTTP_500_INTERNAL_SERVER_ERROR
                        ),
                    )

        except ValueError as e:
            logger.warning(
                f"Invalid parameter in securities news request by user: {user_email}, error: {str(e)}"
            )
            return Response(
                {
                    "success": False,
                    "error": "잘못된 파라미터",
                    "message": "숫자 형식의 파라미터가 올바르지 않습니다.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        except Exception as e:
            logger.error(
                f"Unexpected error in securities news request by user: {user_email}, error: {str(e)}"
            )
            return Response(
                {"success": False, "error": "서버 오류", "message": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    @handle_ratelimit_exception
    def post(self, request):
        """
        POST 요청 처리 - JSON 형태로 크롤링 조건 받기

        Request Body:
        {
            "action": "crawl" | "list",
            "display": 10,
            "start": 1,
            "sort": "sim",
            "page": 1,
            "page_size": 20
        }
        """

        # 네이버 API 키 확인
        if not client_id or not client_secret:
            logger.error("Naver API keys not configured")
            return Response(
                {
                    "success": False,
                    "error": "네이버 API 키가 설정되지 않았습니다.",
                    "message": ".env 파일에 CLIENT_ID와 CLIENT_SECRET을 설정해주세요.",
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        try:
            data = request.data

            # 요청 시리얼라이저로 파라미터 검증
            request_serializer = NewsSearchRequestSerializer(data=data)
            request_serializer.is_valid(raise_exception=True)

            validated_data = request_serializer.validated_data
            action = validated_data["action"]
            user_email = (
                request.user.email if request.user.is_authenticated else "Anonymous"
            )

            if action == "list":
                # 저장된 뉴스 조회
                page = validated_data["page"]
                page_size = validated_data["page_size"]

                offset = (page - 1) * page_size
                articles = NewsArticle.objects.all()[offset : offset + page_size]
                total_count = NewsArticle.objects.count()

                # Serializer를 사용한 데이터 직렬화
                articles_serializer = NewsArticleSerializer(articles, many=True)

                response_data = {
                    "success": True,
                    "action": "list",
                    "total_count": total_count,
                    "page": page,
                    "page_size": page_size,
                    "has_next": total_count > offset + page_size,
                    "items": articles_serializer.data,
                }

                logger.info(
                    f"Securities news list requested (POST) by user: {user_email}, page={page}, page_size={page_size}"
                )

                return Response(response_data, status=status.HTTP_200_OK)

            else:
                # 크롤링 실행
                display = validated_data["display"]
                start = validated_data["start"]
                sort_option = validated_data["sort"]

                logger.info(
                    f"Securities news crawling requested (POST) by user: {user_email}, display={display}, start={start}, sort={sort_option}, IP={request.META.get('REMOTE_ADDR', 'Unknown')}"
                )

                result = crawl_and_save_securities_news(display, start, sort_option)

                # 성공 시 사용자 정보 추가 로깅
                if result["success"]:
                    logger.info(
                        f"Securities news crawling completed successfully (POST) by user: {user_email}, saved={result.get('total_saved', 0)} articles"
                    )

                return Response(
                    result,
                    status=(
                        status.HTTP_200_OK
                        if result["success"]
                        else status.HTTP_500_INTERNAL_SERVER_ERROR
                    ),
                )

        except ValidationError as e:
            logger.warning(
                f"Validation error in securities news request by user: {user_email}, error: {str(e)}"
            )
            return Response(
                {
                    "success": False,
                    "error": "입력 파라미터 오류",
                    "message": str(e),
                    "details": e.detail if hasattr(e, "detail") else None,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        except Exception as e:
            logger.error(
                f"Unexpected error in securities news POST request by user: {user_email}, error: {str(e)}"
            )
            return Response(
                {"success": False, "error": "서버 오류", "message": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
