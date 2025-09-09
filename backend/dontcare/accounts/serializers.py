from dj_rest_auth.registration.serializers import RegisterSerializer
from rest_framework import serializers
from allauth.account.adapter import DefaultAccountAdapter
from allauth.account.utils import setup_user_email
from django.contrib.auth import get_user_model

User = get_user_model()

class CustomAccountAdapter(DefaultAccountAdapter):
    def save_user(self, request, user, form, commit=True):
        """
        Saves a new `User` instance using information provided in the
        registration form.
        """
        from allauth.account.utils import user_email, user_field

        data = form.cleaned_data
        email = data.get('email')
        name = data.get('name')

        user_email(user, email)
        user_field(user, 'name', name)
        
        if 'password1' in data:
            user.set_password(data["password1"])
        else:
            user.set_unusable_password()

        self.populate_username(request, user)

        if commit:
            user.save()

        return user

class CustomRegisterSerializer(RegisterSerializer):
    username = None
    email = serializers.EmailField(required=True)
    name = serializers.CharField(max_length=50)
    
    def get_cleaned_data(self):
        return {
            'password1': self.validated_data.get('password1', ''),
            'email': self.validated_data.get('email', ''),
            'name': self.validated_data.get('name', ''),
        }

    def custom_signup(self, request, user):
        user.name = self.get_cleaned_data().get('name')
