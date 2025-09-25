from django.urls import path
from . import views

urlpatterns = [
    # 전체 주식 일괄 조회
    path("", views.get_all_markets, name="all_stocks"),
    # 개별 주식 상세 조회 (배당, 분할 정보 포함)
    path("<str:symbol>/", views.get_individual_stock, name="individual_stock"),
]
