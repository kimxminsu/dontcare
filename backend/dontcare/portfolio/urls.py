from django.urls import path
from . import views

app_name = 'portfolio'

urlpatterns = [
    # 포트폴리오 생성
    path('create/', views.create_portfolio, name='create_portfolio'),
    
    # 포트폴리오 목록 조회
    path('list/', views.get_portfolio_list, name='portfolio_list'),
    
    # 포트폴리오 상세 조회
    path('<int:portfolio_id>/', views.get_portfolio_detail, name='portfolio_detail'),
    
    # 포트폴리오 수정
    path('<int:portfolio_id>/update/', views.update_portfolio, name='update_portfolio'),
    
    # 포트폴리오 삭제
    path('<int:portfolio_id>/delete/', views.delete_portfolio, name='delete_portfolio'),
]