from django.urls import path
from . import views

urlpatterns = [
    # 해외 주식 (기존)
    path("us/", views.get_all_markets, name="all_stocks"),
    path("us/<str:symbol>/", views.get_individual_stock, name="individual_stock"),
    # 한국 주식 (신규)
    path("kr/", views.get_all_kr_markets, name="all_kr_stocks"),
    path("kr/<str:symbol>/", views.get_individual_kr_stock, name="individual_kr_stock"),
    # 해외 지수
    path("indexes/us/", views.get_all_us_indexes, name="all_us_indexes"),
    path(
        "indexes/us/<str:symbol>/",
        views.get_individual_us_index,
        name="individual_us_index",
    ),
    # 국내 지수
    path("indexes/kr/", views.get_all_kr_indexes, name="all_kr_indexes"),
    path(
        "indexes/kr/<str:symbol>/",
        views.get_individual_kr_index,
        name="individual_kr_index",
    ),
]
