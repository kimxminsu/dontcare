from django.contrib import admin
from django.urls import path, include
from .views import NewsView

urlpatterns = [
    # "오늘의 증권" 뉴스 크롤링 및 조회 API (통합)
    path('news/', NewsView.as_view(), name='news'),
]