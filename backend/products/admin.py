from django.contrib import admin
from django.utils.html import format_html
from config.admin_site import lumiere_admin
from .models import Category, Product, ProductImage, Review, Ingredient


class ProductImageInline(admin.StackedInline):
    model   = ProductImage
    extra   = 1
    fields  = ['image','alt_text','is_primary','sort_order']


class CategoryAdmin(admin.ModelAdmin):
    list_display  = ['name','slug']
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ['name']


class ProductAdmin(admin.ModelAdmin):
    inlines           = [ProductImageInline]
    list_display      = ['name','category','skin_type','price',
                         'stock','is_featured','is_available','thumbnail']
    list_filter       = ['category','skin_type','is_featured','is_available']
    search_fields     = ['name','description','ingredients']
    prepopulated_fields = {'slug': ('name',)}
    list_editable     = ['is_featured','is_available','stock']
    readonly_fields   = ['thumbnail']

    def thumbnail(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img:
            return format_html(
                '<img src="{}" style="height:50px;border-radius:4px">',
                img.image.url
            )
        return '—'
    thumbnail.short_description = 'Image'


class ReviewAdmin(admin.ModelAdmin):
    list_display  = ['product', 'user', 'rating', 'created_at']
    list_filter   = ['rating']
    search_fields = ['product__name', 'user__email']


class IngredientAdmin(admin.ModelAdmin):
    list_display  = ['name','category','is_published','sort_order']
    list_filter   = ['category','is_published']
    search_fields = ['name','what_it_does']
    list_editable = ['is_published','sort_order']
    prepopulated_fields = {'slug': ('name',)}


lumiere_admin.register(Category, CategoryAdmin)
lumiere_admin.register(Product, ProductAdmin)
lumiere_admin.register(Review, ReviewAdmin)
lumiere_admin.register(Ingredient, IngredientAdmin)
