from django.urls import path
from .views import CheckoutView, OrderListView, OrderDetailView, ValidateCouponView

urlpatterns = [
    path('checkout/',        CheckoutView.as_view(),      name='checkout'),
    path('validate-coupon/', ValidateCouponView.as_view(), name='validate-coupon'),
    path('',                 OrderListView.as_view(),      name='order-list'),
    path('<int:pk>/',        OrderDetailView.as_view(),    name='order-detail'),
]
