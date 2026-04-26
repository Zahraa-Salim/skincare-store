from django.urls import path
from .views import (
    ProductListView, ProductDetailView,
    RelatedProductsView, CategoryListView,
    IngredientListView, ProductReviewListCreate,
)

urlpatterns = [
    path('',
         ProductListView.as_view(),    name='product-list'),
    path('categories/',
         CategoryListView.as_view(),   name='category-list'),
    path('ingredients/',
         IngredientListView.as_view(), name='ingredient-list'),
    path('<slug:slug>/reviews/',
         ProductReviewListCreate.as_view(), name='product-reviews'),
    path('<slug:slug>/related/',
         RelatedProductsView.as_view(),name='product-related'),
    path('<slug:slug>/',
         ProductDetailView.as_view(),  name='product-detail'),
]
