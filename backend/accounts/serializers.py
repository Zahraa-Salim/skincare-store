import re
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Address

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password         = serializers.CharField(write_only=True, min_length=8)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model  = User
        fields = ['id','email','first_name','last_name',
                  'skin_type','password','confirm_password']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('Email already registered.')
        return value.lower()

    def validate_password(self, value):
        if not re.search(r'[A-Z]', value):
            raise serializers.ValidationError(
                'Password must contain at least one uppercase letter.')
        if not re.search(r'\d', value):
            raise serializers.ValidationError(
                'Password must contain at least one digit.')
        validate_password(value)
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('confirm_password'):
            raise serializers.ValidationError(
                {'confirm_password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['email'],
            **validated_data
        )


class CustomTokenSerializer(TokenObtainPairSerializer):
    """Login — adds user profile to JWT response."""
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id':        self.user.id,
            'email':     self.user.email,
            'first_name':self.user.first_name,
            'last_name': self.user.last_name,
            'skin_type': self.user.skin_type,
        }
        return data


class ProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(read_only=True)

    class Meta:
        model  = User
        fields = ['id','email','first_name','last_name',
                  'skin_type','newsletter_opt_in']


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Address
        fields = ['id','label','street','city',
                  'country','postal_code','is_default']


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=8)
