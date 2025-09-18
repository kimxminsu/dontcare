from rest_framework import serializers
from decimal import Decimal, InvalidOperation
import re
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

    def validate_stock_name(self, value):
        """종목명 유효성 검사"""
        if not value or not value.strip():
            raise serializers.ValidationError("종목명은 필수 입력 사항입니다.")
        
        if len(value.strip()) < 2:
            raise serializers.ValidationError("종목명은 최소 2자 이상이어야 합니다.")
        
        if len(value.strip()) > 100:
            raise serializers.ValidationError("종목명은 100자를 초과할 수 없습니다.")
            
        return value.strip()

    def validate_stock_code(self, value):
        """종목코드 유효성 검사"""
        if not value or not value.strip():
            raise serializers.ValidationError("종목코드는 필수 입력 사항입니다.")
        
        # 종목코드 형식 검증 (예: 숫자 6자리)
        stock_code = value.strip().upper()
        if not re.match(r'^[A-Z0-9]{3,20}$', stock_code):
            raise serializers.ValidationError("종목코드는 3-20자의 영문 대문자와 숫자만 허용됩니다.")
            
        return stock_code

    def validate_quantity(self, value):
        """보유수량 유효성 검사"""
        if value is None:
            raise serializers.ValidationError("보유수량은 필수 입력 사항입니다.")
        
        if value <= 0:
            raise serializers.ValidationError("보유수량은 0보다 커야 합니다.")
        
        if value > 999999999:  # 9억 9천만주 제한
            raise serializers.ValidationError("보유수량이 너무 큽니다. (최대: 999,999,999주)")
            
        return value

    def validate_purchase_price(self, value):
        """매입가 유효성 검사"""
        if value is None:
            raise serializers.ValidationError("매입가는 필수 입력 사항입니다.")
        
        if value <= 0:
            raise serializers.ValidationError("매입가는 0보다 커야 합니다.")
        
        # Decimal 정밀도 검사
        if isinstance(value, Decimal):
            if value.as_tuple().exponent < -2:
                raise serializers.ValidationError("매입가는 소수점 둘째 자리까지만 허용됩니다.")
        
        if value > Decimal('999999999.99'):
            raise serializers.ValidationError("매입가가 너무 큽니다. (최대: 999,999,999.99)")
            
        return value

    def validate_cash_balance(self, value):
        """보유현금 유효성 검사"""
        if value is None:
            raise serializers.ValidationError("보유현금은 필수 입력 사항입니다.")
        
        if value < 0:
            raise serializers.ValidationError("보유현금은 음수일 수 없습니다.")
        
        # Decimal 정밀도 검사
        if isinstance(value, Decimal):
            if value.as_tuple().exponent < -2:
                raise serializers.ValidationError("보유현금은 소수점 둘째 자리까지만 허용됩니다.")
        
        if value > Decimal('9999999999999.99'):  # 약 1경
            raise serializers.ValidationError("보유현금이 너무 큽니다.")
            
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

    def validate_stock_name(self, value):
        """종목명 유효성 검사"""
        if not value or not value.strip():
            raise serializers.ValidationError("종목명은 필수 입력 사항입니다.")
        
        if len(value.strip()) < 2:
            raise serializers.ValidationError("종목명은 최소 2자 이상이어야 합니다.")
        
        if len(value.strip()) > 100:
            raise serializers.ValidationError("종목명은 100자를 초과할 수 없습니다.")
            
        return value.strip()

    def validate_stock_code(self, value):
        """종목코드 유효성 검사"""
        if not value or not value.strip():
            raise serializers.ValidationError("종목코드는 필수 입력 사항입니다.")
        
        # 종목코드 형식 검증
        stock_code = value.strip().upper()
        if not re.match(r'^[A-Z0-9]{3,20}$', stock_code):
            raise serializers.ValidationError("종목코드는 3-20자의 영문 대문자와 숫자만 허용됩니다.")
            
        return stock_code

    def validate_quantity(self, value):
        if value is None:
            raise serializers.ValidationError("보유수량은 필수 입력 사항입니다.")
        if value <= 0:
            raise serializers.ValidationError("보유수량은 0보다 커야 합니다.")
        if value > 999999999:
            raise serializers.ValidationError("보유수량이 너무 큽니다. (최대: 999,999,999주)")
        return value

    def validate_purchase_price(self, value):
        if value is None:
            raise serializers.ValidationError("매입가는 필수 입력 사항입니다.")
        if value <= 0:
            raise serializers.ValidationError("매입가는 0보다 커야 합니다.")
        if isinstance(value, Decimal) and value.as_tuple().exponent < -2:
            raise serializers.ValidationError("매입가는 소수점 둘째 자리까지만 허용됩니다.")
        if value > Decimal('999999999.99'):
            raise serializers.ValidationError("매입가가 너무 큽니다. (최대: 999,999,999.99)")
        return value

    def validate_cash_balance(self, value):
        if value is None:
            raise serializers.ValidationError("보유현금은 필수 입력 사항입니다.")
        if value < 0:
            raise serializers.ValidationError("보유현금은 음수일 수 없습니다.")
        if isinstance(value, Decimal) and value.as_tuple().exponent < -2:
            raise serializers.ValidationError("보유현금은 소수점 둘째 자리까지만 허용됩니다.")
        if value > Decimal('9999999999999.99'):
            raise serializers.ValidationError("보유현금이 너무 큽니다.")
        return value
    
    def validate(self, attrs):
        """전체 데이터 유효성 검사"""
        # 투자 총액 계산 및 검증
        quantity = attrs.get('quantity', 0)
        purchase_price = attrs.get('purchase_price', Decimal('0'))
        cash_balance = attrs.get('cash_balance', Decimal('0'))
        
        total_investment = quantity * purchase_price
        if total_investment > Decimal('9999999999999.99'):
            raise serializers.ValidationError({
                'non_field_errors': ['총 투자액이 너무 큽니다. 수량 또는 매입가를 조정해주세요.']
            })
        
        return attrs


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

    def validate_stock_name(self, value):
        """종목명 유효성 검사"""
        if value is not None:
            if not value or not value.strip():
                raise serializers.ValidationError("종목명은 필수 입력 사항입니다.")
            
            if len(value.strip()) < 2:
                raise serializers.ValidationError("종목명은 최소 2자 이상이어야 합니다.")
            
            if len(value.strip()) > 100:
                raise serializers.ValidationError("종목명은 100자를 초과할 수 없습니다.")
                
            return value.strip()
        return value

    def validate_stock_code(self, value):
        """종목코드 유효성 검사"""
        if value is not None:
            if not value or not value.strip():
                raise serializers.ValidationError("종목코드는 필수 입력 사항입니다.")
            
            # 종목코드 형식 검증
            stock_code = value.strip().upper()
            if not re.match(r'^[A-Z0-9]{3,20}$', stock_code):
                raise serializers.ValidationError("종목코드는 3-20자의 영문 대문자와 숫자만 허용됩니다.")
                
            return stock_code
        return value

    def validate_quantity(self, value):
        if value is not None:
            if value <= 0:
                raise serializers.ValidationError("보유수량은 0보다 커야 합니다.")
            if value > 999999999:
                raise serializers.ValidationError("보유수량이 너무 큽니다. (최대: 999,999,999주)")
        return value

    def validate_purchase_price(self, value):
        if value is not None:
            if value <= 0:
                raise serializers.ValidationError("매입가는 0보다 커야 합니다.")
            if isinstance(value, Decimal) and value.as_tuple().exponent < -2:
                raise serializers.ValidationError("매입가는 소수점 둘째 자리까지만 허용됩니다.")
            if value > Decimal('999999999.99'):
                raise serializers.ValidationError("매입가가 너무 큽니다. (최대: 999,999,999.99)")
        return value

    def validate_cash_balance(self, value):
        if value is not None:
            if value < 0:
                raise serializers.ValidationError("보유현금은 음수일 수 없습니다.")
            if isinstance(value, Decimal) and value.as_tuple().exponent < -2:
                raise serializers.ValidationError("보유현금은 소수점 둘째 자리까지만 허용됩니다.")
            if value > Decimal('9999999999999.99'):
                raise serializers.ValidationError("보유현금이 너무 큽니다.")
        return value
    
    def validate(self, attrs):
        """전체 데이터 유효성 검사"""
        # 기존 인스턴스의 값과 새로운 값을 합쳐서 검증
        if hasattr(self, 'instance') and self.instance:
            quantity = attrs.get('quantity', self.instance.quantity)
            purchase_price = attrs.get('purchase_price', self.instance.purchase_price)
            
            total_investment = quantity * purchase_price
            if total_investment > Decimal('9999999999999.99'):
                raise serializers.ValidationError({
                    'non_field_errors': ['총 투자액이 너무 큽니다. 수량 또는 매입가를 조정해주세요.']
                })
        
        return attrs
