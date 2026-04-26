from rest_framework import serializers
from django.db.models import Avg
from .models import Category, Product, ProductImage, Review, Ingredient


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'user_name', 'rating', 'title', 'body', 'created_at']
        read_only_fields = ['id', 'user_name', 'created_at']

    def get_user_name(self, obj):
        return f"{obj.user.first_name} {obj.user.last_name[0]}." if obj.user.last_name else obj.user.first_name


class IngredientSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Ingredient
        fields = ['id','name','slug','category','what_it_does',
                  'best_for','avoid_with']


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model  = Category
        fields = ['id','name','slug','description','image']


class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model  = ProductImage
        fields = ['id','image','alt_text','is_primary','sort_order']

    def get_image(self, obj):
        image_path = obj.image.name
        if image_path.startswith('http://') or image_path.startswith('https://'):
            return image_path
        request = self.context.get('request')
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight — used in /api/products/ list. Fast."""
    category_name  = serializers.CharField(
        source='category.name', read_only=True
    )
    primary_image  = serializers.SerializerMethodField()
    is_on_sale     = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    review_count   = serializers.SerializerMethodField()

    class Meta:
        model  = Product
        fields = [
            'id','slug','name','description','price','compare_price',
            'primary_image','skin_type','category','category_name',
            'is_featured','is_available','stock','is_on_sale',
            'average_rating','review_count',
        ]

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img:
            image_path = img.image.name
            if image_path.startswith('http://') or image_path.startswith('https://'):
                return image_path
            request = self.context.get('request')
            return request.build_absolute_uri(img.image.url) if request else img.image.url
        return None

    def get_is_on_sale(self, obj):
        return bool(obj.compare_price and obj.compare_price > obj.price)

    def get_average_rating(self, obj):
        result = obj.reviews.aggregate(avg=Avg('rating'))
        return round(result['avg'] or 0, 1)

    def get_review_count(self, obj):
        return obj.reviews.count()


class ProductDetailSerializer(ProductListSerializer):
    """Full detail — used in /api/products/<slug>/"""
    images       = ProductImageSerializer(many=True, read_only=True)
    ingredients  = serializers.SerializerMethodField()
    how_to_use   = serializers.SerializerMethodField()
    model_url    = serializers.SerializerMethodField()

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + [
            'long_description','images','ingredients',
            'how_to_use','model_url','created_at',
        ]

    def get_ingredients(self, obj):
        # Return objects with name + benefit for frontend compatibility
        return [
            {"name": line.strip(), "benefit": ""}
            for line in obj.ingredients.splitlines()
            if line.strip()
        ]

    def get_how_to_use(self, obj):
        return [line.strip()
                for line in obj.how_to_use.splitlines()
                if line.strip()]

    def get_model_url(self, obj):
        if not obj.model_file:
            return None
        request = self.context.get('request')
        return request.build_absolute_uri(obj.model_file.url) if request else obj.model_file.url
