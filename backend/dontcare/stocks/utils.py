# -*- coding: utf-8 -*-
"""
주식 시세 조회 유틸리티

yfinance를 활용하여 해외 주식 지수 정보를 제공하는 유틸리티
"""

import logging
import time
import random
from typing import Dict
from functools import wraps
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

# 외부 라이브러리 imports
try:
    import yfinance as yf
    import pandas as pd
    import requests

    YF_AVAILABLE = True
except ImportError as e:
    logger.warning(f"yfinance or related libraries not available: {e}")
    YF_AVAILABLE = False

# Rate limiting을 위한 글로벌 변수들
_last_api_call = None
_api_call_count = 0
_rate_limit_window = datetime.now()


def rate_limit_decorator(min_interval=2.0, max_calls_per_minute=10):
    """
    API 호출에 rate limiting을 적용하는 데코레이터

    Args:
        min_interval: 최소 호출 간격 (초)
        max_calls_per_minute: 분당 최대 호출 수
    """

    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            global _last_api_call, _api_call_count, _rate_limit_window

            current_time = datetime.now()

            # 분당 호출 수 제한 체크
            if current_time - _rate_limit_window > timedelta(minutes=1):
                _api_call_count = 0
                _rate_limit_window = current_time

            if _api_call_count >= max_calls_per_minute:
                wait_time = 60 - (current_time - _rate_limit_window).seconds
                logger.warning(f"Rate limit reached. Waiting {wait_time} seconds...")
                time.sleep(wait_time)
                _api_call_count = 0
                _rate_limit_window = datetime.now()

            # 최소 간격 체크
            if _last_api_call is not None:
                elapsed = (current_time - _last_api_call).total_seconds()
                if elapsed < min_interval:
                    wait_time = min_interval - elapsed
                    logger.info(f"Rate limiting: waiting {wait_time:.2f} seconds")
                    time.sleep(wait_time)

            _last_api_call = datetime.now()
            _api_call_count += 1

            return func(*args, **kwargs)

        return wrapper

    return decorator


def retry_on_429(max_retries=3, base_delay=1.0):
    """
    429 에러 발생 시 exponential backoff로 재시도하는 데코레이터

    Args:
        max_retries: 최대 재시도 횟수
        base_delay: 기본 대기 시간 (초)
    """

    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(max_retries + 1):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    error_str = str(e).lower()

                    # 429 에러나 rate limit 관련 에러 체크
                    if (
                        "429" in error_str
                        or "too many requests" in error_str
                        or "rate limit" in error_str
                    ):
                        if attempt < max_retries:
                            # Exponential backoff with jitter
                            delay = base_delay * (2**attempt) + random.uniform(0, 1)
                            logger.warning(
                                f"429 error on attempt {attempt + 1}/{max_retries + 1}. "
                                f"Retrying in {delay:.2f} seconds..."
                            )
                            time.sleep(delay)
                            continue
                        else:
                            logger.error(
                                f"Max retries reached for 429 error. Falling back to default data."
                            )
                            return None
                    else:
                        # 다른 종류의 에러는 즉시 재발생
                        raise e
            return None

        return wrapper

    return decorator


# 간단한 메모리 캐시 구현
_cache = {}
_cache_timestamps = {}


def get_cached_data(symbol: str, max_age_minutes=5):
    """
    캐시된 데이터 조회

    Args:
        symbol: 주식 심볼
        max_age_minutes: 캐시 최대 유효 시간 (분)

    Returns:
        캐시된 데이터 또는 None
    """
    if symbol not in _cache or symbol not in _cache_timestamps:
        return None

    cache_time = _cache_timestamps[symbol]
    current_time = datetime.now()

    if current_time - cache_time > timedelta(minutes=max_age_minutes):
        # 캐시 만료
        del _cache[symbol]
        del _cache_timestamps[symbol]
        return None

    logger.info(f"Using cached data for {symbol}")
    return _cache[symbol]


def set_cached_data(symbol: str, data: dict):
    """
    데이터를 캐시에 저장

    Args:
        symbol: 주식 심볼
        data: 저장할 데이터
    """
    _cache[symbol] = data
    _cache_timestamps[symbol] = datetime.now()
    logger.info(f"Cached data for {symbol}")


def clear_cache():
    """캐시 초기화"""
    global _cache, _cache_timestamps
    _cache.clear()
    _cache_timestamps.clear()
    logger.info("Cache cleared")


def create_standardized_response(
    title: str, market: str, price: str, change: str, change_rate: str, sign: str
) -> Dict[str, str]:
    """
    표준화된 응답 형식으로 데이터 변환

    Args:
        title: 종목명
        market: 시장명
        price: 현재가
        change: 전일대비
        change_rate: 등락률
        sign: 등락부호 (0: 보합, 1: 상승, 2: 하락)

    Returns:
        표준화된 응답 데이터
    """
    return {
        "title": title,
        "market": market,
        "price": price or "0",
        "change": change or "0",
        "changeRate": change_rate or "0.00",
        "sign": sign or "0",
    }


# yfinance용 주요 종목 심볼과 정보
STOCK_SYMBOLS = {
    "AAPL": {"name": "Apple Inc", "sector": "Technology"},
    "MSFT": {"name": "Microsoft Corporation", "sector": "Technology"},
    "GOOGL": {"name": "Alphabet Inc", "sector": "Technology"},
    "TSLA": {"name": "Tesla Inc", "sector": "Consumer Cyclical"},
    "AMZN": {"name": "Amazon.com Inc", "sector": "Consumer Cyclical"},
    "NVDA": {"name": "NVIDIA Corporation", "sector": "Technology"},
}

# 한국 주식 심볼과 정보 (KRX - 한국거래소)
STOCK_SYMBOLS_KR = {
    "005930.KS": {"name": "삼성전자", "sector": "Technology", "market": "KOSPI"},
    "000660.KS": {"name": "SK하이닉스", "sector": "Technology", "market": "KOSPI"},
    "035420.KS": {
        "name": "NAVER",
        "sector": "Communication Services",
        "market": "KOSPI",
    },
    "035720.KS": {
        "name": "카카오",
        "sector": "Communication Services",
        "market": "KOSPI",
    },
    "051910.KS": {"name": "LG화학", "sector": "Materials", "market": "KOSPI"},
    "005380.KS": {"name": "현대차", "sector": "Consumer Cyclical", "market": "KOSPI"},
}

# 해외 지수 심볼과 정보
INDEX_SYMBOLS_US = {
    "^IXIC": {"name": "NASDAQ Composite", "type": "Index", "market": "NASDAQ"},
    "^GSPC": {"name": "S&P 500", "type": "Index", "market": "NYSE"},
}

# 국내 지수 심볼과 정보
INDEX_SYMBOLS_KR = {
    "^KS11": {"name": "KOSPI", "type": "Index", "market": "KRX"},
    "^KQ11": {"name": "KOSDAQ", "type": "Index", "market": "KRX"},
}


# yfinance 관련 함수들 - 429 에러 회피 강화
@rate_limit_decorator(min_interval=5.0, max_calls_per_minute=5)
@retry_on_429(max_retries=2, base_delay=3.0)
def get_stock_data(symbol: str) -> dict:
    """
    개별 주식 데이터 조회 (429 에러 회피 강화)

    Args:
        symbol: 주식 심볼 (예: AAPL)

    Returns:
        주식 데이터
    """
    logger.info(f"Requested data for {symbol}")

    # 먼저 캐시 확인 (더 긴 캐시 시간으로 API 호출 빈도 감소)
    cached_data = get_cached_data(symbol, max_age_minutes=15)
    if cached_data is not None:
        return cached_data

    try:
        if not YF_AVAILABLE:
            raise Exception("yfinance library not available")

        # User-Agent 설정으로 API 제한 완화
        session = requests.Session()
        session.headers.update(
            {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
        )

        # 1단계: 최소한의 데이터로 시도
        try:
            hist = yf.download(
                symbol, period="2d", progress=False, session=session, timeout=10
            )
        except Exception as e1:
            logger.warning(f"First attempt failed for {symbol}: {str(e1)}")
            # 2단계: 더 짧은 기간으로 재시도
            try:
                time.sleep(random.uniform(2, 4))  # 추가 대기
                hist = yf.download(symbol, period="1d", progress=False, timeout=5)
            except Exception as e2:
                logger.warning(f"Second attempt failed for {symbol}: {str(e2)}")
                # 3단계: 완전히 실패 시 빈 DataFrame으로 설정
                hist = pd.DataFrame()

        if hist.empty:
            raise Exception("No historical data available")

        # yf.download() 결과 처리
        latest = hist.iloc[-1]
        previous = hist.iloc[-2] if len(hist) > 1 else latest

        # Column 접근 방식 조정 (yf.download는 MultiIndex를 가질 수 있음)
        if isinstance(hist.columns, pd.MultiIndex):
            # MultiIndex인 경우 (symbol이 포함된 경우)
            close_col = (
                ("Close", symbol)
                if ("Close", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Close"][0]
            )
            open_col = (
                ("Open", symbol)
                if ("Open", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Open"][0]
            )
            high_col = (
                ("High", symbol)
                if ("High", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "High"][0]
            )
            low_col = (
                ("Low", symbol)
                if ("Low", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Low"][0]
            )
            volume_col = (
                ("Volume", symbol)
                if ("Volume", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Volume"][0]
            )

            current_close = float(latest[close_col])
            previous_close = (
                float(previous[close_col]) if len(hist) > 1 else float(latest[open_col])
            )
            open_price = float(latest[open_col])
            high_price = float(latest[high_col])
            low_price = float(latest[low_col])
            volume = int(latest[volume_col])
        else:
            # 일반 컬럼인 경우
            current_close = float(latest["Close"])
            previous_close = (
                float(previous["Close"]) if len(hist) > 1 else float(latest["Open"])
            )
            open_price = float(latest["Open"])
            high_price = float(latest["High"])
            low_price = float(latest["Low"])
            volume = int(latest["Volume"])

        change = current_close - previous_close
        change_percent = (change / previous_close * 100) if previous_close != 0 else 0

        data = {
            "symbol": symbol,
            "name": STOCK_SYMBOLS.get(symbol, {}).get("name", symbol),
            "sector": STOCK_SYMBOLS.get(symbol, {}).get("sector", "Unknown"),
            "price": current_close,
            "open": open_price,
            "high": high_price,
            "low": low_price,
            "volume": volume,
            "previous_close": previous_close,
            "change": change,
            "change_percent": change_percent,
            "date": hist.index[-1].strftime("%Y-%m-%d"),
            "data_source": "yfinance_download",
        }

        # 캐시에 저장
        set_cached_data(symbol, data)

        logger.info(f"Successfully retrieved real data for {symbol}")
        return data

    except Exception as e:
        error_msg = str(e).lower()

        # 구체적인 에러 타입별 로깅
        if "429" in error_msg or "too many requests" in error_msg:
            logger.warning(f"Yahoo Finance API rate limit exceeded for {symbol}")
        elif "expecting value" in error_msg or "json" in error_msg:
            logger.warning(
                f"Invalid JSON response for {symbol} (likely due to 429 error)"
            )
        elif "connection" in error_msg or "timeout" in error_msg:
            logger.warning(f"Network connection issue for {symbol}: {str(e)}")
        else:
            logger.warning(f"Unexpected error for {symbol}: {str(e)}")

        logger.warning(f"Falling back to default data for {symbol}")

        # 기본값 반환
        default_data = get_default_stock_data(symbol)
        set_cached_data(symbol, default_data)  # 기본값도 캐싱하여 재시도 방지
        return default_data


def get_multiple_stocks_data(symbols: list) -> dict:
    """
    429 에러 대응이 강화된 다중 주식 데이터 조회

    Args:
        symbols: 주식 심볼 리스트

    Returns:
        각 심볼별 데이터가 포함된 딕셔너리
    """
    if not YF_AVAILABLE:
        logger.error("yfinance library not installed")
        return {"error": "yfinance not installed"}

    results = {}

    # 개별적으로 조회 (rate limiting 적용됨)
    for i, symbol in enumerate(symbols):
        logger.info(f"Processing {symbol} ({i+1}/{len(symbols)})")

        try:
            # get_stock_data는 이미 rate limiting과 retry가 적용됨
            stock_data = get_stock_data(symbol)
            results[symbol] = stock_data

            # 각 요청 사이에 추가 대기 (안전장치)
            if i < len(symbols) - 1:  # 마지막이 아닐 때만
                time.sleep(random.uniform(1.5, 2.5))

        except Exception as e:
            logger.error(f"Failed to get data for {symbol}: {str(e)}")
            results[symbol] = get_default_stock_data(symbol)
            results[symbol]["note"] = "Using default data due to API error"

    logger.info(f"Completed processing {len(results)} stocks")
    return results


def get_default_stock_data(symbol: str) -> dict:
    """
    기본값 주식 데이터 반환 (API 오류 시 사용)

    Args:
        symbol: 주식 심볼

    Returns:
        기본값 데이터
    """
    default_data = {
        "AAPL": {"price": 220.00, "name": "Apple Inc", "sector": "Technology"},
        "MSFT": {
            "price": 430.00,
            "name": "Microsoft Corporation",
            "sector": "Technology",
        },
        "GOOGL": {"price": 160.00, "name": "Alphabet Inc", "sector": "Technology"},
        "TSLA": {"price": 240.00, "name": "Tesla Inc", "sector": "Consumer Cyclical"},
        "AMZN": {
            "price": 170.00,
            "name": "Amazon.com Inc",
            "sector": "Consumer Cyclical",
        },
        "NVDA": {"price": 450.00, "name": "NVIDIA Corporation", "sector": "Technology"},
    }

    data = default_data.get(
        symbol, {"price": 0.00, "name": "Unknown", "sector": "Unknown"}
    )

    return {
        "symbol": symbol,
        "name": data["name"],
        "sector": data["sector"],
        "price": data["price"],
        "open": data["price"],
        "high": data["price"],
        "low": data["price"],
        "volume": 0,
        "previous_close": data["price"],
        "change": 0.00,
        "change_percent": 0.00,
        "date": "N/A",
        "data_source": "default",
    }


# === 해외 지수 조회 함수들 ===


@rate_limit_decorator(min_interval=5.0, max_calls_per_minute=5)
@retry_on_429(max_retries=2, base_delay=3.0)
def get_us_index_data(symbol: str) -> dict:
    """
    해외 지수 데이터 조회 (나스닥, S&P500)

    Args:
        symbol: 지수 심볼 (예: ^IXIC, ^GSPC)

    Returns:
        지수 데이터
    """
    logger.info(f"Requested index data for {symbol}")

    if not YF_AVAILABLE:
        logger.error("yfinance library not available")
        return get_default_us_index_data(symbol)

    try:
        ticker = yf.Ticker(symbol)

        # 최근 1일 데이터 조회
        hist = ticker.history(period="1d", interval="1m")

        if hist.empty:
            logger.warning(f"No historical data for {symbol}")
            return get_default_us_index_data(symbol)

        # 가장 최근 데이터
        latest_data = hist.iloc[-1]

        # 전일 종가 (어제 데이터)
        hist_yesterday = ticker.history(period="2d", interval="1d")
        previous_close = latest_data["Close"]
        if len(hist_yesterday) > 1:
            previous_close = hist_yesterday.iloc[-2]["Close"]

        # 변화율 계산
        current_price = latest_data["Close"]
        change = current_price - previous_close
        change_percent = (change / previous_close) * 100 if previous_close > 0 else 0

        return {
            "symbol": symbol,
            "name": INDEX_SYMBOLS_US.get(symbol, {}).get("name", symbol),
            "type": INDEX_SYMBOLS_US.get(symbol, {}).get("type", "Index"),
            "market": INDEX_SYMBOLS_US.get(symbol, {}).get("market", "US"),
            "price": round(float(current_price), 2),
            "open": round(float(latest_data["Open"]), 2),
            "high": round(float(latest_data["High"]), 2),
            "low": round(float(latest_data["Low"]), 2),
            "volume": (
                int(latest_data["Volume"]) if not pd.isna(latest_data["Volume"]) else 0
            ),
            "previous_close": round(float(previous_close), 2),
            "change": round(float(change), 2),
            "change_percent": round(float(change_percent), 2),
            "date": hist.index[-1].strftime("%Y-%m-%d"),
            "data_source": "yfinance",
        }

    except Exception as e:
        logger.error(f"Error fetching data for {symbol}: {str(e)}")
        return get_default_us_index_data(symbol)


def get_multiple_us_indexes_data(symbols: list) -> dict:
    """
    다중 해외 지수 데이터 조회

    Args:
        symbols: 지수 심볼 리스트

    Returns:
        각 심볼별 데이터가 포함된 딕셔너리
    """
    if not YF_AVAILABLE:
        logger.error("yfinance library not installed")
        return {"error": "yfinance not installed"}

    results = {}

    for i, symbol in enumerate(symbols):
        logger.info(f"Processing index {symbol} ({i+1}/{len(symbols)})")

        try:
            index_data = get_us_index_data(symbol)
            results[symbol] = index_data

            # 각 요청 사이에 추가 대기
            if i < len(symbols) - 1:
                time.sleep(random.uniform(1.5, 2.5))

        except Exception as e:
            logger.error(f"Failed to get data for index {symbol}: {str(e)}")
            results[symbol] = get_default_us_index_data(symbol)
            results[symbol]["note"] = "Using default data due to API error"

    logger.info(f"Completed processing {len(results)} indexes")
    return results


def get_default_us_index_data(symbol: str) -> dict:
    """
    기본값 해외 지수 데이터 반환

    Args:
        symbol: 지수 심볼

    Returns:
        기본값 데이터
    """
    default_data = {
        "^IXIC": {"price": 17000.00, "name": "NASDAQ Composite"},
        "^GSPC": {"price": 5500.00, "name": "S&P 500"},
    }

    data = default_data.get(symbol, {"price": 0.00, "name": "Unknown Index"})

    return {
        "symbol": symbol,
        "name": data["name"],
        "type": "Index",
        "market": "US",
        "price": data["price"],
        "open": data["price"],
        "high": data["price"],
        "low": data["price"],
        "volume": 0,
        "previous_close": data["price"],
        "change": 0.00,
        "change_percent": 0.00,
        "date": "N/A",
        "data_source": "default",
    }


def get_all_us_indexes_data() -> list:
    """
    모든 해외 지수 데이터 조회

    Returns:
        지수 데이터 리스트
    """
    symbols = list(INDEX_SYMBOLS_US.keys())

    try:
        indexes_data = get_multiple_us_indexes_data(symbols)
        if "error" in indexes_data:
            return [get_default_us_index_data(symbol) for symbol in symbols]

        result = list(indexes_data.values())
        return result

    except Exception as e:
        logger.error(f"Error in get_all_us_indexes_data: {str(e)}")
        return [get_default_us_index_data(symbol) for symbol in symbols]


def get_all_stock_data() -> list:
    """
    yfinance 가이드를 기반으로 한 모든 주식 데이터 조회
    yf.download()을 사용하여 효율적으로 배치 처리

    Returns:
        주식 데이터 리스트
    """
    # 조회할 주식 심볼들
    symbols = list(STOCK_SYMBOLS.keys())

    try:
        # 배치로 모든 데이터 조회 (가이드 권장 방법)
        stocks_data = get_multiple_stocks_data(symbols)

        if "error" in stocks_data:
            logger.error(f"Batch fetch failed: {stocks_data['error']}")
            # 에러 시 기본값들로 대체
            return [get_default_stock_data(symbol) for symbol in symbols]

        results = []
        for symbol in symbols:
            if symbol in stocks_data and "error" not in stocks_data[symbol]:
                results.append(stocks_data[symbol])
            else:
                logger.warning(f"Using default data for {symbol}")
                results.append(get_default_stock_data(symbol))

        logger.info(f"Successfully processed {len(results)} stocks")
        return results

    except Exception as e:
        logger.error(f"Failed to get all stock data: {str(e)}")
        # 전체 실패 시 모든 심볼에 대해 기본값 반환
        return [get_default_stock_data(symbol) for symbol in symbols]


@rate_limit_decorator(min_interval=8.0, max_calls_per_minute=3)
@retry_on_429(max_retries=1, base_delay=5.0)
def get_enhanced_stock_data(symbol: str) -> dict:
    """
    개별 주식에 대한 상세 정보 조회 (배당, 분할 등 포함)
    더 엄격한 rate limiting 적용 (상세 데이터는 더 많은 API 호출 필요)

    Args:
        symbol: 주식 심볼

    Returns:
        상세 주식 데이터
    """
    # 먼저 캐시 확인 (상세 데이터는 더 오래 캐싱)
    cache_key = f"{symbol}_enhanced"
    cached_data = get_cached_data(cache_key, max_age_minutes=30)
    if cached_data is not None:
        return cached_data

    try:
        if not YF_AVAILABLE:
            raise Exception("yfinance library not available")

        # 기본 데이터 가져오기 (이미 rate limited)
        basic_data = get_stock_data(symbol)
        if "error" in basic_data:
            return basic_data

        # User-Agent 설정
        session = requests.Session()
        session.headers.update(
            {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
        )

        # 429 에러 방지: yf.download 사용으로 안정성 향상
        try:

            # download 방식으로 1년 데이터 조회
            hist_1year = yf.download(
                symbol, period="1y", progress=False, session=session
            )

            if not hist_1year.empty:
                # MultiIndex 처리
                if isinstance(hist_1year.columns, pd.MultiIndex):
                    high_col = [col for col in hist_1year.columns if col[0] == "High"][
                        0
                    ]
                    low_col = [col for col in hist_1year.columns if col[0] == "Low"][0]
                    week_52_high = float(hist_1year[high_col].max())
                    week_52_low = float(hist_1year[low_col].min())
                else:
                    week_52_high = float(hist_1year["High"].max())
                    week_52_low = float(hist_1year["Low"].min())

                # 기본 정보에 안전하게 계산된 추가 정보 포함
                basic_data.update(
                    {
                        "52_week_high": week_52_high,
                        "52_week_low": week_52_low,
                        "enhanced": True,
                        "enhancement_source": "calculated_from_history",
                    }
                )
            else:
                # 히스토리 데이터도 없으면 기본값
                basic_data.update(
                    {
                        "52_week_high": basic_data.get("price", 0),
                        "52_week_low": basic_data.get("price", 0),
                        "enhanced": False,
                        "enhancement_source": "fallback_to_current_price",
                    }
                )

        except Exception as e:
            logger.warning(f"Could not fetch enhanced data for {symbol}: {e}")
            basic_data["enhanced"] = False

        # 캐시에 저장
        set_cached_data(cache_key, basic_data)
        return basic_data

    except Exception as e:
        logger.error(f"Failed to get enhanced data for {symbol}: {e}")
        fallback_data = get_default_stock_data(symbol)
        fallback_data["enhanced"] = False
        set_cached_data(cache_key, fallback_data)
        return fallback_data


# 한국 주식 관련 함수들
@rate_limit_decorator(min_interval=5.0, max_calls_per_minute=5)
@retry_on_429(max_retries=2, base_delay=3.0)
def get_kr_stock_data(symbol: str) -> dict:
    """
    개별 한국 주식 데이터 조회 (429 에러 회피 강화)

    Args:
        symbol: 한국 주식 심볼 (예: 005930.KS)

    Returns:
        한국 주식 데이터
    """
    logger.info(f"Requested Korean stock data for {symbol}")

    # 먼저 캐시 확인
    cache_key = f"kr_{symbol}"
    cached_data = get_cached_data(cache_key, max_age_minutes=15)
    if cached_data is not None:
        return cached_data

    try:
        if not YF_AVAILABLE:
            raise Exception("yfinance library not available")

        # User-Agent 설정으로 API 제한 완화
        session = requests.Session()
        session.headers.update(
            {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
        )

        # 단계적 fallback 전략으로 API 제한 회피
        try:
            hist = yf.download(
                symbol, period="2d", progress=False, session=session, timeout=10
            )
        except Exception as e1:
            logger.warning(f"First attempt failed for Korean stock {symbol}: {str(e1)}")
            try:
                time.sleep(random.uniform(2, 4))
                hist = yf.download(symbol, period="1d", progress=False, timeout=5)
            except Exception as e2:
                logger.warning(
                    f"Second attempt failed for Korean stock {symbol}: {str(e2)}"
                )
                hist = pd.DataFrame()

        if hist.empty:
            raise Exception("No historical data available")

        # yf.download() 결과 처리
        latest = hist.iloc[-1]
        previous = hist.iloc[-2] if len(hist) > 1 else latest

        # Column 접근 방식 조정
        if isinstance(hist.columns, pd.MultiIndex):
            close_col = (
                ("Close", symbol)
                if ("Close", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Close"][0]
            )
            open_col = (
                ("Open", symbol)
                if ("Open", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Open"][0]
            )
            high_col = (
                ("High", symbol)
                if ("High", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "High"][0]
            )
            low_col = (
                ("Low", symbol)
                if ("Low", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Low"][0]
            )
            volume_col = (
                ("Volume", symbol)
                if ("Volume", symbol) in hist.columns
                else hist.columns[hist.columns.get_level_values(0) == "Volume"][0]
            )

            current_close = float(latest[close_col])
            previous_close = (
                float(previous[close_col]) if len(hist) > 1 else float(latest[open_col])
            )
            open_price = float(latest[open_col])
            high_price = float(latest[high_col])
            low_price = float(latest[low_col])
            volume = int(latest[volume_col])
        else:
            current_close = float(latest["Close"])
            previous_close = (
                float(previous["Close"]) if len(hist) > 1 else float(latest["Open"])
            )
            open_price = float(latest["Open"])
            high_price = float(latest["High"])
            low_price = float(latest["Low"])
            volume = int(latest["Volume"])

        change = current_close - previous_close
        change_percent = (change / previous_close * 100) if previous_close != 0 else 0

        data = {
            "symbol": symbol,
            "name": STOCK_SYMBOLS_KR.get(symbol, {}).get("name", symbol),
            "sector": STOCK_SYMBOLS_KR.get(symbol, {}).get("sector", "Unknown"),
            "market": STOCK_SYMBOLS_KR.get(symbol, {}).get("market", "KRX"),
            "price": current_close,
            "open": open_price,
            "high": high_price,
            "low": low_price,
            "volume": volume,
            "previous_close": previous_close,
            "change": change,
            "change_percent": change_percent,
            "date": hist.index[-1].strftime("%Y-%m-%d"),
            "data_source": "yfinance_download_kr",
            "currency": "KRW",
        }

        # 캐시에 저장
        set_cached_data(cache_key, data)

        logger.info(f"Successfully retrieved Korean stock data for {symbol}")
        return data

    except Exception as e:
        error_msg = str(e).lower()

        # 구체적인 에러 타입별 로깅
        if "429" in error_msg or "too many requests" in error_msg:
            logger.warning(
                f"Yahoo Finance API rate limit exceeded for Korean stock {symbol}"
            )
        elif "expecting value" in error_msg or "json" in error_msg:
            logger.warning(
                f"Invalid JSON response for Korean stock {symbol} (likely due to 429 error)"
            )
        elif "connection" in error_msg or "timeout" in error_msg:
            logger.warning(
                f"Network connection issue for Korean stock {symbol}: {str(e)}"
            )
        else:
            logger.warning(f"Unexpected error for Korean stock {symbol}: {str(e)}")

        logger.warning(f"Falling back to default data for Korean stock {symbol}")

        # 기본값 반환
        default_data = get_default_kr_stock_data(symbol)
        set_cached_data(cache_key, default_data)
        return default_data


def get_multiple_kr_stocks_data(symbols: list) -> dict:
    """
    429 에러 대응이 강화된 다중 한국 주식 데이터 조회

    Args:
        symbols: 한국 주식 심볼 리스트

    Returns:
        각 심볼별 데이터가 포함된 딕셔너리
    """
    if not YF_AVAILABLE:
        logger.error("yfinance library not installed")
        return {"error": "yfinance not installed"}

    results = {}

    # 개별적으로 순차 조회 (rate limiting 적용됨)
    for i, symbol in enumerate(symbols):
        logger.info(f"Processing Korean stock {symbol} ({i+1}/{len(symbols)})")

        try:
            stock_data = get_kr_stock_data(symbol)
            results[symbol] = stock_data

            # 각 요청 사이에 추가 대기
            if i < len(symbols) - 1:
                time.sleep(random.uniform(2.0, 3.0))

        except Exception as e:
            logger.error(f"Failed to get Korean stock data for {symbol}: {str(e)}")
            results[symbol] = get_default_kr_stock_data(symbol)
            results[symbol]["note"] = "Using default data due to API error"

    logger.info(f"Completed processing {len(results)} Korean stocks")
    return results


def get_default_kr_stock_data(symbol: str) -> dict:
    """
    기본값 한국 주식 데이터 반환 (API 오류 시 사용)

    Args:
        symbol: 한국 주식 심볼

    Returns:
        기본값 데이터
    """
    default_data = {
        "005930.KS": {
            "price": 75000,
            "name": "삼성전자",
            "sector": "Technology",
            "market": "KOSPI",
        },
        "000660.KS": {
            "price": 128000,
            "name": "SK하이닉스",
            "sector": "Technology",
            "market": "KOSPI",
        },
        "035420.KS": {
            "price": 180000,
            "name": "NAVER",
            "sector": "Communication Services",
            "market": "KOSPI",
        },
        "035720.KS": {
            "price": 45000,
            "name": "카카오",
            "sector": "Communication Services",
            "market": "KOSPI",
        },
        "051910.KS": {
            "price": 380000,
            "name": "LG화학",
            "sector": "Materials",
            "market": "KOSPI",
        },
        "005380.KS": {
            "price": 190000,
            "name": "현대차",
            "sector": "Consumer Cyclical",
            "market": "KOSPI",
        },
    }

    data = default_data.get(
        symbol, {"price": 0, "name": "Unknown", "sector": "Unknown", "market": "KRX"}
    )

    return {
        "symbol": symbol,
        "name": data["name"],
        "sector": data["sector"],
        "market": data.get("market", "KRX"),
        "price": data["price"],
        "open": data["price"],
        "high": data["price"],
        "low": data["price"],
        "volume": 0,
        "previous_close": data["price"],
        "change": 0,
        "change_percent": 0.0,
        "date": "N/A",
        "data_source": "default_kr",
        "currency": "KRW",
    }


def get_all_kr_stock_data() -> list:
    """
    모든 한국 주식 데이터 조회

    Returns:
        한국 주식 데이터 리스트
    """
    symbols = list(STOCK_SYMBOLS_KR.keys())

    try:
        stocks_data = get_multiple_kr_stocks_data(symbols)

        if "error" in stocks_data:
            logger.error(f"Korean stock batch fetch failed: {stocks_data['error']}")
            return [get_default_kr_stock_data(symbol) for symbol in symbols]

        results = []
        for symbol in symbols:
            if symbol in stocks_data and "error" not in stocks_data[symbol]:
                results.append(stocks_data[symbol])
            else:
                logger.warning(f"Using default data for Korean stock {symbol}")
                results.append(get_default_kr_stock_data(symbol))

        logger.info(f"Successfully processed {len(results)} Korean stocks")
        return results

    except Exception as e:
        logger.error(f"Failed to get all Korean stock data: {str(e)}")
        return [get_default_kr_stock_data(symbol) for symbol in symbols]


@rate_limit_decorator(min_interval=8.0, max_calls_per_minute=3)
@retry_on_429(max_retries=1, base_delay=5.0)
def get_enhanced_kr_stock_data(symbol: str) -> dict:
    """
    개별 한국 주식에 대한 상세 정보 조회
    더 엄격한 rate limiting 적용

    Args:
        symbol: 한국 주식 심볼

    Returns:
        상세 한국 주식 데이터
    """
    cache_key = f"kr_{symbol}_enhanced"
    cached_data = get_cached_data(cache_key, max_age_minutes=30)
    if cached_data is not None:
        return cached_data

    try:
        if not YF_AVAILABLE:
            raise Exception("yfinance library not available")

        # 기본 데이터 가져오기
        basic_data = get_kr_stock_data(symbol)
        if "error" in basic_data:
            return basic_data

        # User-Agent 설정
        session = requests.Session()
        session.headers.update(
            {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
        )

        try:
            # 1년 데이터로 52주 고가/저가 계산
            hist_1year = yf.download(
                symbol, period="1y", progress=False, session=session
            )

            if not hist_1year.empty:
                if isinstance(hist_1year.columns, pd.MultiIndex):
                    high_col = [col for col in hist_1year.columns if col[0] == "High"][
                        0
                    ]
                    low_col = [col for col in hist_1year.columns if col[0] == "Low"][0]
                    week_52_high = float(hist_1year[high_col].max())
                    week_52_low = float(hist_1year[low_col].min())
                else:
                    week_52_high = float(hist_1year["High"].max())
                    week_52_low = float(hist_1year["Low"].min())

                basic_data.update(
                    {
                        "52_week_high": week_52_high,
                        "52_week_low": week_52_low,
                        "enhanced": True,
                        "enhancement_source": "calculated_from_history_kr",
                    }
                )
            else:
                basic_data.update(
                    {
                        "52_week_high": basic_data.get("price", 0),
                        "52_week_low": basic_data.get("price", 0),
                        "enhanced": False,
                        "enhancement_source": "fallback_to_current_price_kr",
                    }
                )

        except Exception as e:
            logger.warning(
                f"Could not fetch enhanced data for Korean stock {symbol}: {e}"
            )
            basic_data["enhanced"] = False

        set_cached_data(cache_key, basic_data)
        return basic_data

    except Exception as e:
        logger.error(f"Failed to get enhanced Korean stock data for {symbol}: {e}")
        fallback_data = get_default_kr_stock_data(symbol)
        fallback_data["enhanced"] = False
        set_cached_data(cache_key, fallback_data)
        return fallback_data


def get_cache_status() -> dict:
    """
    현재 캐시 상태 조회

    Returns:
        캐시 상태 정보
    """
    current_time = datetime.now()
    cache_info = {}

    for symbol, timestamp in _cache_timestamps.items():
        age_minutes = (current_time - timestamp).total_seconds() / 60
        cache_info[symbol] = {
            "cached_at": timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "age_minutes": round(age_minutes, 2),
            "data_source": _cache.get(symbol, {}).get("data_source", "unknown"),
        }

    return {"total_cached_items": len(_cache), "cache_details": cache_info}


def force_refresh_symbol(symbol: str) -> dict:
    """
    특정 심볼의 캐시를 강제로 새로고침

    Args:
        symbol: 주식 심볼

    Returns:
        새로 조회된 데이터
    """
    # 캐시에서 제거
    if symbol in _cache:
        del _cache[symbol]
    if symbol in _cache_timestamps:
        del _cache_timestamps[symbol]

    # 새로 조회
    logger.info(f"Force refreshing data for {symbol}")
    return get_stock_data(symbol)


# === 국내 지수 조회 함수들 ===


@rate_limit_decorator(min_interval=5.0, max_calls_per_minute=5)
@retry_on_429(max_retries=2, base_delay=3.0)
def get_kr_index_data(symbol: str) -> dict:
    """
    국내 지수 데이터 조회 (코스피, 코스닥)

    Args:
        symbol: 지수 심볼 (예: ^KS11, ^KQ11)

    Returns:
        지수 데이터
    """
    logger.info(f"Requested Korean index data for {symbol}")

    if not YF_AVAILABLE:
        logger.error("yfinance library not available")
        return get_default_kr_index_data(symbol)

    try:
        ticker = yf.Ticker(symbol)

        # 최근 1일 데이터 조회
        hist = ticker.history(period="1d", interval="1m")

        if hist.empty:
            logger.warning(f"No historical data for {symbol}")
            return get_default_kr_index_data(symbol)

        # 가장 최근 데이터
        latest_data = hist.iloc[-1]

        # 전일 종가 (어제 데이터)
        hist_yesterday = ticker.history(period="2d", interval="1d")
        previous_close = latest_data["Close"]
        if len(hist_yesterday) > 1:
            previous_close = hist_yesterday.iloc[-2]["Close"]

        # 변화율 계산
        current_price = latest_data["Close"]
        change = current_price - previous_close
        change_percent = (change / previous_close) * 100 if previous_close > 0 else 0

        return {
            "symbol": symbol,
            "name": INDEX_SYMBOLS_KR.get(symbol, {}).get("name", symbol),
            "type": INDEX_SYMBOLS_KR.get(symbol, {}).get("type", "Index"),
            "market": INDEX_SYMBOLS_KR.get(symbol, {}).get("market", "KRX"),
            "price": round(float(current_price), 2),
            "open": round(float(latest_data["Open"]), 2),
            "high": round(float(latest_data["High"]), 2),
            "low": round(float(latest_data["Low"]), 2),
            "volume": (
                int(latest_data["Volume"]) if not pd.isna(latest_data["Volume"]) else 0
            ),
            "previous_close": round(float(previous_close), 2),
            "change": round(float(change), 2),
            "change_percent": round(float(change_percent), 2),
            "date": hist.index[-1].strftime("%Y-%m-%d"),
            "data_source": "yfinance",
        }

    except Exception as e:
        logger.error(f"Error fetching data for {symbol}: {str(e)}")
        return get_default_kr_index_data(symbol)


def get_multiple_kr_indexes_data(symbols: list) -> dict:
    """
    다중 국내 지수 데이터 조회

    Args:
        symbols: 지수 심볼 리스트

    Returns:
        각 심볼별 데이터가 포함된 딕셔너리
    """
    if not YF_AVAILABLE:
        logger.error("yfinance library not installed")
        return {"error": "yfinance not installed"}

    results = {}

    for i, symbol in enumerate(symbols):
        logger.info(f"Processing Korean index {symbol} ({i+1}/{len(symbols)})")

        try:
            index_data = get_kr_index_data(symbol)
            results[symbol] = index_data

            # 각 요청 사이에 추가 대기
            if i < len(symbols) - 1:
                time.sleep(random.uniform(1.5, 2.5))

        except Exception as e:
            logger.error(f"Failed to get data for Korean index {symbol}: {str(e)}")
            results[symbol] = get_default_kr_index_data(symbol)
            results[symbol]["note"] = "Using default data due to API error"

    logger.info(f"Completed processing {len(results)} Korean indexes")
    return results


def get_default_kr_index_data(symbol: str) -> dict:
    """
    기본값 국내 지수 데이터 반환

    Args:
        symbol: 지수 심볼

    Returns:
        기본값 데이터
    """
    default_data = {
        "^KS11": {"price": 2600.00, "name": "KOSPI"},
        "^KQ11": {"price": 800.00, "name": "KOSDAQ"},
    }

    data = default_data.get(symbol, {"price": 0.00, "name": "Unknown Index"})

    return {
        "symbol": symbol,
        "name": data["name"],
        "type": "Index",
        "market": "KRX",
        "price": data["price"],
        "open": data["price"],
        "high": data["price"],
        "low": data["price"],
        "volume": 0,
        "previous_close": data["price"],
        "change": 0.00,
        "change_percent": 0.00,
        "date": "N/A",
        "data_source": "default",
    }


def get_all_kr_indexes_data() -> list:
    """
    모든 국내 지수 데이터 조회

    Returns:
        지수 데이터 리스트
    """
    symbols = list(INDEX_SYMBOLS_KR.keys())

    try:
        indexes_data = get_multiple_kr_indexes_data(symbols)
        if "error" in indexes_data:
            return [get_default_kr_index_data(symbol) for symbol in symbols]

        result = list(indexes_data.values())
        return result

    except Exception as e:
        logger.error(f"Error in get_all_kr_indexes_data: {str(e)}")
        return [get_default_kr_index_data(symbol) for symbol in symbols]
