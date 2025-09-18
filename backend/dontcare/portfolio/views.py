from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError, NotFound, PermissionDenied
from django.shortcuts import get_object_or_404
from django.db import transaction, IntegrityError
from django.core.exceptions import ObjectDoesNotExist
from drf_spectacular.utils import extend_schema
import logging
from .models import Portfolio
from .serializers import (
    PortfolioCreateSerializer, 
    PortfolioListSerializer, 
    PortfolioUpdateSerializer
)

# 로거 설정
logger = logging.getLogger(__name__)


@extend_schema(tags=['Portfolio'])
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_portfolio(request):
    """
    포트폴리오 생성 API
    POST /api/portfolio/create/
    """
    try:
        serializer = PortfolioCreateSerializer(data=request.data)
        
        if serializer.is_valid():
            with transaction.atomic():
                # 동일한 종목이 이미 존재하는지 확인
                existing_portfolio = Portfolio.objects.filter(
                    user=request.user,
                    stock_code=serializer.validated_data['stock_code']
                ).first()
                
                if existing_portfolio:
                    return Response({
                        'success': False,
                        'message': f'이미 보유중인 종목({serializer.validated_data["stock_name"]})입니다.',
                        'errors': {'stock_code': ['이미 보유중인 종목입니다.']}
                    }, status=status.HTTP_400_BAD_REQUEST)
                
                portfolio = serializer.save(user=request.user)
                response_serializer = PortfolioListSerializer(portfolio)
                
                logger.info(f"포트폴리오 생성 성공 - 사용자: {request.user.email}, 종목: {portfolio.stock_name}")
                
                return Response({
                    'success': True,
                    'message': '포트폴리오가 성공적으로 생성되었습니다.',
                    'data': response_serializer.data
                }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'message': '포트폴리오 생성에 실패했습니다.',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except IntegrityError as e:
        logger.error(f"포트폴리오 생성 중 데이터베이스 무결성 오류: {str(e)}")
        return Response({
            'success': False,
            'message': '데이터 저장 중 오류가 발생했습니다.',
            'errors': {'non_field_errors': ['데이터베이스 제약 조건 위반']}
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"포트폴리오 생성 중 예상치 못한 오류: {str(e)}")
        return Response({
            'success': False,
            'message': '서버 내부 오류가 발생했습니다.',
            'errors': {'non_field_errors': ['내부 서버 오류']}
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@extend_schema(tags=['Portfolio'])
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_portfolio_list(request):
    """
    사용자 포트폴리오 목록 조회 API
    GET /api/portfolio/list/
    """
    try:
        portfolios = Portfolio.objects.filter(user=request.user).order_by('-created_at')
        serializer = PortfolioListSerializer(portfolios, many=True)
        
        logger.info(f"포트폴리오 목록 조회 - 사용자: {request.user.email}, 개수: {portfolios.count()}")
        
        return Response({
            'success': True,
            'message': '포트폴리오 목록을 성공적으로 조회했습니다.',
            'data': serializer.data,
            'count': portfolios.count()
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"포트폴리오 목록 조회 중 오류: {str(e)}")
        return Response({
            'success': False,
            'message': '포트폴리오 목록 조회 중 오류가 발생했습니다.',
            'errors': {'non_field_errors': ['내부 서버 오류']}
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@extend_schema(tags=['Portfolio'])
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_portfolio_detail(request, portfolio_id):
    """
    포트폴리오 상세 조회 API
    GET /api/portfolio/{portfolio_id}/
    """
    try:
        # 잘못된 ID 형식 검증
        if not str(portfolio_id).isdigit() or int(portfolio_id) <= 0:
            return Response({
                'success': False,
                'message': '유효하지 않은 포트폴리오 ID입니다.',
                'errors': {'portfolio_id': ['양의 정수 값이어야 합니다.']}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            portfolio = Portfolio.objects.get(id=portfolio_id, user=request.user)
        except Portfolio.DoesNotExist:
            logger.warning(f"존재하지 않는 포트폴리오 접근 시도 - 사용자: {request.user.email}, ID: {portfolio_id}")
            return Response({
                'success': False,
                'message': '포트폴리오를 찾을 수 없습니다.',
                'errors': {'portfolio_id': ['존재하지 않는 포트폴리오입니다.']}
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = PortfolioListSerializer(portfolio)
        
        logger.info(f"포트폴리오 상세 조회 - 사용자: {request.user.email}, ID: {portfolio_id}")
        
        return Response({
            'success': True,
            'message': '포트폴리오 상세 정보를 성공적으로 조회했습니다.',
            'data': serializer.data
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"포트폴리오 상세 조회 중 오류: {str(e)}")
        return Response({
            'success': False,
            'message': '포트폴리오 상세 조회 중 오류가 발생했습니다.',
            'errors': {'non_field_errors': ['내부 서버 오류']}
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@extend_schema(tags=['Portfolio'])
@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_portfolio(request, portfolio_id):
    """
    포트폴리오 수정 API
    PUT/PATCH /api/portfolio/{portfolio_id}/update/
    """
    try:
        # 잘못된 ID 형식 검증
        if not str(portfolio_id).isdigit() or int(portfolio_id) <= 0:
            return Response({
                'success': False,
                'message': '유효하지 않은 포트폴리오 ID입니다.',
                'errors': {'portfolio_id': ['양의 정수 값이어야 합니다.']}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            portfolio = Portfolio.objects.get(id=portfolio_id, user=request.user)
        except Portfolio.DoesNotExist:
            logger.warning(f"존재하지 않는 포트폴리오 수정 시도 - 사용자: {request.user.email}, ID: {portfolio_id}")
            return Response({
                'success': False,
                'message': '포트폴리오를 찾을 수 없습니다.',
                'errors': {'portfolio_id': ['존재하지 않는 포트폴리오입니다.']}
            }, status=status.HTTP_404_NOT_FOUND)
        
        # PATCH의 경우 부분 업데이트 허용
        partial = request.method == 'PATCH'
        serializer = PortfolioUpdateSerializer(portfolio, data=request.data, partial=partial)
        
        if serializer.is_valid():
            with transaction.atomic():
                # 종목코드가 변경되는 경우 중복 검사
                if 'stock_code' in serializer.validated_data:
                    new_stock_code = serializer.validated_data['stock_code']
                    if new_stock_code != portfolio.stock_code:
                        existing_portfolio = Portfolio.objects.filter(
                            user=request.user,
                            stock_code=new_stock_code
                        ).exclude(id=portfolio.id).first()
                        
                        if existing_portfolio:
                            return Response({
                                'success': False,
                                'message': '이미 보유중인 종목으로 변경할 수 없습니다.',
                                'errors': {'stock_code': ['이미 보유중인 종목입니다.']}
                            }, status=status.HTTP_400_BAD_REQUEST)
                
                updated_portfolio = serializer.save()
                response_serializer = PortfolioListSerializer(updated_portfolio)
                
                logger.info(f"포트폴리오 수정 성공 - 사용자: {request.user.email}, ID: {portfolio_id}")
                
                return Response({
                    'success': True,
                    'message': '포트폴리오가 성공적으로 수정되었습니다.',
                    'data': response_serializer.data
                }, status=status.HTTP_200_OK)
        
        return Response({
            'success': False,
            'message': '포트폴리오 수정에 실패했습니다.',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except IntegrityError as e:
        logger.error(f"포트폴리오 수정 중 데이터베이스 무결성 오류: {str(e)}")
        return Response({
            'success': False,
            'message': '데이터 수정 중 오류가 발생했습니다.',
            'errors': {'non_field_errors': ['데이터베이스 제약 조건 위반']}
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"포트폴리오 수정 중 예상치 못한 오류: {str(e)}")
        return Response({
            'success': False,
            'message': '서버 내부 오류가 발생했습니다.',
            'errors': {'non_field_errors': ['내부 서버 오류']}
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@extend_schema(tags=['Portfolio'])
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_portfolio(request, portfolio_id):
    """
    포트폴리오 삭제 API
    DELETE /api/portfolio/{portfolio_id}/delete/
    """
    try:
        # 잘못된 ID 형식 검증
        if not str(portfolio_id).isdigit() or int(portfolio_id) <= 0:
            return Response({
                'success': False,
                'message': '유효하지 않은 포트폴리오 ID입니다.',
                'errors': {'portfolio_id': ['양의 정수 값이어야 합니다.']}
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            portfolio = Portfolio.objects.get(id=portfolio_id, user=request.user)
        except Portfolio.DoesNotExist:
            logger.warning(f"존재하지 않는 포트폴리오 삭제 시도 - 사용자: {request.user.email}, ID: {portfolio_id}")
            return Response({
                'success': False,
                'message': '포트폴리오를 찾을 수 없습니다.',
                'errors': {'portfolio_id': ['존재하지 않는 포트폴리오입니다.']}
            }, status=status.HTTP_404_NOT_FOUND)
        
        # 삭제 전 종목명 저장 (로깅용)
        stock_name = portfolio.stock_name
        
        with transaction.atomic():
            portfolio.delete()
        
        logger.info(f"포트폴리오 삭제 성공 - 사용자: {request.user.email}, 종목: {stock_name}")
        
        return Response({
            'success': True,
            'message': '포트폴리오가 성공적으로 삭제되었습니다.'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"포트폴리오 삭제 중 예상치 못한 오류: {str(e)}")
        return Response({
            'success': False,
            'message': '포트폴리오 삭제 중 오류가 발생했습니다.',
            'errors': {'non_field_errors': ['내부 서버 오류']}
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
