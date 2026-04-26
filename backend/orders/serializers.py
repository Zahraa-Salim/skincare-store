from rest_framework import serializers
from .models import Order, OrderItem
from accounts.serializers import AddressSerializer


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(
        max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        model  = OrderItem
        fields = ['id','product','product_name',
                  'unit_price','quantity','subtotal']


class OrderSerializer(serializers.ModelSerializer):
    items            = OrderItemSerializer(many=True, read_only=True)
    shipping_address = AddressSerializer(read_only=True)

    class Meta:
        model  = Order
        fields = ['id','status','total_price',
                  'notes','items','created_at','shipping_address']
