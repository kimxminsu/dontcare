from django.core.management.base import BaseCommand
from stocks.utils import (
    get_cache_status,
    clear_cache,
    force_refresh_symbol,
    get_all_stock_data,
    STOCK_SYMBOLS,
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
