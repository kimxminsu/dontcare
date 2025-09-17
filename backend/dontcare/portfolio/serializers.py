from rest_framework import serializers
from .models import Portfolio


class PortfolioSerializer(serializers.ModelSerializer):
    """
    포트폴리오 기본 시리얼라이저
    """
    user = serializers.HiddenField(default=serializers.CurrentUserDefault())
    
    class Meta:
        model = Portfolio
        fields = [
            'id',
            'user', 
            'stock_name',
            'stock_code',
            'quantity',
            'purchase_price',
            'cash_balance',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_quantity(self, value):
        """보유수량 유효성 검사"""
        if value <= 0:
            raise serializers.ValidationError("보유수량은 0보다 커야 합니다.")
        return value

    def validate_purchase_price(self, value):
        """매입가 유효성 검사"""
        if value <= 0:
            raise serializers.ValidationError("매입가는 0보다 커야 합니다.")
        return value

    def validate_cash_balance(self, value):
        """보유현금 유효성 검사"""
        if value < 0:
            raise serializers.ValidationError("보유현금은 음수일 수 없습니다.")
        return value


class PortfolioCreateSerializer(serializers.ModelSerializer):
    """
    포트폴리오 생성 전용 시리얼라이저
    """
    class Meta:
        model = Portfolio
        fields = [
            'stock_name',
            'stock_code',
            'quantity',
            'purchase_price',
            'cash_balance'
        ]

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("보유수량은 0보다 커야 합니다.")
        return value

    def validate_purchase_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("매입가는 0보다 커야 합니다.")
        return value

    def validate_cash_balance(self, value):
        if value < 0:
            raise serializers.ValidationError("보유현금은 음수일 수 없습니다.")
        return value


class PortfolioListSerializer(serializers.ModelSerializer):
    """
    포트폴리오 목록 조회용 시리얼라이저
    """
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = Portfolio
        fields = [
            'id',
            'user_email',
            'stock_name',
            'stock_code',
            'quantity',
            'purchase_price',
            'cash_balance',
            'created_at',
            'updated_at'
        ]


class PortfolioUpdateSerializer(serializers.ModelSerializer):
    """
    포트폴리오 수정 전용 시리얼라이저
    """
    class Meta:
        model = Portfolio
        fields = [
            'stock_name',
            'stock_code',
            'quantity',
            'purchase_price',
            'cash_balance'
        ]

    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("보유수량은 0보다 커야 합니다.")
        return value

    def validate_purchase_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("매입가는 0보다 커야 합니다.")
        return value

    def validate_cash_balance(self, value):
        if value < 0:
            raise serializers.ValidationError("보유현금은 음수일 수 없습니다.")
        return value
