from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Cart, CartItem
from .serializers import CartSerializer, CartItemSerializer


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        return Response(CartSerializer(
            cart, context={'request': request}
        ).data)


class AddToCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        from products.models import Product
        product_id = request.data.get('product_id')
        quantity   = int(request.data.get('quantity', 1))

        try:
            product = Product.objects.get(pk=product_id, is_available=True)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'},
                            status=status.HTTP_404_NOT_FOUND)

        cart, _ = Cart.objects.get_or_create(user=request.user)
        item, _ = CartItem.objects.get_or_create(cart=cart, product=product)
        new_qty  = item.quantity + quantity

        if new_qty > product.stock:
            return Response(
                {'error': f'Only {product.stock} in stock.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        item.quantity = new_qty
        item.save()
        return Response(CartSerializer(
            cart, context={'request': request}
        ).data)


class CartItemView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class   = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(cart__user=self.request.user)

    def update(self, request, *args, **kwargs):
        item    = self.get_object()
        new_qty = int(request.data.get('quantity', item.quantity))
        if new_qty > item.product.stock:
            return Response(
                {'error': f'Only {item.product.stock} in stock.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        item.quantity = max(1, new_qty)
        item.save()
        return Response(CartSerializer(item.cart, context={'request': request}).data)
