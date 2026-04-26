from django.db import models
from django.conf import settings
from django.utils import timezone
from decimal import Decimal


class Order(models.Model):
    STATUS = [
        ('pending',    'Pending'),
        ('paid',       'Paid'),
        ('processing', 'Processing'),
        ('shipped',    'Shipped'),
        ('delivered',  'Delivered'),
        ('cancelled',  'Cancelled'),
    ]
    user             = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL, null=True,
        related_name='orders'
    )
    shipping_address = models.ForeignKey(
        'accounts.Address',
        on_delete=models.SET_NULL, null=True,
        related_name='orders'
    )
    status      = models.CharField(
        max_length=20, choices=STATUS, default='pending'
    )
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    notes       = models.TextField(blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Order #{self.pk} — {self.user}"


class OrderItem(models.Model):
    order        = models.ForeignKey(
        Order, on_delete=models.CASCADE, related_name='items'
    )
    product      = models.ForeignKey(
        'products.Product',
        on_delete=models.SET_NULL, null=True
    )
    product_name = models.CharField(max_length=255)  # snapshot
    unit_price   = models.DecimalField(
        max_digits=10, decimal_places=2
    )  # snapshot — NEVER recalculate from product.price
    quantity     = models.PositiveIntegerField()

    @property
    def subtotal(self):
        return self.unit_price * self.quantity

    def __str__(self):
        return f"{self.quantity}× {self.product_name}"


class Coupon(models.Model):
    DISCOUNT_CHOICES = [('percent', 'Percentage'), ('fixed', 'Fixed Amount')]

    code           = models.CharField(max_length=20, unique=True)
    discount_type  = models.CharField(max_length=10, choices=DISCOUNT_CHOICES)
    discount_value = models.DecimalField(max_digits=10, decimal_places=2)
    min_order      = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    max_uses       = models.PositiveIntegerField(null=True, blank=True)
    uses_count     = models.PositiveIntegerField(default=0)
    is_active      = models.BooleanField(default=True)
    expires_at     = models.DateTimeField(null=True, blank=True)

    def is_valid(self, order_total):
        if not self.is_active:
            return False, "This coupon is inactive."
        if self.expires_at and timezone.now() > self.expires_at:
            return False, "This coupon has expired."
        if self.max_uses and self.uses_count >= self.max_uses:
            return False, "This coupon has reached its usage limit."
        if Decimal(str(order_total)) < self.min_order:
            return False, f"Minimum order of ${self.min_order} required."
        return True, ""

    def apply(self, order_total):
        total = Decimal(str(order_total))
        if self.discount_type == 'percent':
            return total * (self.discount_value / 100)
        return min(self.discount_value, total)

    def __str__(self):
        return self.code
