# -*- coding: utf-8 -*-
"""
주식 시세 조회 API 뷰

yfinance를 활용하여 해외 주식 지수 정보를 제공하는 API 엔드포인트
"""

import logging
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import APIException
from django_ratelimit.decorators import ratelimit
from django_ratelimit.exceptions import Ratelimited

from .utils import (
    create_standardized_response,
    get_all_stock_data,
    get_stock_data,
    get_enhanced_stock_data,
    STOCK_SYMBOLS,
    # 한국 주식 관련 imports 추가
    get_all_kr_stock_data,
    get_kr_stock_data,
    get_enhanced_kr_stock_data,
    STOCK_SYMBOLS_KR,
)

logger = logging.getLogger(__name__)


class StockAPIException(APIException):
    """주식 API 관련 커스텀 예외"""

    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = (
        "주식 데이터 서비스를 일시적으로 사용할 수 없습니다. 잠시 후 다시 시도해주세요."
    )
    default_code = "stock_api_error"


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


def handle_stock_api_exceptions(func):
    """주식 API 예외를 처리하는 데코레이터"""

    def wrapper(request, *args, **kwargs):
        try:
            return func(request, *args, **kwargs)
        except Exception as e:
            logger.error(
                f"Unexpected error in stock API from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}, error: {str(e)}"
            )
            raise StockAPIException(
                detail="예상치 못한 오류가 발생했습니다. 잠시 후 다시 시도해주세요."
            )

    return wrapper


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="60/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_all_markets(request):
    """
    모든 해외 지수 일괄 조회 (yfinance 사용)

    Returns:
        JSON: S&P 500, NASDAQ, Dow Jones, Nikkei 225 지수 정보
    """
    logger.info(
        f"Market data request from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    # yfinance 가이드 기반 주식 데이터 조회
    try:
        logger.info("Starting stock data retrieval...")
        results = get_all_stock_data()

        logger.info(f"Retrieved {len(results)} stock data entries")

        # 각 결과 로깅
        for i, result in enumerate(results):
            logger.info(
                f"Stock {i+1}: {result.get('symbol', 'Unknown')} - {result.get('name', 'Unknown')}"
            )

        # 결과가 하나도 없으면 서비스 불가 상태 반환
        if not results:
            logger.warning("No stock data retrieved")
            raise StockAPIException(
                detail="현재 주식 데이터를 조회할 수 없습니다. 잠시 후 다시 시도해주세요."
            )

        logger.info("Returning stock data successfully")
        return Response(results, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Failed to fetch stock data: {str(e)}")
        # 예외가 발생해도 기본값은 get_all_stock_data() 내부에서 처리됨
        # 하지만 완전히 실패한 경우를 대비해 최종 fallback
        from .utils import get_default_stock_data

        fallback_results = []
        for symbol in STOCK_SYMBOLS.keys():
            fallback_data = get_default_stock_data(symbol)
            fallback_data["error"] = str(e)
            fallback_results.append(fallback_data)

        return Response(fallback_results, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="30/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_individual_stock(request, symbol):
    """
    개별 주식 상세 정보 조회 (배당, 분할 정보 포함)

    Args:
        symbol: 주식 심볼 (AAPL, MSFT 등)

    Returns:
        JSON: 개별 주식 상세 정보
    """
    logger.info(
        f"Individual stock request for {symbol} from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    # 심볼 유효성 검사
    if symbol.upper() not in STOCK_SYMBOLS:
        return Response(
            {
                "error": f"Symbol {symbol} not supported. Available symbols: {list(STOCK_SYMBOLS.keys())}"
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        # 상세 주식 데이터 조회
        stock_data = get_enhanced_stock_data(symbol.upper())

        if "error" in stock_data:
            logger.warning(f"Failed to get data for {symbol}: {stock_data['error']}")

        return Response(stock_data, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error fetching data for {symbol}: {str(e)}")
        from .utils import get_default_stock_data

        fallback_data = get_default_stock_data(symbol.upper())
        fallback_data["error"] = str(e)
        return Response(fallback_data, status=status.HTTP_200_OK)


# 한국 주식 관련 API 뷰들
@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="60/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_all_kr_markets(request):
    """
    모든 한국 주식 일괄 조회 (yfinance 사용)

    Returns:
        JSON: 삼성전자, SK하이닉스, NAVER 등 주요 한국 주식 정보
    """
    logger.info(
        f"Korean market data request from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    try:
        logger.info("Starting Korean stock data retrieval...")
        results = get_all_kr_stock_data()

        logger.info(f"Retrieved {len(results)} Korean stock data entries")

        for i, result in enumerate(results):
            logger.info(
                f"Korean Stock {i+1}: {result.get('symbol', 'Unknown')} - {result.get('name', 'Unknown')}"
            )

        return Response(results, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error in Korean market data retrieval: {str(e)}")

        # 에러 발생 시 기본값들로 응답
        from .utils import get_default_kr_stock_data

        fallback_results = []

        for symbol in STOCK_SYMBOLS_KR.keys():
            fallback_data = get_default_kr_stock_data(symbol)
            fallback_data["error"] = str(e)
            fallback_results.append(fallback_data)

        return Response(fallback_results, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="30/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_individual_kr_stock(request, symbol):
    """
    개별 한국 주식 상세 정보 조회

    Args:
        symbol: 한국 주식 심볼 (005930.KS, 000660.KS 등)

    Returns:
        JSON: 개별 한국 주식 상세 정보
    """
    logger.info(
        f"Individual Korean stock request for {symbol} from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    # .KS 접미사가 없으면 자동으로 추가
    if not symbol.endswith(".KS") and not symbol.endswith(".KQ"):
        symbol = f"{symbol}.KS"

    # 심볼 유효성 검사
    if symbol not in STOCK_SYMBOLS_KR:
        return Response(
            {
                "error": f"Korean stock symbol {symbol} not supported. Available symbols: {list(STOCK_SYMBOLS_KR.keys())}"
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        # 상세 한국 주식 데이터 조회
        stock_data = get_enhanced_kr_stock_data(symbol)

        if "error" in stock_data:
            logger.warning(
                f"Failed to get Korean stock data for {symbol}: {stock_data['error']}"
            )

        return Response(stock_data, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error fetching Korean stock data for {symbol}: {str(e)}")
        from .utils import get_default_kr_stock_data

        fallback_data = get_default_kr_stock_data(symbol)
        fallback_data["error"] = str(e)
        return Response(fallback_data, status=status.HTTP_200_OK)


# === 해외 지수 API 뷰 ===


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="30/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_all_us_indexes(request):
    """
    모든 해외 지수 조회 (나스닥, S&P500)

    Returns:
        JSON: 해외 지수 리스트
    """
    logger.info(
        f"All US indexes request from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    try:
        from .utils import get_all_us_indexes_data, INDEX_SYMBOLS_US

        # 모든 해외 지수 데이터 조회
        indexes_data = get_all_us_indexes_data()

        response_data = {
            "message": "해외 지수 데이터 조회 성공",
            "data": indexes_data,
            "count": len(indexes_data),
            "available_indexes": list(INDEX_SYMBOLS_US.keys()),
        }

        return Response(response_data, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error fetching all US indexes: {str(e)}")

        # Fallback 데이터
        from .utils import get_default_us_index_data, INDEX_SYMBOLS_US

        fallback_results = []

        for symbol in INDEX_SYMBOLS_US.keys():
            fallback_data = get_default_us_index_data(symbol)
            fallback_data["error"] = str(e)
            fallback_results.append(fallback_data)

        return Response(fallback_results, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="30/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_individual_us_index(request, symbol):
    """
    개별 해외 지수 상세 정보 조회

    Args:
        symbol: 해외 지수 심볼 (^IXIC, ^GSPC)

    Returns:
        JSON: 개별 해외 지수 상세 정보
    """
    logger.info(
        f"Individual US index request for {symbol} from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    from .utils import INDEX_SYMBOLS_US

    # 심볼 유효성 검사
    if symbol not in INDEX_SYMBOLS_US:
        return Response(
            {
                "error": f"US index symbol {symbol} not supported. Available symbols: {list(INDEX_SYMBOLS_US.keys())}"
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from .utils import get_us_index_data

        # 해외 지수 데이터 조회
        index_data = get_us_index_data(symbol)

        if "error" in index_data:
            logger.warning(
                f"Failed to get US index data for {symbol}: {index_data['error']}"
            )

        return Response(index_data, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error fetching US index data for {symbol}: {str(e)}")
        from .utils import get_default_us_index_data

        fallback_data = get_default_us_index_data(symbol)
        fallback_data["error"] = str(e)
        return Response(fallback_data, status=status.HTTP_200_OK)


# === 국내 지수 API 뷰 ===


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="30/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_all_kr_indexes(request):
    """
    모든 국내 지수 조회 (코스피, 코스닥)

    Returns:
        JSON: 국내 지수 리스트
    """
    logger.info(
        f"All Korean indexes request from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    try:
        from .utils import get_all_kr_indexes_data, INDEX_SYMBOLS_KR

        # 모든 국내 지수 데이터 조회
        indexes_data = get_all_kr_indexes_data()

        response_data = {
            "message": "국내 지수 데이터 조회 성공",
            "data": indexes_data,
            "count": len(indexes_data),
            "available_indexes": list(INDEX_SYMBOLS_KR.keys()),
        }

        return Response(response_data, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error fetching all Korean indexes: {str(e)}")

        # Fallback 데이터
        from .utils import get_default_kr_index_data, INDEX_SYMBOLS_KR

        fallback_results = []

        for symbol in INDEX_SYMBOLS_KR.keys():
            fallback_data = get_default_kr_index_data(symbol)
            fallback_data["error"] = str(e)
            fallback_results.append(fallback_data)

        return Response(fallback_results, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
@ratelimit(key="ip", rate="30/m", method="GET")
@handle_ratelimit_exception
@handle_stock_api_exceptions
def get_individual_kr_index(request, symbol):
    """
    개별 국내 지수 상세 정보 조회

    Args:
        symbol: 국내 지수 심볼 (^KS11, ^KQ11)

    Returns:
        JSON: 개별 국내 지수 상세 정보
    """
    logger.info(
        f"Individual Korean index request for {symbol} from IP: {request.META.get('REMOTE_ADDR', 'Unknown')}"
    )

    from .utils import INDEX_SYMBOLS_KR

    # 심볼 유효성 검사
    if symbol not in INDEX_SYMBOLS_KR:
        return Response(
            {
                "error": f"Korean index symbol {symbol} not supported. Available symbols: {list(INDEX_SYMBOLS_KR.keys())}"
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        from .utils import get_kr_index_data

        # 국내 지수 데이터 조회
        index_data = get_kr_index_data(symbol)

        if "error" in index_data:
            logger.warning(
                f"Failed to get Korean index data for {symbol}: {index_data['error']}"
            )

        return Response(index_data, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Error fetching Korean index data for {symbol}: {str(e)}")
        from .utils import get_default_kr_index_data

        fallback_data = get_default_kr_index_data(symbol)
        fallback_data["error"] = str(e)
        return Response(fallback_data, status=status.HTTP_200_OK)
