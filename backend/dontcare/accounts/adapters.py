# accounts/adapters.py
from allauth.account.adapter import DefaultAccountAdapter
from allauth.account.utils import user_email, user_field
from django.core.exceptions import ValidationError
import re

def validate_email_format_django(email):
    """이메일 형식 검증 함수 (Django용)"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    if not re.match(pattern, email):
        raise ValidationError("올바른 이메일 형식이 아닙니다.")
    return email

class CustomAccountAdapter(DefaultAccountAdapter):
    def save_user(self, request, user, form, commit=True):
        """
        Saves a new `User` instance using information provided in the
        registration form.
        """
        data = form.cleaned_data
        email = data.get('email')
        name = data.get('name')

        # 이메일 형식 검증
        validate_email_format_django(email)
        
        user_email(user, email)
        user_field(user, 'name', name)
        
        if 'password1' in data:
            user.set_password(data["password1"])
        else:
            user.set_unusable_password()

        self.populate_username(request, user)

        # 이메일 인증 상태 설정
        if commit:
            user.save()
            user.emailaddress_set.create(
                email=user.email,
                verified=True,
                primary=True
            )

        return user
