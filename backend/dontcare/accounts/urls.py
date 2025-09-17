from django.urls import path, include
from .views import (
    # 회원가입
    EmailDuplicateCheckView,
    SignupEmailOTPRequestView,
    SignupEmailOTPVerifyView,
    SignupEmailOTPCompleteView,
    # 통합 API
    SignupEmailCheckAndOTPRequestView,
    # 비밀번호 재설정
    PasswordResetEmailOTPRequestView,
    PasswordResetEmailOTPVerifyView,
    PasswordResetConfirmWithOTPView,
    # 로그인한 사용자 비밀번호 검증/변경
    PasswordVerifyView,
    ChangePasswordView,
    # 통합 API
    CombinedPasswordChangeView,
    # 회원 탈퇴
    AccountDeleteView,
    # 사용자 정보 조회
    get_user_profile,
    # 로그아웃
    CustomLogoutView,
)

urlpatterns = [
    # ── 커스텀 로그아웃 (JWT 블랙리스트 처리) ──────────────────────────────────
    path('logout/', CustomLogoutView.as_view(), name='custom_logout'),
    
    # dj-rest-auth 기본 인증 세트 (로그인/로그아웃/비번 재설정 기본엔드포인트 등)
    # 필요 없으면 주석 처리해도 됨. (우리는 OTP 기반 재설정도 별도로 제공)
    path('', include('dj_rest_auth.urls')),
    # path('registration/', include('dj_rest_auth.registration.urls')),

    # ── 회원가입: 이메일 중복체크 및 OTP (DEPRECATED) ─────────────────────────
    # ⚠️ 아래 API들은 곧 제거될 예정입니다. signup/email/check-and-otp/ 를 사용하세요.
    # path('signup/email/check/',  EmailDuplicateCheckView.as_view(),   name='signup_email_check'),
    # path('signup/otp/request/',  SignupEmailOTPRequestView.as_view(), name='signup_otp_request'),
    path('signup/otp/verify/',   SignupEmailOTPVerifyView.as_view(),  name='signup_otp_verify'),
    path('signup/otp/complete/', SignupEmailOTPCompleteView.as_view(),  name='signup_otp_complete'),
    
    # ── 통합 API: 이메일 중복체크 + OTP 발송 (RECOMMENDED) ──────────────────────
    path('signup/email/otp/request/', SignupEmailCheckAndOTPRequestView.as_view(), name='signup_email_check_and_otp'),

    # ── 비밀번호 재설정용 OTP ──────────────────────────────────
    path('password/reset/otp/request/', PasswordResetEmailOTPRequestView.as_view(), name='password_otp_request'),
    path('password/reset/otp/verify/',  PasswordResetEmailOTPVerifyView.as_view(),  name='password_otp_verify'),
    path('password/reset/otp/complete/', PasswordResetConfirmWithOTPView.as_view(),  name='password_otp_reset'),
    
    # ── 로그인한 사용자 비밀번호 검증/변경 (DEPRECATED) ─────────────────────────────
    # ⚠️ 아래 API들은 곧 제거될 예정입니다. password/change-combined/ 를 사용하세요.
    # path('password/verify/', PasswordVerifyView.as_view(), name='password_verify'),
    # path('password/change/', ChangePasswordView.as_view(), name='password_change'),
    
    # ── 통합 API: 현재 비밀번호 검증 + 새 비밀번호 변경 (RECOMMENDED) ──────────────────
    path('password/change/', CombinedPasswordChangeView.as_view(), name='password_change_combined'),


    # ── 회원 탈퇴 ─────────────────────────────────────────────
    path('delete/', AccountDeleteView.as_view(), name='account_delete'),
    
    # ── 사용자 정보 조회 ────────────────────────────────────────
    path('profile/', get_user_profile, name='user_profile'),
]

