from django.db import models
from django.utils.text import slugify
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator


class Ingredient(models.Model):
    CATEGORY_CHOICES = [
        ('Humectant',  'Humectant'),
        ('Antioxidant','Antioxidant'),
        ('Exfoliant',  'Exfoliant'),
        ('Emollient',  'Emollient'),
        ('Active',     'Active'),
        ('Botanical',  'Botanical'),
        ('Barrier',    'Barrier'),
    ]
    name         = models.CharField(max_length=100, unique=True)
    slug         = models.SlugField(max_length=120, unique=True, blank=True)
    category     = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    what_it_does = models.TextField()
    best_for     = models.JSONField(default=list,
                        help_text='List of skin types e.g. ["Dry","Oily"]')
    avoid_with   = models.CharField(max_length=255, blank=True,
                        help_text='Ingredient pairing warning')
    is_published = models.BooleanField(default=True)
    sort_order   = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Category(models.Model):
    name        = models.CharField(max_length=100, unique=True)
    slug        = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)
    image       = models.ImageField(
        upload_to='categories/', blank=True, null=True
    )

    class Meta:
        verbose_name_plural = 'categories'
        ordering = ['name']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    SKIN_CHOICES = [
        ('oily',        'Oily'),
        ('dry',         'Dry'),
        ('combination', 'Combination'),
        ('sensitive',   'Sensitive'),
        ('normal',      'Normal'),
        ('all',         'All Skin Types'),
    ]
    category         = models.ForeignKey(
        Category, on_delete=models.SET_NULL,
        null=True, related_name='products'
    )
    name             = models.CharField(max_length=255)
    slug             = models.SlugField(max_length=280, unique=True, blank=True)
    description      = models.CharField(max_length=500)
    long_description = models.TextField(blank=True)
    ingredients      = models.TextField(
        blank=True,
        help_text='One ingredient per line'
    )
    how_to_use       = models.TextField(
        blank=True,
        help_text='One step per line'
    )
    skin_type        = models.CharField(
        max_length=20, choices=SKIN_CHOICES, default='all'
    )
    price            = models.DecimalField(max_digits=10, decimal_places=2)
    compare_price    = models.DecimalField(
        max_digits=10, decimal_places=2,
        blank=True, null=True,
        help_text='Original price for strikethrough display'
    )
    stock            = models.PositiveIntegerField(default=0)
    is_featured      = models.BooleanField(default=False)
    is_available     = models.BooleanField(default=True)
    model_file       = models.FileField(
        upload_to='models3d/', blank=True, null=True,
        help_text='Optional .glb file for Three.js 3D viewer'
    )
    created_at       = models.DateTimeField(auto_now_add=True)
    updated_at       = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    @property
    def primary_image(self):
        img = self.images.filter(is_primary=True).first()
        return img or self.images.first()

    def __str__(self):
        return self.name


class ProductImage(models.Model):
    product    = models.ForeignKey(
        Product, on_delete=models.CASCADE, related_name='images'
    )
    image      = models.ImageField(upload_to='products/')
    alt_text   = models.CharField(max_length=255, blank=True)
    is_primary = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'id']

    def __str__(self):
        return f"{self.product.name} — image {self.sort_order}"


class Review(models.Model):
    product    = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reviews')
    user       = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    rating     = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    title      = models.CharField(max_length=100, blank=True)
    body       = models.TextField(max_length=1000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['product', 'user']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.email} → {self.product.name} ({self.rating}★)"
