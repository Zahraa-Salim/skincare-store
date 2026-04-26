from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
from django.db import models
from .models import Product, Category, Review, Ingredient
from .serializers import (
    ProductListSerializer, ProductDetailSerializer, CategorySerializer,
    ReviewSerializer, IngredientSerializer,
)
from .filters import ProductFilter


class ProductListView(generics.ListAPIView):
    serializer_class   = ProductListSerializer
    filterset_class    = ProductFilter
    search_fields      = ['name','description','ingredients']
    ordering_fields    = ['price','created_at']
    ordering           = ['-created_at']
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Product.objects.filter(
            is_available=True
        ).select_related('category').prefetch_related('images')


class ProductDetailView(generics.RetrieveAPIView):
    serializer_class   = ProductDetailSerializer
    lookup_field       = 'slug'
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Product.objects.select_related(
            'category'
        ).prefetch_related('images')


class RelatedProductsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        try:
            product = Product.objects.get(slug=slug)
        except Product.DoesNotExist:
            return Response([], status=200)

        related = Product.objects.filter(
            category=product.category,
            is_available=True,
        ).exclude(pk=product.pk).order_by('-is_featured', '-created_at')[:4]

        return Response(
            ProductListSerializer(
                related, many=True, context={'request': request}
            ).data
        )


class CategoryListView(generics.ListAPIView):
    serializer_class   = CategorySerializer
    permission_classes = [permissions.AllowAny]
    queryset           = Category.objects.all()


class IngredientListView(generics.ListAPIView):
    serializer_class   = IngredientSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = Ingredient.objects.filter(is_published=True)
        category = self.request.query_params.get('category')
        search   = self.request.query_params.get('search')
        if category:
            qs = qs.filter(category=category)
        if search:
            qs = qs.filter(
                models.Q(name__icontains=search) |
                models.Q(what_it_does__icontains=search)
            )
        return qs


class ProductReviewListCreate(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()]
        return [AllowAny()]

    def get_queryset(self):
        return Review.objects.filter(product__slug=self.kwargs['slug'])

    def perform_create(self, serializer):
        from orders.models import OrderItem
        product = get_object_or_404(Product, slug=self.kwargs['slug'])
        has_purchased = OrderItem.objects.filter(
            order__user=self.request.user,
            product=product,
            order__status__in=['paid', 'shipped', 'delivered']
        ).exists()
        if not has_purchased:
            raise PermissionDenied("You must purchase this product before reviewing it.")
        serializer.save(user=self.request.user, product=product)
