from django.core.management.base import BaseCommand
from stocks.utils import (
    get_cache_status,
    clear_cache,
    force_refresh_symbol,
    get_all_stock_data,
    STOCK_SYMBOLS,
    # 한국 주식 관련 imports 추가
    get_all_kr_stock_data,
    get_kr_stock_data,
    STOCK_SYMBOLS_KR,
)
import json


class Command(BaseCommand):
    help = "Manage stock data cache"

    def add_arguments(self, parser):
        parser.add_argument(
            "--status",
            action="store_true",
            help="Show cache status",
        )
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear all cache",
        )
        parser.add_argument(
            "--refresh",
            type=str,
            help="Force refresh specific symbol (e.g., AAPL)",
        )
        parser.add_argument(
            "--refresh-all",
            action="store_true",
            help="Force refresh all stock symbols",
        )
        parser.add_argument(
            "--test-api",
            action="store_true",
            help="Test API connectivity with rate limiting",
        )
        parser.add_argument(
            "--test-kr-api",
            action="store_true",
            help="Test Korean stock API connectivity with rate limiting",
        )
        parser.add_argument(
            "--refresh-kr",
            type=str,
            help="Force refresh specific Korean stock symbol (e.g., 005930.KS)",
        )
        parser.add_argument(
            "--refresh-all-kr",
            action="store_true",
            help="Force refresh all Korean stock symbols",
        )
        # 지수 관련 명령어
        parser.add_argument(
            "--test-us-indexes",
            action="store_true",
            help="Test US index API connectivity (NASDAQ, S&P500)",
        )
        parser.add_argument(
            "--test-kr-indexes",
            action="store_true",
            help="Test Korean index API connectivity (KOSPI, KOSDAQ)",
        )
        parser.add_argument(
            "--refresh-us-index",
            type=str,
            help="Force refresh specific US index symbol (e.g., ^IXIC, ^GSPC)",
        )
        parser.add_argument(
            "--refresh-kr-index",
            type=str,
            help="Force refresh specific Korean index symbol (e.g., ^KS11, ^KQ11)",
        )
        parser.add_argument(
            "--refresh-all-us-indexes",
            action="store_true",
            help="Force refresh all US index symbols",
        )
        parser.add_argument(
            "--refresh-all-kr-indexes",
            action="store_true",
            help="Force refresh all Korean index symbols",
        )

    def handle(self, *args, **options):
        if options["status"]:
            self.show_status()
        elif options["clear"]:
            self.clear_cache()
        elif options["refresh"]:
            self.refresh_symbol(options["refresh"])
        elif options["refresh_all"]:
            self.refresh_all()
        elif options["test_api"]:
            self.test_api()
        elif options["test_kr_api"]:
            self.test_kr_api()
        elif options["refresh_kr"]:
            self.refresh_kr_symbol(options["refresh_kr"])
        elif options["refresh_all_kr"]:
            self.refresh_all_kr()
        elif options["test_us_indexes"]:
            self.test_us_indexes()
        elif options["test_kr_indexes"]:
            self.test_kr_indexes()
        elif options["refresh_us_index"]:
            self.refresh_us_index(options["refresh_us_index"])
        elif options["refresh_kr_index"]:
            self.refresh_kr_index(options["refresh_kr_index"])
        elif options["refresh_all_us_indexes"]:
            self.refresh_all_us_indexes()
        elif options["refresh_all_kr_indexes"]:
            self.refresh_all_kr_indexes()
        else:
            self.stdout.write(
                self.style.WARNING(
                    "No action specified. Use --help for available options."
                )
            )

    def show_status(self):
        """캐시 상태 표시"""
        self.stdout.write(self.style.SUCCESS("=== Stock Cache Status ==="))

        status = get_cache_status()

        self.stdout.write(f"Total cached items: {status['total_cached_items']}")

        if status["cache_details"]:
            self.stdout.write("\nCache Details:")
            for symbol, details in status["cache_details"].items():
                age = details["age_minutes"]
                source = details["data_source"]
                cached_at = details["cached_at"]

                color = (
                    self.style.SUCCESS
                    if age < 5
                    else self.style.WARNING if age < 10 else self.style.ERROR
                )

                self.stdout.write(
                    f"  {symbol}: {color(f'{age:.1f}min old')} | {source} | {cached_at}"
                )
        else:
            self.stdout.write("No items in cache.")

    def clear_cache(self):
        """캐시 초기화"""
        clear_cache()
        self.stdout.write(self.style.SUCCESS("Cache cleared successfully."))

    def refresh_symbol(self, symbol):
        """특정 심볼 새로고침"""
        symbol = symbol.upper()

        if symbol not in STOCK_SYMBOLS:
            self.stdout.write(self.style.ERROR(f"Unknown symbol: {symbol}"))
            self.stdout.write(f'Available symbols: {", ".join(STOCK_SYMBOLS.keys())}')
            return

        self.stdout.write(f"Refreshing {symbol}...")

        try:
            data = force_refresh_symbol(symbol)
            source = data.get("data_source", "unknown")
            price = data.get("price", 0)

            self.stdout.write(
                self.style.SUCCESS(
                    f"Successfully refreshed {symbol}: ${price} (source: {source})"
                )
            )
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"Failed to refresh {symbol}: {str(e)}"))

    def refresh_all(self):
        """모든 심볼 새로고침"""
        self.stdout.write("Refreshing all stock symbols...")
        self.stdout.write(
            self.style.WARNING("This may take a while due to rate limiting.")
        )

        try:
            # 캐시 초기화
            clear_cache()

            # 모든 데이터 새로 조회
            data = get_all_stock_data()

            success_count = 0
            api_count = 0

            for item in data:
                if item.get("data_source") == "yfinance_api":
                    api_count += 1
                success_count += 1

            self.stdout.write(
                self.style.SUCCESS(
                    f"Refreshed {success_count} symbols "
                    f"({api_count} from API, {success_count - api_count} from defaults)"
                )
            )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Failed to refresh all symbols: {str(e)}")
            )

    def test_api(self):
        """API 연결 테스트"""
        self.stdout.write("Testing API connectivity...")

        test_symbol = "AAPL"

        try:
            # 캐시에서 해당 심볼 제거
            if test_symbol in get_cache_status()["cache_details"]:
                force_refresh_symbol(test_symbol)

            # 새로 조회
            data = force_refresh_symbol(test_symbol)

            source = data.get("data_source", "unknown")

            if source == "yfinance_api":
                self.stdout.write(
                    self.style.SUCCESS(
                        f"✓ API connection successful! Retrieved real data for {test_symbol}"
                    )
                )
            elif source == "default":
                self.stdout.write(
                    self.style.WARNING(
                        f"⚠ API connection failed. Using default data for {test_symbol}"
                    )
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f"? Unknown data source: {source}")
                )

            # 데이터 샘플 표시
            self.stdout.write(f"Sample data: ${data.get('price', 0):.2f}")

        except Exception as e:
            self.stdout.write(self.style.ERROR(f"API test failed: {str(e)}"))

    def test_kr_api(self):
        """한국 주식 API 연결 테스트"""
        self.stdout.write("Testing Korean stock API connectivity...")

        test_symbol = "005930.KS"  # 삼성전자

        try:
            # 캐시에서 해당 심볼 제거
            cache_status = get_cache_status()
            cache_key = f"kr_{test_symbol}"
            if cache_key in cache_status["cache_details"]:
                from stocks.utils import get_kr_stock_data

                get_kr_stock_data(test_symbol)

            # 새로 조회
            data = get_kr_stock_data(test_symbol)

            source = data.get("data_source", "unknown")

            if source == "yfinance_download_kr":
                self.stdout.write(
                    self.style.SUCCESS(
                        f"✓ Korean stock API connection successful! Retrieved real data for {test_symbol}"
                    )
                )
            elif source == "default_kr":
                self.stdout.write(
                    self.style.WARNING(
                        f"⚠ Korean stock API connection failed. Using default data for {test_symbol}"
                    )
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f"? Unknown Korean stock data source: {source}")
                )

            # 데이터 샘플 표시 (원화 단위)
            price = data.get("price", 0)
            self.stdout.write(f"Sample data: ₩{price:,.0f}")

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Korean stock API test failed: {str(e)}")
            )

    def refresh_kr_symbol(self, symbol):
        """특정 한국 주식 심볼 새로고침"""
        # .KS 접미사가 없으면 자동으로 추가
        if not symbol.endswith(".KS") and not symbol.endswith(".KQ"):
            symbol = f"{symbol}.KS"

        if symbol not in STOCK_SYMBOLS_KR:
            self.stdout.write(
                self.style.ERROR(f"Unknown Korean stock symbol: {symbol}")
            )
            self.stdout.write(
                f'Available Korean stock symbols: {", ".join(STOCK_SYMBOLS_KR.keys())}'
            )
            return

        self.stdout.write(f"Refreshing Korean stock {symbol}...")

        try:
            # 캐시 강제 새로고침을 위해 캐시에서 제거
            from stocks.utils import _cache, _cache_timestamps

            cache_key = f"kr_{symbol}"
            if cache_key in _cache:
                del _cache[cache_key]
            if cache_key in _cache_timestamps:
                del _cache_timestamps[cache_key]

            # 새로 조회
            data = get_kr_stock_data(symbol)
            source = data.get("data_source", "unknown")
            price = data.get("price", 0)

            self.stdout.write(
                self.style.SUCCESS(
                    f"Successfully refreshed Korean stock {symbol}: ₩{price:,.0f} (source: {source})"
                )
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Failed to refresh Korean stock {symbol}: {str(e)}")
            )

    def refresh_all_kr(self):
        """모든 한국 주식 심볼 새로고침"""
        self.stdout.write("Refreshing all Korean stock symbols...")
        self.stdout.write(
            self.style.WARNING("This may take a while due to rate limiting.")
        )

        try:
            # 한국 주식 캐시 초기화
            from stocks.utils import _cache, _cache_timestamps

            kr_cache_keys = [key for key in _cache.keys() if key.startswith("kr_")]
            for key in kr_cache_keys:
                if key in _cache:
                    del _cache[key]
                if key in _cache_timestamps:
                    del _cache_timestamps[key]

            # 모든 한국 주식 데이터 새로 조회
            data = get_all_kr_stock_data()

            success_count = 0
            api_count = 0

            for item in data:
                if item.get("data_source") == "yfinance_download_kr":
                    api_count += 1
                success_count += 1

            self.stdout.write(
                self.style.SUCCESS(
                    f"Refreshed {success_count} Korean stock symbols "
                    f"({api_count} from API, {success_count - api_count} from defaults)"
                )
            )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(
                    f"Failed to refresh all Korean stock symbols: {str(e)}"
                )
            )

    # === 지수 관련 메서드들 ===

    def test_us_indexes(self):
        """해외 지수 API 연결 테스트"""
        self.stdout.write("Testing US index API connectivity...")

        try:
            from stocks.utils import get_all_us_indexes_data, INDEX_SYMBOLS_US

            self.stdout.write(f"Available US indexes: {list(INDEX_SYMBOLS_US.keys())}")

            data = get_all_us_indexes_data()

            if data and len(data) > 0:
                api_count = sum(
                    1 for item in data if item.get("data_source") == "yfinance"
                )
                default_count = len(data) - api_count

                self.stdout.write(
                    self.style.SUCCESS(
                        f"✓ US Index API test successful! "
                        f"Got {len(data)} indexes ({api_count} from API, {default_count} from defaults)"
                    )
                )

                # 샘플 데이터 출력
                if data:
                    sample = data[0]
                    self.stdout.write(
                        f"Sample: {sample['symbol']} - {sample['name']}: ${sample['price']}"
                    )
            else:
                self.stdout.write(self.style.WARNING("No US index data received"))

        except Exception as e:
            self.stdout.write(self.style.ERROR(f"US Index API test failed: {str(e)}"))

    def test_kr_indexes(self):
        """국내 지수 API 연결 테스트"""
        self.stdout.write("Testing Korean index API connectivity...")

        try:
            from stocks.utils import get_all_kr_indexes_data, INDEX_SYMBOLS_KR

            self.stdout.write(
                f"Available Korean indexes: {list(INDEX_SYMBOLS_KR.keys())}"
            )

            data = get_all_kr_indexes_data()

            if data and len(data) > 0:
                api_count = sum(
                    1 for item in data if item.get("data_source") == "yfinance"
                )
                default_count = len(data) - api_count

                self.stdout.write(
                    self.style.SUCCESS(
                        f"✓ Korean Index API test successful! "
                        f"Got {len(data)} indexes ({api_count} from API, {default_count} from defaults)"
                    )
                )

                # 샘플 데이터 출력
                if data:
                    sample = data[0]
                    self.stdout.write(
                        f"Sample: {sample['symbol']} - {sample['name']}: {sample['price']}"
                    )
            else:
                self.stdout.write(self.style.WARNING("No Korean index data received"))

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Korean Index API test failed: {str(e)}")
            )

    def refresh_us_index(self, symbol):
        """특정 해외 지수 심볼 새로고침"""
        self.stdout.write(f"Refreshing US index symbol: {symbol}")

        try:
            from stocks.utils import get_us_index_data, INDEX_SYMBOLS_US

            if symbol not in INDEX_SYMBOLS_US:
                self.stdout.write(
                    self.style.ERROR(
                        f"Invalid US index symbol: {symbol}. Available: {list(INDEX_SYMBOLS_US.keys())}"
                    )
                )
                return

            data = get_us_index_data(symbol)

            if data.get("data_source") == "yfinance":
                self.stdout.write(
                    self.style.SUCCESS(f"✓ Refreshed {symbol}: ${data['price']}")
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f"Using default data for {symbol}")
                )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Failed to refresh US index {symbol}: {str(e)}")
            )

    def refresh_kr_index(self, symbol):
        """특정 국내 지수 심볼 새로고침"""
        self.stdout.write(f"Refreshing Korean index symbol: {symbol}")

        try:
            from stocks.utils import get_kr_index_data, INDEX_SYMBOLS_KR

            if symbol not in INDEX_SYMBOLS_KR:
                self.stdout.write(
                    self.style.ERROR(
                        f"Invalid Korean index symbol: {symbol}. Available: {list(INDEX_SYMBOLS_KR.keys())}"
                    )
                )
                return

            data = get_kr_index_data(symbol)

            if data.get("data_source") == "yfinance":
                self.stdout.write(
                    self.style.SUCCESS(f"✓ Refreshed {symbol}: {data['price']}")
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f"Using default data for {symbol}")
                )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Failed to refresh Korean index {symbol}: {str(e)}")
            )

    def refresh_all_us_indexes(self):
        """모든 해외 지수 새로고침"""
        self.stdout.write("Refreshing all US index symbols...")

        try:
            from stocks.utils import get_all_us_indexes_data

            data = get_all_us_indexes_data()

            api_count = sum(1 for item in data if item.get("data_source") == "yfinance")
            default_count = len(data) - api_count

            self.stdout.write(
                self.style.SUCCESS(
                    f"Refreshed {len(data)} US index symbols "
                    f"({api_count} from API, {default_count} from defaults)"
                )
            )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f"Failed to refresh all US index symbols: {str(e)}")
            )

    def refresh_all_kr_indexes(self):
        """모든 국내 지수 새로고침"""
        self.stdout.write("Refreshing all Korean index symbols...")

        try:
            from stocks.utils import get_all_kr_indexes_data

            data = get_all_kr_indexes_data()

            api_count = sum(1 for item in data if item.get("data_source") == "yfinance")
            default_count = len(data) - api_count

            self.stdout.write(
                self.style.SUCCESS(
                    f"Refreshed {len(data)} Korean index symbols "
                    f"({api_count} from API, {default_count} from defaults)"
                )
            )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(
                    f"Failed to refresh all Korean index symbols: {str(e)}"
                )
            )
