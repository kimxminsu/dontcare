from rest_framework import generics, status, permissions
from rest_framework.response import Response
from django.core.mail import send_mail
from django.conf import settings
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    # 회원가입용
    EmailValidationSerializer,
    SignupEmailOTPRequestSerializer,
    SignupEmailOTPVerifySerializer,
    RegistrationCompleteWithOTPSerializer,
    # 통합 API용
    EmailCheckAndOTPRequestSerializer,
    # 비밀번호 재설정용
    PasswordResetEmailOTPRequestSerializer,
    PasswordResetEmailOTPVerifySerializer,
    PasswordResetWithOTPSerializer,
    # 로그인한 사용자 비밀번호 검증/변경용
    PasswordVerifySerializer,
    ChangePasswordSerializer,
    # 통합 API용
    CombinedPasswordChangeSerializer,
    # 회원 탈퇴용
    AccountDeleteSerializer,
    # 사용자 프로필 및 로그아웃
    UserProfileSerializer,
    LogoutSerializer,
)


# ─────────────────────────────────────────────────────────────────────────────
# 회원가입: 이메일 중복체크 / OTP 요청 / OTP 검증 / 가입완료
# ─────────────────────────────────────────────────────────────────────────────

from rest_framework.views import APIView
from django.contrib.auth import get_user_model

User = get_user_model()

class EmailDuplicateCheckView(generics.CreateAPIView):
    """
    POST /auth/signup/email/check/
    body: { "email": "..." }
    - 이메일 형식 검증 및 중복 체크
    
    ⚠️ DEPRECATED: 이 API는 곧 제거될 예정입니다.
    대신 /auth/signup/email/check-and-otp/ 를 사용하세요.
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = EmailValidationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(
            {
                "detail": "사용 가능한 이메일입니다.",
                "warning": "⚠️ 이 API는 곧 제거될 예정입니다. /auth/signup/email/check-and-otp/ 를 사용하세요."
            }, 
            status=status.HTTP_200_OK
        )


class SignupEmailOTPRequestView(generics.CreateAPIView):
    """
    POST /auth/signup/otp/request/
    body: { "email": "..." }
    - 가입되지 않은 이메일에 6자리 코드 발송
    
    ⚠️ DEPRECATED: 이 API는 곧 제거될 예정입니다.
    대신 /auth/signup/email/check-and-otp/ 를 사용하세요.
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = SignupEmailOTPRequestSerializer

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        otp_obj, code = s.save()  # 코드 원문은 이 시점에만 확보

        send_mail(
            subject="회원가입 인증번호",
            message=f"인증번호: {code}\n(10분 내 입력해 주세요)",
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", None),
            recipient_list=[otp_obj.email],
        )
        return Response({
            "detail": "인증번호가 발송되었습니다.",
            "warning": "⚠️ 이 API는 곧 제거될 예정입니다. /auth/signup/email/check-and-otp/ 를 사용하세요."
        }, status=status.HTTP_201_CREATED)


class SignupEmailOTPVerifyView(generics.CreateAPIView):
    """
    POST /auth/signup/otp/verify/
    body: { "email": "...", "code": "123456" }
    - 코드 일치 시 verified=True 설정
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = SignupEmailOTPVerifySerializer

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        s.save()
        return Response({"detail": "이메일 인증이 완료되었습니다."}, status=status.HTTP_200_OK)


class SignupEmailOTPCompleteView(generics.CreateAPIView):
    """
    POST /auth/signup/otp/complete/
    body: { "email": "...", "name": "...", "password1": "...", "password2": "..." }
    - verified=True (signup) 인 경우에만 User 생성
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = RegistrationCompleteWithOTPSerializer

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.save()

        # (선택) 가입 직후 자동 로그인 토큰 발급을 원하면 아래 주석 해제
        # refresh = RefreshToken.for_user(user)
        # return Response(
        #     {"detail": "회원가입이 완료되었습니다.", "access": str(refresh.access_token), "refresh": str(refresh)},
        #     status=status.HTTP_201_CREATED
        # )

        return Response({"detail": "회원가입이 완료되었습니다."}, status=status.HTTP_201_CREATED)


# ─────────────────────────────────────────────────────────────────────────────
# 통합 API: 이메일 중복체크 + OTP 발송
# ─────────────────────────────────────────────────────────────────────────────

class SignupEmailCheckAndOTPRequestView(generics.CreateAPIView):
    """
    POST /auth/signup/email/check-and-otp/
    body: { "email": "..." }
    - 이메일 형식 검증, 중복 체크, 사용 가능하면 바로 OTP 발송
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = EmailCheckAndOTPRequestSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        otp_obj, code = serializer.save()  # 코드 원문은 이 시점에만 확보

        send_mail(
            subject="회원가입 인증번호",
            message=f"인증번호: {code}\n(10분 내 입력해 주세요)",
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", None),
            recipient_list=[otp_obj.email],
        )

        return Response({
            "detail": "사용 가능한 이메일입니다. 인증번호가 발송되었습니다."
        }, status=status.HTTP_201_CREATED)


# ─────────────────────────────────────────────────────────────────────────────
# 비밀번호 재설정 OTP: 요청 / 검증 / 비밀번호 변경
# ─────────────────────────────────────────────────────────────────────────────

class PasswordResetEmailOTPRequestView(generics.CreateAPIView):
    """
    POST /auth/password/otp/request/
    body: { "email": "..." }
    - 가입된 이메일에 6자리 코드 발송
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = PasswordResetEmailOTPRequestSerializer

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        otp_obj, code = s.save()

        send_mail(
            subject="비밀번호 재설정 인증번호",
            message=f"인증번호: {code}\n(10분 내 입력해 주세요)",
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", None),
            recipient_list=[otp_obj.email],
        )
        return Response({"detail": "인증번호가 발송되었습니다."}, status=status.HTTP_201_CREATED)


class PasswordResetEmailOTPVerifyView(generics.CreateAPIView):
    """
    POST /auth/password/otp/verify/
    body: { "email": "...", "code": "123456" }
    - 코드 일치 시 verified=True 설정
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = PasswordResetEmailOTPVerifySerializer

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        s.save()
        return Response({"detail": "인증번호 검증이 완료되었습니다."}, status=status.HTTP_200_OK)


class PasswordResetConfirmWithOTPView(generics.CreateAPIView):
    """
    POST /auth/password/otp/reset/
    body: { "email": "...", "new_password1": "...", "new_password2": "..." }
    - verified=True (password_reset) 인 경우에만 비밀번호 변경
    """
    permission_classes = [permissions.AllowAny]
    serializer_class = PasswordResetWithOTPSerializer

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        s.save()
        return Response({"detail": "비밀번호가 변경되었습니다."}, status=status.HTTP_200_OK)



# ─────────────────────────────────────────────────────────────────────────────
# 로그인한 사용자의 비밀번호 검증 (현재 비밀번호만 확인)
# ─────────────────────────────────────────────────────────────────────────────
from rest_framework.views import APIView

class PasswordVerifyView(APIView):
    """
    POST /auth/password/verify/
    body: { "current_password": "현재비밀번호" }
    - 현재 비밀번호가 맞는지 검증만 수행
    - 성공 시 200, 실패 시 400
    
    ⚠️ DEPRECATED: 이 API는 곧 제거될 예정입니다.
    대신 /auth/password/change-combined/ 를 사용하세요.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = PasswordVerifySerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        return Response({
            "detail": "현재 비밀번호가 일치합니다.",
            "warning": "⚠️ 이 API는 곧 제거될 예정입니다. /auth/password/change-combined/ 를 사용하세요."
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────────────────────────────────────────
# 로그인한 사용자의 비밀번호 변경 (새 비밀번호만 입력)
# ─────────────────────────────────────────────────────────────────────────────
class ChangePasswordView(generics.UpdateAPIView):
    """
    PUT /auth/password/change/
    body: { "new_password1": "새비밀번호", "new_password2": "새비밀번호확인" }
    - 로그인한 사용자만 접근 가능
    - (권장) 비밀번호 검증 API를 먼저 통과한 후 사용
    
    ⚠️ DEPRECATED: 이 API는 곧 제거될 예정입니다.
    대신 /auth/password/change-combined/ 를 사용하세요.
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ChangePasswordSerializer

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            "detail": "비밀번호가 성공적으로 변경되었습니다.",
            "warning": "⚠️ 이 API는 곧 제거될 예정입니다. /auth/password/change-combined/ 를 사용하세요."
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────────────────────────────────────────
# 통합 API: 현재 비밀번호 검증 + 새 비밀번호 변경
# ─────────────────────────────────────────────────────────────────────────────

class CombinedPasswordChangeView(generics.UpdateAPIView):
    """
    PUT /auth/password/change-combined/
    body: { 
        "current_password": "현재비밀번호", 
        "new_password1": "새비밀번호", 
        "new_password2": "새비밀번호확인" 
    }
    - 현재 비밀번호 검증 후 새 비밀번호로 변경 (한 번의 API 호출로 처리)
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CombinedPasswordChangeSerializer

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": "현재 비밀번호 검증 완료 후 비밀번호가 성공적으로 변경되었습니다."}, 
            status=status.HTTP_200_OK
        )


# ─────────────────────────────────────────────────────────────────────────────
# 회원 탈퇴 기능
# ─────────────────────────────────────────────────────────────────────────────

class AccountDeleteView(generics.DestroyAPIView):
    """
    DELETE /auth/account/delete/
    body: { 
        "current_password": "현재비밀번호",
        "reason": "탈퇴사유" (선택사항)
    }
    - 현재 비밀번호 확인 후 계정 비활성화
    - 관련 데이터 정리
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AccountDeleteSerializer

    def get_object(self):
        return self.request.user

    def delete(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        return Response({
            "detail": "회원 탈퇴가 완료되었습니다. 그동안 이용해 주셔서 감사합니다."
        }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────────────────────────────────────────
# 사용자 정보 조회
# ─────────────────────────────────────────────────────────────────────────────

from rest_framework.decorators import api_view, permission_classes
from drf_spectacular.utils import extend_schema

@extend_schema(tags=['User'])
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_user_profile(request):
    """
    로그인한 사용자의 회원정보 조회 API
    GET /auth/profile/
    """
    serializer = UserProfileSerializer(request.user)
    
    return Response({
        'success': True,
        'message': '사용자 정보를 성공적으로 조회했습니다.',
        'data': serializer.data
    }, status=status.HTTP_200_OK)


# ─────────────────────────────────────────────────────────────────────────────
# 로그아웃: JWT 토큰 블랙리스트 처리
# ─────────────────────────────────────────────────────────────────────────────

class CustomLogoutView(generics.CreateAPIView):
    """
    POST /auth/logout/
    body: { "refresh": "refresh_token_here" }
    - refresh 토큰을 블랙리스트에 추가하여 로그아웃 처리
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = LogoutSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        try:
            refresh_token = serializer.validated_data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({
                'success': True,
                'message': '로그아웃이 성공적으로 처리되었습니다.'
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'success': False,
                'message': '로그아웃 처리 중 오류가 발생했습니다.',
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)