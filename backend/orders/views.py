from decimal import Decimal
from django.db import transaction
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from cart.models import Cart, CartItem
from accounts.models import Address
from .models import Order, OrderItem, Coupon
from .serializers import OrderSerializer
from .emails import send_order_confirmation


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        address_id  = request.data.get('address_id')
        notes       = request.data.get('notes', '')
        coupon_code = request.data.get('coupon_code', '').strip().upper() if request.data.get('coupon_code') else None

        # Validate address belongs to user
        try:
            address = Address.objects.get(
                pk=address_id, user=request.user
            )
        except Address.DoesNotExist:
            return Response(
                {'error': 'Invalid shipping address.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get cart
        try:
            cart = Cart.objects.prefetch_related(
                'items__product'
            ).get(user=request.user)
        except Cart.DoesNotExist:
            return Response(
                {'error': 'Cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not cart.items.exists():
            return Response(
                {'error': 'Cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            # Lock product rows — prevents race conditions
            product_ids = cart.items.values_list('product_id', flat=True)
            from products.models import Product
            locked = Product.objects.select_for_update().filter(
                pk__in=product_ids
            )
            stock_map = {p.pk: p for p in locked}

            # Validate all stock before touching anything
            for item in cart.items.all():
                prod = stock_map[item.product_id]
                if item.quantity > prod.stock:
                    return Response(
                        {'error': f'"{prod.name}" only has '
                                  f'{prod.stock} in stock.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            # Snapshot total price
            total = sum(
                stock_map[item.product_id].price * item.quantity
                for item in cart.items.all()
            )

            # Apply coupon if provided
            coupon = None
            if coupon_code:
                try:
                    coupon = Coupon.objects.get(code=coupon_code)
                    valid, error = coupon.is_valid(total)
                    if not valid:
                        return Response({'error': error}, status=status.HTTP_400_BAD_REQUEST)
                    discount = coupon.apply(total)
                    total = Decimal(str(total)) - discount
                    coupon.uses_count += 1
                    coupon.save(update_fields=['uses_count'])
                except Coupon.DoesNotExist:
                    return Response({'error': 'Coupon not found.'}, status=status.HTTP_400_BAD_REQUEST)

            # Create order
            order = Order.objects.create(
                user=request.user,
                shipping_address=address,
                total_price=total,
                notes=notes,
            )

            # Create items + decrement stock
            for item in cart.items.all():
                prod = stock_map[item.product_id]
                OrderItem.objects.create(
                    order        = order,
                    product      = prod,
                    product_name = prod.name,    # snapshot
                    unit_price   = prod.price,   # snapshot
                    quantity     = item.quantity,
                )
                prod.stock -= item.quantity
                prod.save(update_fields=['stock'])

            # Clear cart
            cart.items.all().delete()

        try:
            send_order_confirmation(order)
        except Exception:
            pass

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED
        )


class OrderListView(generics.ListAPIView):
    serializer_class   = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).prefetch_related('items')


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class   = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Return 404 for other users' orders (not 403)
        return Order.objects.filter(user=self.request.user)


class ValidateCouponView(generics.GenericAPIView):
    permission_classes = [AllowAny]

    def post(self, request):
        code = request.data.get('code', '').strip().upper()
        cart_total = request.data.get('cart_total', 0)
        try:
            coupon = Coupon.objects.get(code=code)
        except Coupon.DoesNotExist:
            return Response({'error': 'Coupon not found.'}, status=400)
        valid, error = coupon.is_valid(cart_total)
        if not valid:
            return Response({'error': error}, status=400)
        discount = coupon.apply(cart_total)
        return Response({
            'valid': True,
            'discount_amount': float(discount),
            'final_total': float(Decimal(str(cart_total)) - discount),
        })
