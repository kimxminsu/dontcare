from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from .models import Portfolio
from .serializers import (
    PortfolioCreateSerializer, 
    PortfolioListSerializer, 
    PortfolioUpdateSerializer
)


@extend_schema(tags=['Portfolio'])
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_portfolio(request):
    """
    포트폴리오 생성 API
    POST /api/portfolio/create/
    """
    serializer = PortfolioCreateSerializer(data=request.data)
    
    if serializer.is_valid():
        portfolio = serializer.save(user=request.user)
        response_serializer = PortfolioListSerializer(portfolio)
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


@extend_schema(tags=['Portfolio'])
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_portfolio_list(request):
    """
    사용자 포트폴리오 목록 조회 API
    GET /api/portfolio/list/
    """
    portfolios = Portfolio.objects.filter(user=request.user).order_by('-created_at')
    serializer = PortfolioListSerializer(portfolios, many=True)
    
    return Response({
        'success': True,
        'message': '포트폴리오 목록을 성공적으로 조회했습니다.',
        'data': serializer.data,
        'count': portfolios.count()
    }, status=status.HTTP_200_OK)


@extend_schema(tags=['Portfolio'])
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_portfolio_detail(request, portfolio_id):
    """
    포트폴리오 상세 조회 API
    GET /api/portfolio/{portfolio_id}/
    """
    portfolio = get_object_or_404(Portfolio, id=portfolio_id, user=request.user)
    serializer = PortfolioListSerializer(portfolio)
    
    return Response({
        'success': True,
        'message': '포트폴리오 상세 정보를 성공적으로 조회했습니다.',
        'data': serializer.data
    }, status=status.HTTP_200_OK)


@extend_schema(tags=['Portfolio'])
@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def update_portfolio(request, portfolio_id):
    """
    포트폴리오 수정 API
    PUT/PATCH /api/portfolio/{portfolio_id}/update/
    """
    portfolio = get_object_or_404(Portfolio, id=portfolio_id, user=request.user)
    
    # PATCH의 경우 부분 업데이트 허용
    partial = request.method == 'PATCH'
    serializer = PortfolioUpdateSerializer(portfolio, data=request.data, partial=partial)
    
    if serializer.is_valid():
        updated_portfolio = serializer.save()
        response_serializer = PortfolioListSerializer(updated_portfolio)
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


@extend_schema(tags=['Portfolio'])
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_portfolio(request, portfolio_id):
    """
    포트폴리오 삭제 API
    DELETE /api/portfolio/{portfolio_id}/delete/
    """
    portfolio = get_object_or_404(Portfolio, id=portfolio_id, user=request.user)
    portfolio.delete()
    
    return Response({
        'success': True,
        'message': '포트폴리오가 성공적으로 삭제되었습니다.'
    }, status=status.HTTP_200_OK)
