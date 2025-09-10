from django.urls import path, include
from .views import (
    # 회원가입
    SignupEmailOTPRequestView,
    SignupEmailOTPVerifyView,
    RegistrationCompleteView,
    # 비밀번호 재설정
    PasswordResetEmailOTPRequestView,
    PasswordResetEmailOTPVerifyView,
    PasswordResetConfirmWithOTPView,
)

urlpatterns = [
    # dj-rest-auth 기본 인증 세트 (로그인/로그아웃/비번 재설정 기본엔드포인트 등)
    # 필요 없으면 주석 처리해도 됨. (우리는 OTP 기반 재설정도 별도로 제공)
    # path('registration/', include('dj_rest_auth.registration.urls')),
    path('', include('dj_rest_auth.urls')),

    # ── 회원가입용 OTP ─────────────────────────────────────────
    path('signup/otp/request/',  SignupEmailOTPRequestView.as_view(),  name='signup_otp_request'),
    path('signup/otp/verify/',   SignupEmailOTPVerifyView.as_view(),   name='signup_otp_verify'),
    path('registration/complete/', RegistrationCompleteView.as_view(), name='registration_complete'),

    # ── 비밀번호 재설정용 OTP ──────────────────────────────────
    path('password/otp/request/', PasswordResetEmailOTPRequestView.as_view(), name='password_otp_request'),
    path('password/otp/verify/',  PasswordResetEmailOTPVerifyView.as_view(),  name='password_otp_verify'),
    path('password/otp/reset/',   PasswordResetConfirmWithOTPView.as_view(),  name='password_otp_reset'),
]
