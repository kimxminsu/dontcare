import os
import sys
import urllib.request
import pandas as pd
import json
import requests
import re
import hashlib
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from .utils import (
    ImageExtractor,
    extract_publisher_from_naver_api,
    generate_content_hash,
)
from .models import NewsArticle
import logging

logger = logging.getLogger(__name__)

client_id = os.getenv("CLIENT_ID")
client_secret = os.getenv("CLIENT_SECRET")

query = urllib.parse.quote("오늘의 증권")
idx = 0
display = 100
start = 1
end = 1000
sort = "date"


def crawl_news(query, display=10, start=1, sort="date", end=None, extract_images=True):
    """
    네이버 뉴스 검색 API를 사용해 뉴스 데이터를 DataFrame으로 반환합니다.

    Args:
        query (str): 검색어
        display (int): 한 번에 가져올 뉴스 개수 (최대 100)
        start (int): 검색 시작 위치
        sort (str): 정렬 방식("sim", "date")
        end (int): 검색 종료 인덱스 (None이면 start+display 범위만)
        extract_images (bool): 이미지 추출 여부

    Returns:
        pd.DataFrame: 뉴스 데이터
    """
    if end is None:
        end = start + display

    # 결과를 담을 DataFrame 생성
    news_df = pd.DataFrame(
        columns=[
            "Title",
            "Original Link",
            "Link",
            "Description",
            "Publication Date",
            "Publisher",
            "Image URL",
            "Thumbnail Path",
        ]
    )
    idx = 0

    # HTML 태그 제거를 위한 정규식
    remove_tag = re.compile(r"<.*?>")

    # 이미지 추출기 초기화
    image_extractor = ImageExtractor() if extract_images else None

    for start_index in range(start, end, display):
        # URL 인코딩
        encoded_query = urllib.parse.quote(query)

        url = (
            "https://openapi.naver.com/v1/search/news.json?"
            + "query="
            + encoded_query
            + "&display="
            + str(display)
            + "&start="
            + str(start_index)
            + "&sort="
            + sort
        )

        # 요청 객체 생성 및 헤더 추가
        request = urllib.request.Request(url)
        request.add_header("X-Naver-Client-Id", client_id)
        request.add_header("X-Naver-Client-Secret", client_secret)

        # API 호출
        response = urllib.request.urlopen(request)
        rescode = response.getcode()

        if rescode == 200:
            response_body = response.read()
            response_dict = json.loads(response_body.decode("utf-8"))
            items = response_dict.get("items", [])

            for item in items:
                title = re.sub(remove_tag, "", item.get("title", ""))
                original_link = item.get("originallink", "")
                link = item.get("link", "")
                description = re.sub(remove_tag, "", item.get("description", ""))
                pub_date = re.sub(remove_tag, "", item.get("pubDate", ""))

                # 발행처 정보 추출
                publisher = extract_publisher_from_naver_api(item)

                # 이미지 관련 변수 초기화
                image_url = ""
                thumbnail_path = ""

                # 이미지 추출 및 저장
                if extract_images and image_extractor and original_link:
                    try:
                        logger.info(f"이미지 추출 시작: {title[:30]}...")
                        image_urls = image_extractor.extract_images_from_url(
                            original_link, max_images=1
                        )

                        if image_urls:
                            image_url = image_urls[0]
                            thumbnail_path = image_extractor.download_and_save_image(
                                image_url, title
                            )
                            if thumbnail_path:
                                logger.info(f"이미지 저장 완료: {thumbnail_path}")
                            else:
                                logger.warning(f"이미지 저장 실패: {image_url}")
                        else:
                            logger.info(f"추출된 이미지 없음: {original_link}")

                    except Exception as e:
                        logger.error(f"이미지 처리 중 오류: {str(e)}")

                news_df.loc[idx] = [
                    title,
                    original_link,
                    link,
                    description,
                    pub_date,
                    publisher,
                    image_url,
                    thumbnail_path,
                ]
                idx += 1
        else:
            print("Error Code:" + str(rescode))
            break

    return news_df


@csrf_exempt
@require_http_methods(["GET", "POST"])
def crawl_news_api(request):
    """
    네이버 뉴스 크롤링 API 엔드포인트
    GET/POST 요청을 통해 "오늘의 증권" 뉴스를 크롤링하고 이미지도 추출합니다.
    """
    try:
        # 파라미터 가져오기 (GET과 POST 모두 지원)
        if request.method == "GET":
            display = int(request.GET.get("display", 10))
            start = int(request.GET.get("start", 1))
            sort_param = request.GET.get("sort", "sim")
            extract_images = request.GET.get("extract_images", "true").lower() == "true"
        else:  # POST
            data = json.loads(request.body) if request.body else {}
            display = int(data.get("display", 10))
            start = int(data.get("start", 1))
            sort_param = data.get("sort", "sim")
            extract_images = data.get("extract_images", True)

        # 파라미터 검증
        display = min(max(display, 1), 100)  # 1~100 사이로 제한
        start = max(start, 1)  # 1 이상
        if sort_param not in ["sim", "date"]:
            sort_param = "sim"

        # 네이버 API 키 확인
        if not client_id or not client_secret:
            return JsonResponse(
                {
                    "success": False,
                    "error": "네이버 API 키가 설정되지 않았습니다.",
                    "message": "CLIENT_ID와 CLIENT_SECRET을 확인해주세요.",
                },
                status=500,
            )

        print(
            f"크롤링 시작 - display: {display}, start: {start}, sort: {sort_param}, extract_images: {extract_images}"
        )
        print(
            f"API 키 확인 - Client ID: {client_id[:4]}***{client_id[-4:] if len(client_id) > 8 else '***'}"
        )

        # 크롤링 실행
        query = "오늘의 증권"
        news_df = crawl_news(
            query, display, start, sort_param, extract_images=extract_images
        )

        # DataFrame을 JSON으로 변환
        if news_df.empty:
            return JsonResponse(
                {
                    "success": False,
                    "error": "크롤링된 뉴스가 없습니다.",
                    "message": "검색 결과가 없거나 API 오류가 발생했습니다.",
                },
                status=404,
            )

        # 뉴스 데이터를 DB에 저장하고 응답용 리스트 생성
        news_list = []
        saved_count = 0
        duplicate_count = 0

        for index, row in news_df.iterrows():
            try:
                # 중복 방지를 위한 해시 생성
                content_hash = generate_content_hash(row["Title"], row["Link"])

                # 중복 확인
                if NewsArticle.objects.filter(content_hash=content_hash).exists():
                    duplicate_count += 1
                    logger.info(f"중복 뉴스 건너뛰기: {row['Title'][:30]}...")
                    continue

                # 새 뉴스 기사 생성
                news_article = NewsArticle(
                    title=row["Title"],
                    description=row["Description"],
                    link=row["Link"],
                    original_link=row["Original Link"],
                    pub_date=row["Publication Date"],
                    publisher=row["Publisher"] or "",
                    image_url=row["Image URL"] or "",
                    content_hash=content_hash,
                )

                # 썸네일 이미지가 있으면 설정
                if row["Thumbnail Path"]:
                    news_article.thumbnail_image = row["Thumbnail Path"]

                news_article.save()
                saved_count += 1

                # 응답용 데이터 추가
                news_item = {
                    "id": news_article.id,
                    "title": news_article.title,
                    "original_link": news_article.original_link,
                    "link": news_article.link,
                    "description": news_article.description,
                    "publication_date": news_article.pub_date,
                    "publisher": news_article.publisher,
                    "image_url": news_article.image_url,
                    "thumbnail_image": (
                        news_article.thumbnail_image.url
                        if news_article.thumbnail_image
                        else None
                    ),
                }
                news_list.append(news_item)

            except Exception as e:
                logger.error(f"뉴스 저장 중 오류: {str(e)}")
                # 저장 실패해도 크롤링된 데이터는 응답에 포함
                news_list.append(
                    {
                        "title": row["Title"],
                        "original_link": row["Original Link"],
                        "link": row["Link"],
                        "description": row["Description"],
                        "publication_date": row["Publication Date"],
                        "publisher": row["Publisher"] or "",
                        "image_url": row["Image URL"] or "",
                        "thumbnail_image": None,
                    }
                )

        return JsonResponse(
            {
                "success": True,
                "total_count": len(news_df),
                "saved_count": saved_count,
                "duplicate_count": duplicate_count,
                "display": display,
                "start": start,
                "sort": sort_param,
                "extract_images": extract_images,
                "items": news_list,
            }
        )

    except json.JSONDecodeError:
        return JsonResponse(
            {
                "success": False,
                "error": "잘못된 JSON 형식",
                "message": "POST 요청 시 올바른 JSON을 전송해주세요.",
            },
            status=400,
        )
    except ValueError as e:
        return JsonResponse(
            {
                "success": False,
                "error": "잘못된 파라미터",
                "message": f"숫자 형식이 올바르지 않습니다: {str(e)}",
            },
            status=400,
        )
    except urllib.error.HTTPError as e:
        error_response = e.read().decode("utf-8")
        print(f"네이버 API 오류: {e.code} - {error_response}")

        if e.code == 401:
            return JsonResponse(
                {
                    "success": False,
                    "error": "네이버 API 인증 실패",
                    "message": "API 키가 유효하지 않습니다. 네이버 개발자 센터에서 키를 확인해주세요.",
                    "details": {"status_code": e.code, "response": error_response},
                },
                status=401,
            )
        else:
            return JsonResponse(
                {
                    "success": False,
                    "error": f"네이버 API 오류 ({e.code})",
                    "message": "네이버 API 요청에 실패했습니다.",
                    "details": {"status_code": e.code, "response": error_response},
                },
                status=502,
            )
    except Exception as e:
        print(f"예상치 못한 오류: {str(e)}")
        return JsonResponse(
            {
                "success": False,
                "error": "서버 오류",
                "message": f"예상치 못한 오류가 발생했습니다: {str(e)}",
            },
            status=500,
        )
