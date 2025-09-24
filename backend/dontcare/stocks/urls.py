from django.urls import path
from . import views

urlpatterns = [
    # 전체 시장 일괄 조회
    path("", views.get_all_markets, name="all_markets"),
]
