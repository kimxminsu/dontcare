import os
import sys
import urllib.request
import pandas as pd
import json
import requests
import re
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

client_id = os.getenv("CLIENT_ID")
client_secret = os.getenv("CLIENT_SECRET")

query = urllib.parse.quote("오늘의 증권")
idx = 0
display = 100
start = 1
end = 1000
sort = "sim"


def crawl_news(query, display=10, start=1, sort="sim", end=None):
    """
    네이버 뉴스 검색 API를 사용해 뉴스 데이터를 DataFrame으로 반환합니다.

    Args:
        query (str): 검색어
        display (int): 한 번에 가져올 뉴스 개수 (최대 100)
        start (int): 검색 시작 위치
        sort (str): 정렬 방식("sim", "date")
        end (int): 검색 종료 인덱스 (None이면 start+display 범위만)

    Returns:
        pd.DataFrame: 뉴스 데이터 (Title, Original Link, Link, Description, Publication Date)
    """
    if end is None:
        end = start + display

    # 결과를 담을 DataFrame 생성
    news_df = pd.DataFrame(
        columns=["Title", "Original Link", "Link", "Description", "Publication Date"]
    )
    idx = 0

    # HTML 태그 제거를 위한 정규식
    remove_tag = re.compile(r"<.*?>")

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

                news_df.loc[idx] = [title, original_link, link, description, pub_date]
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
    GET/POST 요청을 통해 "오늘의 증권" 뉴스를 크롤링합니다.
    """
    try:
        # 파라미터 가져오기 (GET과 POST 모두 지원)
        if request.method == "GET":
            display = int(request.GET.get("display", 10))
            start = int(request.GET.get("start", 1))
            sort_param = request.GET.get("sort", "sim")
        else:  # POST
            data = json.loads(request.body) if request.body else {}
            display = int(data.get("display", 10))
            start = int(data.get("start", 1))
            sort_param = data.get("sort", "sim")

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

        print(f"크롤링 시작 - display: {display}, start: {start}, sort: {sort_param}")
        print(
            f"API 키 확인 - Client ID: {client_id[:4]}***{client_id[-4:] if len(client_id) > 8 else '***'}"
        )

        # 크롤링 실행
        query = "오늘의 증권"
        news_df = crawl_news(query, display, start, sort_param)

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

        # DataFrame을 dict 리스트로 변환
        news_list = []
        for index, row in news_df.iterrows():
            news_list.append(
                {
                    "title": row["Title"],
                    "original_link": row["Original Link"],
                    "link": row["Link"],
                    "description": row["Description"],
                    "publication_date": row["Publication Date"],
                }
            )

        return JsonResponse(
            {
                "success": True,
                "total_count": len(news_list),
                "display": display,
                "start": start,
                "sort": sort_param,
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
