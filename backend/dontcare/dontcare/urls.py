"""
URL configuration for dontcare project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),

    # SimpleJWT
    # path('auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    # 용도: access 만료 시 재발급
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # 인증 관련(로그인/로그아웃/비번/회원가입/OTP) 모두 accounts.urls로 위임
    path('auth/', include('accounts.urls')),
]