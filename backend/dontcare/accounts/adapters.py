# accounts/adapters.py
from allauth.account.adapter import DefaultAccountAdapter

class CustomAccountAdapter(DefaultAccountAdapter):
    def save_user(self, request, user, form, commit=True):
        # 기본 사용자 저장 로직 호출
        user = super().save_user(request, user, form, commit=False)
        # request.POST에서 직접 'name' 값을 가져와 first_name에 저장
        name = request.POST.get('name')
        if name:
            user.first_name = name
        if commit:
            user.save()
        return user
