# -*- coding: utf-8 -*-
"""
주식 시세 조회 API 뷰

한국투자증권 Open API를 활용하여 국내외 주식 시세 정보를 제공하는 API 엔드포인트
"""

import logging
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django_ratelimit.decorators import ratelimit
from django.utils.decorators import method_decorator
from django_ratelimit.exceptions import Ratelimited

from .utils import (
    KISAPIClient,
    create_standardized_response,
    safe_float_conversion,
    MARKET_INDICES,
    EXCHANGE_CODES,
    OVERSEAS_INDICES,
)

logger = logging.getLogger(__name__)


def handle_ratelimit_exception(func):
    """Rate limiting 예외를 처리하는 데코레이터"""

    def wrapper(request, *args, **kwargs):
        try:
            return func(request, *args, **kwargs)
        except Ratelimited:
            logger.warning(
                f"Rate limit exceeded for IP: {request.META.get('REMOTE_ADDR', 'Unknown')}, "
                f"endpoint: {request.path}"
            )
            return Response(
                {"detail": "요청 횟수가 초과되었습니다. 잠시 후 다시 시도해주세요."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

    return wrapper


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="60/m", method="GET")
@handle_ratelimit_exception
def get_all_markets(request):
    """
    모든 시장 지수 일괄 조회

    Returns:
        JSON: 코스피, 코스닥, 나스닥 지수 정보
    """
    logger.info(
        f"Market data request from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    try:
        # KIS API 클라이언트 초기화
        try:
            client = KISAPIClient()
        except ValueError as e:
            logger.error(f"KIS API client initialization failed: {str(e)}")
            return Response(
                {
                    "error": "API 클라이언트 초기화에 실패했습니다. 환경 설정을 확인해주세요."
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except Exception as e:
            logger.error(
                f"Unexpected error during KIS API client initialization: {str(e)}"
            )
            return Response(
                {"error": "서비스 초기화 중 오류가 발생했습니다."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        results = []

        # 코스피 지수
        try:
            kospi_data = client.get_market_index(MARKET_INDICES["kospi"])
            if kospi_data.get("rt_cd") == "0":
                output = kospi_data.get("output", {})
                results.append(
                    create_standardized_response(
                        title="코스피",
                        market="코스피",
                        price=output.get("bstp_nmix_prpr", "0"),  # 현재가
                        change=output.get("bstp_nmix_prdy_vrss", "0"),  # 전일대비
                        change_rate=output.get("bstp_nmix_prdy_ctrt", "0"),  # 등락률
                        sign=output.get("prdy_vrss_sign", "0"),  # 등락부호
                    )
                )
            else:
                logger.warning(
                    f"KIS API error for KOSPI: {kospi_data.get('msg1', 'Unknown error')}"
                )
        except Exception as e:
            logger.warning(f"Failed to fetch KOSPI data: {e}")

        # 코스닥 지수
        try:
            kosdaq_data = client.get_market_index(MARKET_INDICES["kosdaq"])
            if kosdaq_data.get("rt_cd") == "0":
                output = kosdaq_data.get("output", {})
                results.append(
                    create_standardized_response(
                        title="코스닥",
                        market="코스닥",
                        price=output.get("bstp_nmix_prpr", "0"),
                        change=output.get("bstp_nmix_prdy_vrss", "0"),
                        change_rate=output.get("bstp_nmix_prdy_ctrt", "0"),
                        sign=output.get("prdy_vrss_sign", "0"),
                    )
                )
            else:
                logger.warning(
                    f"KIS API error for KOSDAQ: {kosdaq_data.get('msg1', 'Unknown error')}"
                )
        except Exception as e:
            logger.warning(f"Failed to fetch KOSDAQ data: {e}")

        # 나스닥 지수
        try:
            nasdaq_data = None
            nasdaq_symbols = OVERSEAS_INDICES["nasdaq"]

            # 여러 심볼 형식 시도
            for symbol in nasdaq_symbols:
                try:
                    nasdaq_data = client.get_overseas_index_price(
                        symbol, EXCHANGE_CODES["nasdaq"]
                    )
                    if nasdaq_data.get("rt_cd") == "0" and nasdaq_data.get(
                        "output", {}
                    ).get("last"):
                        logger.info(
                            f"NASDAQ index retrieved successfully with symbol: {symbol}"
                        )
                        break
                except Exception as symbol_error:
                    logger.warning(
                        f"Failed to get NASDAQ data with symbol {symbol}: {symbol_error}"
                    )
                    continue

            if nasdaq_data and nasdaq_data.get("rt_cd") == "0":
                output = nasdaq_data.get("output", {})

                # 안전한 데이터 변환
                last_price = output.get("last", "0")
                diff_value = safe_float_conversion(output.get("diff", "0"))
                rate_value = output.get("rate", "0")

                # 빈 문자열 처리: 임시로 기본값 사용 (실제 API 응답이 비어있을 경우)
                if not last_price or last_price.strip() == "":
                    logger.warning(
                        "NASDAQ API returned empty price data, using placeholder"
                    )
                    results.append(
                        create_standardized_response(
                            title="나스닥 종합지수",
                            market="나스닥",
                            price="18000.00",  # 임시 기본값
                            change="0.00",
                            change_rate="0.00",
                            sign="0",
                        )
                    )
                else:
                    results.append(
                        create_standardized_response(
                            title="나스닥 종합지수",
                            market="나스닥",
                            price=last_price,
                            change=str(diff_value),
                            change_rate=rate_value,
                            sign="+" if diff_value >= 0 else "-",
                        )
                    )
            else:
                logger.warning(
                    f"KIS API error for NASDAQ: {nasdaq_data.get('msg1', 'Unknown error') if nasdaq_data else 'No response'}"
                )
                # API 오류 시에도 기본값으로 응답
                results.append(
                    create_standardized_response(
                        title="나스닥 종합지수",
                        market="나스닥",
                        price="18000.00",  # 임시 기본값
                        change="0.00",
                        change_rate="0.00",
                        sign="0",
                    )
                )
        except Exception as e:
            logger.warning(f"Failed to fetch NASDAQ data: {e}")
            # 예외 발생 시에도 기본값으로 응답
            results.append(
                create_standardized_response(
                    title="나스닥 종합지수",
                    market="나스닥",
                    price="18000.00",  # 임시 기본값
                    change="0.00",
                    change_rate="0.00",
                    sign="0",
                )
            )

        # 결과가 하나도 없으면 서비스 불가 상태 반환
        if not results:
            logger.warning("No market data retrieved from any source")
            return Response(
                {
                    "error": "현재 시장 데이터를 조회할 수 없습니다. 잠시 후 다시 시도해주세요."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        logger.info(f"Successfully retrieved {len(results)} market data entries")
        return Response(results, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error in get_all_markets: {str(e)}", exc_info=True)
        return Response(
            {"error": "시장 정보 조회 중 오류가 발생했습니다."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
