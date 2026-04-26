from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from config.admin_site import lumiere_admin

urlpatterns = [
    path('admin/', lumiere_admin.urls),

    # JWT tokens
    path('api/auth/token/',
         TokenObtainPairView.as_view(), name='token_obtain'),
    path('api/auth/token/refresh/',
         TokenRefreshView.as_view(), name='token_refresh'),

    # App routers (files you'll create next)
    path('api/auth/', include('accounts.urls')),
    path('api/products/', include('products.urls')),
    path('api/cart/', include('cart.urls')),
    path('api/orders/', include('orders.urls')),
    path('api/contact/', include('contact.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
