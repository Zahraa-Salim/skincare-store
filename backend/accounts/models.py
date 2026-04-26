from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    SKIN_CHOICES = [
        ('oily',        'Oily'),
        ('dry',         'Dry'),
        ('combination', 'Combination'),
        ('sensitive',   'Sensitive'),
        ('normal',      'Normal'),
    ]
    skin_type = models.CharField(
        max_length=20, choices=SKIN_CHOICES,
        blank=True, null=True
    )
    newsletter_opt_in = models.BooleanField(default=False)

    def __str__(self):
        return self.email


class Address(models.Model):
    LABEL_CHOICES = [
        ('home',  'Home'),
        ('work',  'Work'),
        ('other', 'Other'),
    ]
    user        = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='addresses'
    )
    label       = models.CharField(
        max_length=10, choices=LABEL_CHOICES, default='home'
    )
    street      = models.CharField(max_length=255)
    city        = models.CharField(max_length=100)
    country     = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=20)
    is_default  = models.BooleanField(default=False)

    class Meta:
        verbose_name_plural = 'addresses'

    def save(self, *args, **kwargs):
        # Enforce single default per user
        if self.is_default:
            Address.objects.filter(
                user=self.user, is_default=True
            ).exclude(pk=self.pk).update(is_default=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.email} — {self.label}"


class Wishlist(models.Model):
    user     = models.OneToOneField(User, on_delete=models.CASCADE, related_name='wishlist')
    products = models.ManyToManyField('products.Product', blank=True, related_name='wishlisted_by')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.email}'s wishlist"
