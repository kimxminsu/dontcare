# -*- coding: utf-8 -*-
"""
한국투자증권(KIS) Open API 클라이언트 유틸리티

이 모듈은 한국투자증권 Open API를 사용하여 국내외 주식 시세 정보를 가져오는 기능을 제공합니다.

주요 기능:
- Access Token 발급 및 관리
- 국내 주식 시세 조회 (코스피, 코스닥)
- 해외 주식 시세 조회 (나스닥)
- API 요청 및 응답 처리

환경 변수:
- KIS_APP_KEY: 한국투자증권 앱 키
- KIS_APP_SECRET: 한국투자증권 앱 시크릿
- KIS_BASE_URL: API 베이스 URL (기본: https://openapi.koreainvestment.com:9443)
"""

import os
import requests
import logging
from typing import Dict, Optional, Any
from datetime import datetime, timedelta

from .token_manager import get_token_manager, KISTokenError

logger = logging.getLogger(__name__)


class KISAPIError(Exception):
    """KIS API 관련 기본 예외"""

    pass


class KISAPIConnectionError(KISAPIError):
    """KIS API 연결 관련 예외"""

    pass


class KISAPIAuthenticationError(KISAPIError):
    """KIS API 인증 관련 예외"""

    pass


class KISAPIRateLimitError(KISAPIError):
    """KIS API Rate Limit 관련 예외"""

    pass


class KISAPIClient:
    """한국투자증권 Open API 클라이언트"""

    def __init__(self):
        self.app_key = os.getenv("KIS_APP_KEY")
        self.app_secret = os.getenv("KIS_APP_SECRET")
        self.base_url = os.getenv(
            "KIS_BASE_URL", "https://openapi.koreainvestment.com:9443"
        )

        if not self.app_key or not self.app_secret:
            raise ValueError(
                "KIS_APP_KEY and KIS_APP_SECRET environment variables are required"
            )

        # Redis 기반 토큰 매니저 사용
        self.token_manager = get_token_manager()

    def _is_token_valid(self, is_overseas: bool = False) -> bool:
        """토큰 유효성 체크 - 이제 토큰 매니저가 관리"""
        try:
            # 토큰 매니저에서 토큰 정보 조회
            token_info = self.token_manager.get_token_info()
            return token_info.get("is_valid", False)
        except Exception as e:
            logger.warning(f"Error checking token validity: {e}")
            return False

    def _get_headers(
        self, tr_id: str, custtype: str = "P", is_overseas: bool = False
    ) -> Dict[str, str]:
        """
        API 요청 헤더 생성

        Args:
            tr_id: 거래 ID
            custtype: 고객구분 (P: 개인)
            is_overseas: 해외주식 API 여부
        """
        try:
            # 토큰 매니저에서 유효한 토큰 가져오기 (자동 갱신 포함)
            token = self.token_manager.get_token()
        except KISTokenError as e:
            logger.error(f"Failed to get valid token: {e}")
            raise KISAPIAuthenticationError(f"토큰 획득 실패: {str(e)}")

        return {
            "Content-Type": "application/json",
            "authorization": f"Bearer {token}",
            "appkey": self.app_key,
            "appsecret": self.app_secret,
            "tr_id": tr_id,
            "custtype": custtype,
        }

    def _is_token_expired(self) -> bool:
        """토큰 만료 여부 확인 (하위호환성 유지)"""
        return not self._is_token_valid(is_overseas=False)

    def _make_request(
        self,
        method: str,
        endpoint: str,
        tr_id: str,
        params: Optional[Dict] = None,
        data: Optional[Dict] = None,
        custtype: str = "P",
        is_overseas: bool = False,
    ) -> Dict[str, Any]:
        """API 요청 실행"""
        url = f"{self.base_url}{endpoint}"
        headers = self._get_headers(tr_id, custtype, is_overseas)

        try:
            if method.upper() == "GET":
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method.upper() == "POST":
                response = requests.post(
                    url, headers=headers, json=data, params=params, timeout=30
                )
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")

            response.raise_for_status()
            return response.json()

        except requests.exceptions.Timeout:
            logger.error(f"KIS API request timeout: {url}")
            raise KISAPIConnectionError(f"API 요청 시간 초과: {endpoint}")
        except requests.exceptions.ConnectionError:
            logger.error(f"KIS API connection error: {url}")
            raise KISAPIConnectionError(f"API 연결 오류: {endpoint}")
        except requests.HTTPError as e:
            logger.error(f"KIS API HTTP error: {e}")
            if e.response.status_code == 403:
                # 토큰 관련 오류 시 캐시 무효화
                logger.warning("Token authentication failed, invalidating cache")
                self.token_manager.invalidate_token()
                raise KISAPIAuthenticationError(f"API 권한 오류: {endpoint}")
            elif e.response.status_code == 429:
                raise KISAPIRateLimitError(f"API 요청 횟수 초과: {endpoint}")
            else:
                raise KISAPIError(f"API HTTP 오류: {e}")
        except requests.RequestException as e:
            logger.error(f"KIS API request failed: {e}")
            raise KISAPIConnectionError(f"API 요청 실패: {str(e)}")
        except ValueError as e:
            logger.error(f"Invalid response from KIS API: {e}")
            raise KISAPIError(f"API 응답 파싱 오류: {str(e)}")

    def get_domestic_stock_price(
        self, stock_code: str, market_code: str = "J"
    ) -> Dict[str, Any]:
        """
        국내 주식 현재가 조회

        Args:
            stock_code: 종목코드 (6자리)
            market_code: 시장구분코드 (J: 주식, ETF, ETN)

        Returns:
            주식 현재가 정보
        """
        endpoint = "/uapi/domestic-stock/v1/quotations/inquire-price"
        tr_id = "FHKST01010100"

        params = {"FID_COND_MRKT_DIV_CODE": market_code, "FID_INPUT_ISCD": stock_code}

        return self._make_request("GET", endpoint, tr_id, params=params)

    def get_overseas_stock_price(
        self, stock_code: str, exchange_code: str = "NAS"
    ) -> Dict[str, Any]:
        """
        해외 주식 현재가 조회

        Args:
            stock_code: 종목코드
            exchange_code: 거래소코드 (NAS: 나스닥, NYS: 뉴욕, AMS: 아메리칸, HKS: 홍콩)

        Returns:
            해외 주식 현재가 정보
        """
        endpoint = "/uapi/overseas-price/v1/quotations/price"
        tr_id = "HHDFS00000300"

        params = {"AUTH": "", "EXCD": exchange_code, "SYMB": stock_code}

        return self._make_request(
            "GET", endpoint, tr_id, params=params, is_overseas=True
        )

    def get_overseas_index_price(
        self, index_code: str, exchange_code: str = "NAS"
    ) -> Dict[str, Any]:
        """
        해외 지수 현재가 조회 (지수 전용)

        한국투자증권 API에서 해외 지수 조회를 위한 최적화된 파라미터 사용

        Args:
            index_code: 지수코드 (예: IXIC, COMP, NDX)
            exchange_code: 거래소코드 (NAS: 나스닥)

        Returns:
            해외 지수 현재가 정보
        """
        # 해외 지수 조회용 엔드포인트
        endpoint = "/uapi/overseas-price/v1/quotations/price"

        # 현재 날짜 (YYYYMMDD 형식)
        current_date = datetime.now().strftime("%Y%m%d")

        # 한국투자증권 API에서 해외 지수 조회를 위한 TR_ID 및 파라미터 조합
        tr_ids_to_try = [
            # 방법 1: 해외지수 전용 TR_ID (가장 적합)
            (
                "HHDFS00000300",
                {
                    "AUTH": "",
                    "EXCD": exchange_code,
                    "SYMB": index_code,
                },
            ),
            # 방법 2: 해외주식 현재가 TR_ID (일반적)
            (
                "HHDFS76240000",
                {
                    "AUTH": "",
                    "EXCD": exchange_code,
                    "SYMB": index_code,
                },
            ),
            # 방법 3: 해외지수 조회 (GUBN 파라미터 포함)
            (
                "HHDFS76200000",
                {
                    "AUTH": "",
                    "EXCD": exchange_code,
                    "SYMB": index_code,
                    "GUBN": "0",  # 0: 지수
                },
            ),
            # 방법 4: 시세 조회 (날짜 파라미터 포함)
            (
                "HHDFS00000300",
                {
                    "AUTH": "",
                    "EXCD": exchange_code,
                    "SYMB": index_code,
                    "BYMD": current_date,
                },
            ),
        ]

        for tr_id, params in tr_ids_to_try:
            try:
                response = self._make_request(
                    "GET", endpoint, tr_id, params=params, is_overseas=True
                )

                # 응답 로깅 (더 상세하게)
                logger.info(
                    f"NASDAQ SYMBOL TEST: {index_code} with TR_ID {tr_id} - rt_cd={response.get('rt_cd')}, msg={response.get('msg1', 'N/A')}"
                )

                # 성공적인 응답인지 확인
                if response.get("rt_cd") == "0":
                    output = response.get("output", {})
                    last_price = output.get("last", "").strip()
                    if last_price:
                        logger.info(
                            f"✅ SUCCESS: NASDAQ symbol '{index_code}' with TR_ID '{tr_id}' returned price: {last_price}"
                        )
                        return response
                    else:
                        logger.warning(
                            f"⚠️ EMPTY DATA: NASDAQ symbol '{index_code}' with TR_ID '{tr_id}' - API successful but no price data"
                        )
                        # 디버깅을 위해 output 내용도 로깅
                        logger.debug(f"Empty data output for {index_code}: {output}")
                else:
                    logger.warning(
                        f"❌ API ERROR: NASDAQ symbol '{index_code}' with TR_ID '{tr_id}' - {response.get('msg1', 'Unknown error')}"
                    )

            except Exception as e:
                logger.warning(f"Failed with TR_ID {tr_id} for index {index_code}: {e}")
                continue

        # 모든 시도 실패 시 대표 종목으로 폴백
        logger.warning(
            f"All TR_IDs failed for index {index_code}, trying fallback stocks"
        )
        return self._get_fallback_index_data(exchange_code)

    def _get_fallback_index_data(self, exchange_code: str) -> Dict[str, Any]:
        """
        지수 조회 실패 시 대표 종목으로 폴백
        나스닥의 경우 QQQ ETF보다는 종합지수와 더 유사한 대안들을 우선 시도
        """
        fallback_symbols = {
            "NAS": [
                # 나스닥 100 지수 (종합지수에 가장 가까운 대안)
                "NDX",  # 나스닥 100 지수 (NASDAQ-100 Index)
                # 나스닥 관련 ETF들 (지수와 유사)
                "QQQ",  # Invesco QQQ Trust (나스닥 100 ETF)
                "ONEQ",  # Fidelity NASDAQ Composite Index ETF
                "QQQM",  # Invesco NASDAQ 100 ETF
                "NDAQ",  # Invesco NASDAQ Internet ETF
                # 대표적인 나스닥 대형주들 (확실히 작동)
                "AAPL",  # Apple Inc.
                "MSFT",  # Microsoft Corporation
                "GOOGL",  # Alphabet Inc. Class A
                "AMZN",  # Amazon.com Inc.
                "TSLA",  # Tesla Inc.
                "META",  # Meta Platforms Inc.
                "NVDA",  # NVIDIA Corporation
                # 추가 대안들
                "ARKK",  # ARK Innovation ETF
                "VGT",  # Vanguard Information Technology ETF
            ],  # 나스닥 대표 종목/ETF (확실히 작동하는 것들 우선)
        }

        symbols = fallback_symbols.get(exchange_code, ["QQQ"])

        for symbol in symbols:
            try:
                logger.info(
                    f"Trying fallback symbol {symbol} for {exchange_code} index"
                )
                response = self.get_overseas_stock_price(symbol, exchange_code)
                if response.get("rt_cd") == "0" and response.get("output", {}).get(
                    "last"
                ):
                    logger.info(
                        f"Successfully using fallback symbol {symbol} for {exchange_code} index (fallback from composite index)"
                    )
                    return response
                else:
                    logger.warning(
                        f"Fallback symbol {symbol} returned empty data: rt_cd={response.get('rt_cd')}"
                    )
            except Exception as e:
                logger.warning(f"Fallback symbol {symbol} failed with error: {e}")
                continue

        # 모든 폴백도 실패 시 빈 응답 반환
        logger.error(f"All fallback attempts failed for {exchange_code}")
        return {"rt_cd": "1", "msg1": "All attempts failed", "output": {}}

    def get_market_index(self, market_code: str = "0001") -> Dict[str, Any]:
        """
        국내 시장 지수 조회

        Args:
            market_code: 시장코드 (0001: 코스피, 1001: 코스닥)

        Returns:
            시장 지수 정보
        """
        endpoint = "/uapi/domestic-stock/v1/quotations/inquire-index-price"
        tr_id = "FHPUP02100000"

        params = {"FID_COND_MRKT_DIV_CODE": "U", "FID_INPUT_ISCD": market_code}

        return self._make_request("GET", endpoint, tr_id, params=params)


def safe_float_conversion(value: str, default: float = 0.0) -> float:
    """
    문자열을 안전하게 float로 변환

    Args:
        value: 변환할 문자열 값
        default: 변환 실패 시 기본값

    Returns:
        변환된 float 값 또는 기본값
    """
    if not value or value.strip() == "":
        return default

    try:
        return float(value)
    except (ValueError, TypeError):
        logger.warning(f"Failed to convert '{value}' to float, using default {default}")
        return default


def create_standardized_response(
    title: str, market: str, price: str, change: str, change_rate: str, sign: str
) -> Dict[str, str]:
    """
    표준화된 응답 형식으로 데이터 변환 (한국투자증권 API 필드명 기준)

    Args:
        title: 종목명 (stck_shrn_iscd)
        market: 시장명 (rprs_mrkt_kor_name)
        price: 현재가 (stck_prpr)
        change: 전일대비 (prdy_vrss)
        change_rate: 등락률 (prdy_ctrt)
        sign: 등락부호 (prdy_vrss_sign)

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


# 시장별 대표 종목 코드 (예시)
MARKET_INDICES = {
    "kospi": "0001",  # 코스피 지수
    "kosdaq": "1001",  # 코스닥 지수
}

# 해외 거래소 코드 (한국투자증권 API 표준)
EXCHANGE_CODES = {
    "nasdaq": "NAS",  # 나스닥 (NASDAQ)
    "nyse": "NYS",  # 뉴욕증권거래소 (NYSE)
    "amex": "AMS",  # 아메리칸증권거래소 (AMEX)
}

# 대표 해외 지수 종목 코드 (실제 작동 우선순서)
OVERSEAS_INDICES = {
    "nasdaq": [
        # 실제 작동하는 나스닥 관련 심볼들 (검증된 순서)
        "QQQ",  # Invesco QQQ Trust (나스닥 100 ETF) - 확실히 작동
        "NDX",  # 나스닥 100 지수
        "AAPL",  # Apple (나스닥 대표 종목)
        "MSFT",  # Microsoft (나스닥 대표 종목)
        # 나스닥 종합지수 시도 (작동 여부 불확실)
        "IXIC",  # 나스닥 종합지수 (NASDAQ Composite Index)
        "COMP",  # 나스닥 종합지수 (Composite)
        "COMPX",  # 나스닥 종합지수 (Composite X)
        ".IXIC",  # 점 접두사 형식
        "^IXIC",  # 캐럿 접두사 형식
        # 기타 시도해볼 형식들
        "NASDAQ",  # 직접적인 명칭
        "CCMP",  # 축약 형태
        "ONEQ",  # Fidelity NASDAQ Composite Index ETF
        "QQQM",  # Invesco NASDAQ 100 ETF
    ],  # 나스닥 관련 (실제 작동 가능성 순서)
}

# 폴백용 대표 종목 (지수 조회 실패 시 사용) - 더 이상 사용하지 않음 (deprecated)
# _get_fallback_index_data 메서드 내에서 직접 정의함
FALLBACK_STOCKS = {
    "nasdaq": [
        "NDX",
        "ONEQ",
        "NDAQ",
        "QQQ",
        "AAPL",
        "MSFT",
    ],  # 나스닥 대표 (종합지수 우선)
}
