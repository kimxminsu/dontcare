# -*- coding: utf-8 -*-
"""
yfinance 활용 예제 코드들

실제 프로젝트에서 사용할 수 있는 다양한 yfinance 사용법을 제공
"""

import yfinance as yf
import pandas as pd
from datetime import datetime, timedelta
import time


def basic_stock_info(symbol="AAPL"):
    """
    기본적인 주식 정보 조회

    Args:
        symbol: 주식 심볼 (기본값: AAPL)
    """
    print(f"=== {symbol} 기본 정보 조회 ===")

    try:
        # 1일 데이터 (가장 간단한 방법)
        data = yf.download(symbol, period="1d", progress=False)

        if not data.empty:
            latest = data.iloc[-1]
            print(f"✅ 성공!")
            print(f"종가: ${latest['Close']:.2f}")
            print(f"거래량: {latest['Volume']:,}")
            return data
        else:
            print("❌ 데이터가 비어있습니다.")
            return None

    except Exception as e:
        print(f"❌ 오류: {e}")
        return None


def get_historical_data(symbol="AAPL", period="1mo"):
    """
    과거 데이터 조회 (다양한 기간)

    Args:
        symbol: 주식 심볼
        period: 기간 ("1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y", "10y", "ytd", "max")
    """
    print(f"=== {symbol} {period} 데이터 조회 ===")

    try:
        data = yf.download(symbol, period=period, progress=False)

        if not data.empty:
            print(f"✅ {len(data)}일 데이터 조회 성공")
            print(f"기간: {data.index[0].date()} ~ {data.index[-1].date()}")

            # 기본 통계
            print(f"최고가: ${data['High'].max():.2f}")
            print(f"최저가: ${data['Low'].min():.2f}")
            print(f"평균 거래량: {data['Volume'].mean():,.0f}")

            return data
        else:
            print("❌ 데이터가 비어있습니다.")
            return None

    except Exception as e:
        print(f"❌ 오류: {e}")
        return None


def get_multiple_stocks(symbols=["AAPL", "MSFT", "GOOGL"]):
    """
    여러 주식을 한 번에 조회 (효율적인 방법)

    Args:
        symbols: 주식 심볼 리스트
    """
    print(f"=== 다중 주식 조회: {symbols} ===")

    try:
        # 한 번에 여러 주식 다운로드 (더 효율적)
        data = yf.download(symbols, period="1d", progress=False)

        if not data.empty:
            print(f"✅ {len(symbols)}개 주식 조회 성공")

            # 각 주식별 정보 출력
            for symbol in symbols:
                if len(symbols) == 1:
                    # 단일 주식인 경우
                    close_price = data["Close"].iloc[-1]
                else:
                    # 다중 주식인 경우 (MultiIndex)
                    close_price = data["Close"][symbol].iloc[-1]

                print(f"{symbol}: ${close_price:.2f}")

            return data
        else:
            print("❌ 데이터가 비어있습니다.")
            return None

    except Exception as e:
        print(f"❌ 오류: {e}")
        return None


def get_stock_with_retry(symbol="AAPL", max_retries=3):
    """
    재시도 로직이 포함된 안정적인 데이터 조회

    Args:
        symbol: 주식 심볼
        max_retries: 최대 재시도 횟수
    """
    print(f"=== {symbol} 안정적 조회 (최대 {max_retries}회 재시도) ===")

    for attempt in range(max_retries):
        try:
            print(f"시도 {attempt + 1}/{max_retries}...")

            data = yf.download(symbol, period="1d", progress=False)

            if not data.empty:
                latest = data.iloc[-1]
                print(f"✅ 성공! (시도 {attempt + 1}회)")
                print(f"종가: ${latest['Close']:.2f}")
                return data
            else:
                print("⚠️ 빈 데이터 수신")

        except Exception as e:
            print(f"❌ 시도 {attempt + 1} 실패: {e}")

            if attempt < max_retries - 1:
                wait_time = (attempt + 1) * 2  # 2초, 4초, 6초...
                print(f"⏳ {wait_time}초 대기 후 재시도...")
                time.sleep(wait_time)

    print("❌ 모든 시도 실패")
    return None


def get_detailed_info(symbol="AAPL"):
    """
    Ticker 객체를 사용한 상세 정보 조회

    Args:
        symbol: 주식 심볼
    """
    print(f"=== {symbol} 상세 정보 조회 ===")

    try:
        ticker = yf.Ticker(symbol)

        # 기본 정보
        info = ticker.info
        if info:
            print(f"회사명: {info.get('longName', 'N/A')}")
            print(f"섹터: {info.get('sector', 'N/A')}")
            print(f"산업: {info.get('industry', 'N/A')}")
            print(f"현재가: ${info.get('currentPrice', 'N/A')}")
            print(f"시가총액: ${info.get('marketCap', 0):,}")

        # 배당 정보
        dividends = ticker.dividends
        if not dividends.empty:
            print(
                f"최근 배당: ${dividends.iloc[-1]:.2f} ({dividends.index[-1].date()})"
            )

        # 과거 데이터
        hist = ticker.history(period="1d")
        if not hist.empty:
            latest = hist.iloc[-1]
            print(f"오늘 종가: ${latest['Close']:.2f}")

        return {"info": info, "dividends": dividends, "history": hist}

    except Exception as e:
        print(f"❌ 오류: {e}")
        return None


def test_all_methods():
    """모든 테스트 방법을 순차적으로 실행"""
    print("🚀 yfinance 종합 테스트 시작\n")

    # 1. 기본 테스트
    basic_stock_info("AAPL")
    print("\n" + "=" * 50 + "\n")

    # 2. 과거 데이터 테스트
    get_historical_data("AAPL", "5d")
    print("\n" + "=" * 50 + "\n")

    # 3. 다중 주식 테스트
    get_multiple_stocks(["AAPL", "MSFT"])
    print("\n" + "=" * 50 + "\n")

    # 4. 재시도 로직 테스트
    get_stock_with_retry("AAPL", 2)
    print("\n" + "=" * 50 + "\n")

    # 5. 상세 정보 테스트
    get_detailed_info("AAPL")

    print("\n🎉 모든 테스트 완료!")


if __name__ == "__main__":
    test_all_methods()
