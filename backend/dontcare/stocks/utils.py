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

        self.access_token = None
        self.token_expires_at = None

    def _is_token_valid(self, is_overseas: bool = False) -> bool:
        """토큰 유효성 체크"""
        # 일단 국내 토큰을 해외에서도 사용
        return (
            self.access_token is not None
            and self.token_expires_at is not None
            and datetime.now() < self.token_expires_at
        )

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
        # 토큰 유효성 체크 후 필요시에만 재발급
        if not self._is_token_valid(is_overseas):
            self._refresh_token(is_overseas)

        # 사용할 토큰 선택 (모든 경우에 국내 토큰 사용)
        token = self.access_token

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

    def _refresh_token(self, is_overseas: bool = False):
        """
        Access Token 발급/갱신

        Args:
            is_overseas: 해외주식 API 여부 (False: 국내주식, True: 해외주식)
        """
        # 이미 유효한 토큰이 있으면 재발급하지 않음
        if self._is_token_valid(is_overseas):
            logger.info(
                f"Using cached token ({'overseas' if is_overseas else 'domestic'})"
            )
            return

        # 일단 모든 경우에 국내 토큰(tokenP) 사용
        endpoint = "/oauth2/tokenP"
        url = f"{self.base_url}{endpoint}"
        headers = {"Content-Type": "application/json"}
        data = {
            "grant_type": "client_credentials",
            "appkey": self.app_key,
            "appsecret": self.app_secret,
        }

        try:
            logger.info(f"Requesting new token from {endpoint}")
            response = requests.post(url, json=data, headers=headers, timeout=30)
            response.raise_for_status()

            token_data = response.json()
            token = token_data.get("access_token")

            if not token:
                raise KISAPIAuthenticationError(
                    f"No access token received from {endpoint}"
                )

            # 토큰 만료 시간 설정 (일반적으로 24시간)
            expires_in = token_data.get("expires_in", 86400)  # 기본값 24시간
            expires_at = datetime.now() + timedelta(
                seconds=expires_in - 300
            )  # 5분 여유

            # 국내 토큰으로 저장
            self.access_token = token
            self.token_expires_at = expires_at

            logger.info(
                f"KIS API access token refreshed successfully ({'overseas' if is_overseas else 'domestic'}), expires at {expires_at}"
            )

        except requests.exceptions.Timeout:
            logger.error(f"Token refresh timeout for {endpoint}")
            raise KISAPIConnectionError(f"토큰 요청 시간 초과: {endpoint}")
        except requests.exceptions.ConnectionError:
            logger.error(f"Connection error during token refresh for {endpoint}")
            raise KISAPIConnectionError(f"토큰 요청 연결 오류: {endpoint}")
        except requests.HTTPError as e:
            logger.error(f"HTTP error during token refresh ({endpoint}): {e}")
            if e.response.status_code == 403:
                raise KISAPIAuthenticationError(f"토큰 요청 권한 오류: {endpoint}")
            elif e.response.status_code == 429:
                raise KISAPIRateLimitError(f"토큰 요청 횟수 초과: {endpoint}")
            else:
                raise KISAPIError(f"토큰 요청 HTTP 오류: {e}")
        except requests.RequestException as e:
            logger.error(f"Failed to refresh KIS API token ({endpoint}): {e}")
            raise KISAPIConnectionError(f"토큰 갱신 실패: {str(e)}")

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

        Args:
            index_code: 지수코드
            exchange_code: 거래소코드 (NAS: 나스닥)

        Returns:
            해외 지수 현재가 정보
        """
        # 지수 조회용 엔드포인트와 TR_ID 사용 시도
        endpoint = "/uapi/overseas-price/v1/quotations/price"

        # 현재 날짜 (YYYYMMDD 형식)
        current_date = datetime.now().strftime("%Y%m%d")

        # GUBN 파라미터가 필요한 TR_ID 시도
        tr_ids_to_try = [
            (
                "HHDFS76240000",
                {
                    "AUTH": "",
                    "EXCD": exchange_code,
                    "SYMB": index_code,
                    "GUBN": "1",
                    "BYMD": current_date,
                },
            ),  # 지수구분=1
            (
                "HHDFS76240000",
                {
                    "AUTH": "",
                    "EXCD": exchange_code,
                    "SYMB": index_code,
                    "GUBN": "INDEX",
                    "BYMD": current_date,
                },
            ),  # 지수구분=INDEX
            (
                "HHDFS00000300",
                {
                    "AUTH": "",
                    "EXCD": exchange_code,
                    "SYMB": index_code,
                    "BYMD": current_date,
                },
            ),  # 기본 해외주식
        ]

        for tr_id, params in tr_ids_to_try:
            try:
                response = self._make_request(
                    "GET", endpoint, tr_id, params=params, is_overseas=True
                )

                # 응답 로깅
                logger.info(
                    f"Index API response for {index_code} with TR_ID {tr_id}: rt_cd={response.get('rt_cd')}, msg={response.get('msg1', 'N/A')}"
                )

                # 성공적인 응답인지 확인
                if response.get("rt_cd") == "0":
                    output = response.get("output", {})
                    if output.get("last") and output.get("last").strip():
                        logger.info(
                            f"Successfully retrieved index data for {index_code} with TR_ID: {tr_id}"
                        )
                        return response
                    else:
                        logger.warning(
                            f"API successful but empty data for index {index_code} with TR_ID {tr_id}"
                        )
                else:
                    logger.warning(
                        f"API error for index {index_code} with TR_ID {tr_id}: {response.get('msg1', 'Unknown error')}"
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
        """
        fallback_symbols = {
            "NAS": ["QQQ", "AAPL", "MSFT"],  # 나스닥 대표 종목/ETF
        }

        symbols = fallback_symbols.get(exchange_code, ["QQQ"])

        for symbol in symbols:
            try:
                response = self.get_overseas_stock_price(symbol, exchange_code)
                if response.get("rt_cd") == "0" and response.get("output", {}).get(
                    "last"
                ):
                    logger.info(
                        f"Using fallback symbol {symbol} for {exchange_code} index"
                    )
                    return response
            except Exception as e:
                logger.warning(f"Fallback symbol {symbol} failed: {e}")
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

# 해외 거래소 코드
EXCHANGE_CODES = {
    "nasdaq": "NAS",  # 나스닥
    "nyse": "NYS",  # 뉴욕증권거래소
}

# 대표 해외 지수 종목 코드 (여러 형식 시도)
OVERSEAS_INDICES = {
    "nasdaq": ["IXIC", "^IXIC", "COMP", ".IXIC"],  # 나스닥 종합지수 (여러 형식)
}

# 폴백용 대표 종목 (지수 조회 실패 시 사용)
FALLBACK_STOCKS = {
    "nasdaq": ["QQQ", "AAPL", "MSFT"],  # 나스닥 대표
}
