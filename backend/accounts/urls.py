from django.urls import path
from .views import RegisterView, LoginView, ProfileView, AddressListCreate, AddressDetail, ChangePasswordView, WishlistView

urlpatterns = [
    path('register/',            RegisterView.as_view(),      name='register'),
    path('login/',               LoginView.as_view(),          name='login'),
    path('users/me/',            ProfileView.as_view(),        name='profile'),
    path('addresses/',           AddressListCreate.as_view(),  name='address-list'),
    path('addresses/<int:pk>/',  AddressDetail.as_view(),      name='address-detail'),
    path('change-password/',     ChangePasswordView.as_view(), name='change-password'),
    path('wishlist/',            WishlistView.as_view(),        name='wishlist'),
]
