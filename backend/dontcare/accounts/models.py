from datetime import timedelta
import hashlib
import secrets
from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.utils import timezone


class CustomUserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra_fields):
        """
        커스텀 유저: 이메일을 고유 식별자로 사용
        비밀번호는 set_password()로 해시 저장
        """
        if not email:
            raise ValueError("이메일 필드는 필수입니다")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)  # 해시 저장
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    """
    username을 제거하고 email을 고유 식별자로 사용
    """
    username = None
    email = models.EmailField("email address", unique=True)
    name = models.CharField(max_length=20)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = CustomUserManager()


class EmailOTP(models.Model):
    """
    이메일 인증번호(OTP) 저장
    - purpose로 'signup' 과 'password_reset' 을 구분
    - 이메일+purpose 조합으로 유일한 활성 레코드 유지
    - 코드 원문은 저장하지 않고 해시만 저장
    - 만료, 시도횟수, 검증 상태 관리
    """
    PURPOSE_SIGNUP = "signup"
    PURPOSE_PASSWORD_RESET = "password_reset"
    PURPOSE_CHOICES = [
        (PURPOSE_SIGNUP, "Signup"),
        (PURPOSE_PASSWORD_RESET, "Password Reset"),
    ]

    email = models.EmailField()
    purpose = models.CharField(max_length=32, choices=PURPOSE_CHOICES)
    code_hash = models.CharField(max_length=128)
    expires_at = models.DateTimeField()
    attempts = models.PositiveIntegerField(default=0)  # type: ignore
    verified = models.BooleanField(default=False)  # type: ignore
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['email', 'purpose'],
                name='unique_email_purpose'
            )
        ]
        indexes = [
            models.Index(fields=["email", "purpose"]),
            models.Index(fields=["expires_at"]),
        ]

    def __str__(self):
        return f"{self.email} ({self.purpose}) - {'verified' if self.verified else 'pending'}"

    @staticmethod
    def _hash(code: str) -> str:
        # 보안 강화: salt 추가하여 rainbow table 공격 방지
        salt = secrets.token_hex(16)  # 32자리 랜덤 salt
        return hashlib.pbkdf2_hmac('sha256', code.encode('utf-8'), salt.encode('utf-8'), 100000).hex() + ':' + salt
    
    @staticmethod
    def _verify_hash(code: str, stored_hash: str) -> bool:
        # 저장된 해시에서 salt 분리하여 검증
        try:
            hash_part, salt = stored_hash.split(':', 1)
            computed_hash = hashlib.pbkdf2_hmac('sha256', code.encode('utf-8'), salt.encode('utf-8'), 100000).hex()
            return computed_hash == hash_part
        except (ValueError, AttributeError):
            return False

    @classmethod
    def issue(cls, email: str, purpose: str, ttl_minutes: int = 10):
        """
        새로운 6자리 코드 발급(기존 레코드 덮어쓰기)
        반환: (obj, plain_code)
        """
        code = f"{secrets.randbelow(1_000_000):06d}"  # 000000~999999
        obj, _ = cls.objects.update_or_create(  # type: ignore
            email=email,
            purpose=purpose,
            defaults={
                "code_hash": cls._hash(code),
                "expires_at": timezone.now() + timedelta(minutes=ttl_minutes),
                "attempts": 0,
                "verified": False,
            },
        )
        return obj, code