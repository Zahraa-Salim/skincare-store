"""
Usage:
    python manage.py update_images  # Replace all product images with skincare photos from Pexels
"""

import os
import tempfile
import urllib.request
from django.core.files import File
from django.core.management.base import BaseCommand
from products.models import Category, Product, ProductImage

# Product name to primary image seed mapping
PRODUCT_IMAGE_SEEDS = {
    "Luminous Vitamin C Serum": "vitamin-c-serum",
    "Hyaluronic Acid Plumping Serum": "ha-serum",
    "Retinol Renewal Night Serum": "retinol-serum",
    "Barrier Repair Rich Cream": "rich-cream",
    "Balancing Oil-Free Gel Moisturiser": "gel-moisturiser",
    "Soothing Centella Recovery Cream": "cica-cream",
    "Gentle Micellar Cleansing Gel": "gel-cleanser",
    "Resurfacing AHA Cleanser": "aha-cleanser",
    "Nourishing Oil Cleanser": "oil-cleanser",
    "Pore-Minimising BHA Toner": "bha-toner",
    "Hydrating Rose Essence Toner": "bha-toner",
    "Collagen Boost Eye Serum": "bright-eyes",
    "Invisible Shield SPF 50+ PA++++": "sunscreen-tube",
    "Tinted Mineral SPF 30": "mineral-spf",
    "Brightening Peptide Eye Cream": "bright-eyes",
}

SKINCARE_IMAGE_URLS = {
    # ── Categories ─────────────────────────────────────────
    "serum-bottle":    "https://images.pexels.com/photos/3735153/pexels-photo-3735153.jpeg?auto=compress&w=800",
    "face-cream":      "https://images.pexels.com/photos/4464811/pexels-photo-4464811.jpeg?auto=compress&w=800",
    "cleanser":        "https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg?auto=compress&w=800",
    "toner-bottle":    "https://images.pexels.com/photos/4046305/pexels-photo-4046305.jpeg?auto=compress&w=800",
    "eye-cream":       "https://images.pexels.com/photos/3823489/pexels-photo-3823489.jpeg?auto=compress&w=800",
    "sunscreen":       "https://images.pexels.com/photos/5938277/pexels-photo-5938277.jpeg?auto=compress&w=800",
    # ── Product primaries ────────────────────────────────────
    "vitamin-c-serum": "https://images.pexels.com/photos/5938302/pexels-photo-5938302.jpeg?auto=compress&w=800",
    "ha-serum":        "https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&w=800",
    "retinol-serum":   "https://images.pexels.com/photos/5938367/pexels-photo-5938367.jpeg?auto=compress&w=800",
    "rich-cream":      "https://images.pexels.com/photos/4041388/pexels-photo-4041388.jpeg?auto=compress&w=800",
    "gel-moisturiser": "https://images.pexels.com/photos/4046316/pexels-photo-4046316.jpeg?auto=compress&w=800",
    "cica-cream":      "https://images.pexels.com/photos/5938272/pexels-photo-5938272.jpeg?auto=compress&w=800",
    "gel-cleanser":    "https://images.pexels.com/photos/3373744/pexels-photo-3373744.jpeg?auto=compress&w=800",
    "aha-cleanser":    "https://images.pexels.com/photos/3373739/pexels-photo-3373739.jpeg?auto=compress&w=800",
    "oil-cleanser":    "https://images.pexels.com/photos/4041394/pexels-photo-4041394.jpeg?auto=compress&w=800",
    "bha-toner":       "https://images.pexels.com/photos/3762876/pexels-photo-3762876.jpeg?auto=compress&w=800",
    "rose-toner":      "https://images.pexels.com/photos/4041375/pexels-photo-4041375.jpeg?auto=compress&w=800",
    "eye-serum":       "https://images.pexels.com/photos/3785171/pexels-photo-3785171.jpeg?auto=compress&w=800",
    "sunscreen-tube":  "https://images.pexels.com/photos/5938278/pexels-photo-5938278.jpeg?auto=compress&w=800",
    "mineral-spf":     "https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg?auto=compress&w=800",
    # ── Secondary / lifestyle ────────────────────────────────
    "serum-texture":   "https://images.pexels.com/photos/6621462/pexels-photo-6621462.jpeg?auto=compress&w=800",
    "bright-skin":     "https://images.pexels.com/photos/3762875/pexels-photo-3762875.jpeg?auto=compress&w=800",
    "hydration":       "https://images.pexels.com/photos/5938367/pexels-photo-5938367.jpeg?auto=compress&w=800",
    "night-routine":   "https://images.pexels.com/photos/4047153/pexels-photo-4047153.jpeg?auto=compress&w=800",
    "cream-texture":   "https://images.pexels.com/photos/4464811/pexels-photo-4464811.jpeg?auto=compress&w=800",
    "soft-skin":       "https://images.pexels.com/photos/3762875/pexels-photo-3762875.jpeg?auto=compress&w=800",
    "matte-skin":      "https://images.pexels.com/photos/5938302/pexels-photo-5938302.jpeg?auto=compress&w=800",
    "calm-skin":       "https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&w=800",
    "clean-skin":      "https://images.pexels.com/photos/3373739/pexels-photo-3373739.jpeg?auto=compress&w=800",
    "smooth-texture":  "https://images.pexels.com/photos/5938277/pexels-photo-5938277.jpeg?auto=compress&w=800",
    "botanical-oil":   "https://images.pexels.com/photos/4041394/pexels-photo-4041394.jpeg?auto=compress&w=800",
    "clear-pores":     "https://images.pexels.com/photos/5938272/pexels-photo-5938272.jpeg?auto=compress&w=800",
    "rose-petals":     "https://images.pexels.com/photos/4041375/pexels-photo-4041375.jpeg?auto=compress&w=800",
    "bright-eyes":     "https://images.pexels.com/photos/3823489/pexels-photo-3823489.jpeg?auto=compress&w=800",
    "lifted-eye":      "https://images.pexels.com/photos/3785171/pexels-photo-3785171.jpeg?auto=compress&w=800",
    "spf-protection":  "https://images.pexels.com/photos/4046305/pexels-photo-4046305.jpeg?auto=compress&w=800",
    "natural-glow":    "https://images.pexels.com/photos/4046316/pexels-photo-4046316.jpeg?auto=compress&w=800",
}


class Command(BaseCommand):
    help = "Update all product images with skincare photos from Pexels (preserves all product data)"

    def handle(self, *args, **options):
        self.stdout.write("Starting skincare image update...\n")

        # Update category images
        for category in Category.objects.all():
            # Map category name to seed (convert "Serums" → "serum-bottle", etc.)
            category_seeds = {
                "Serums": "serum-bottle",
                "Moisturizers": "face-cream",
                "Cleansers": "cleanser",
                "Toners": "toner-bottle",
                "Eye Care": "eye-cream",
                "Sunscreen": "sunscreen",
            }
            image_seed = category_seeds.get(category.name)
            if not image_seed:
                self.stdout.write(self.style.WARNING(f"⊘ {category.name}: No seed mapping"))
                continue

            url = SKINCARE_IMAGE_URLS.get(image_seed)
            if not url:
                self.stdout.write(self.style.WARNING(f"⊘ {category.name}: No URL for seed '{image_seed}'"))
                continue

            try:
                self._download_and_save_image(category.image, url, f"{image_seed}.jpg")
                self.stdout.write(self.style.SUCCESS(f"✓ Category: {category.name}"))
            except Exception as e:
                self.stdout.write(self.style.WARNING(f"✗ Category {category.name}: {e}"))

        self.stdout.write("")

        # Update product images
        for product in Product.objects.all():
            primary_seed = PRODUCT_IMAGE_SEEDS.get(product.name)
            if not primary_seed:
                self.stdout.write(self.style.WARNING(f"⊘ {product.name}: No seed mapping"))
                continue

            url = SKINCARE_IMAGE_URLS.get(primary_seed)
            if not url:
                self.stdout.write(self.style.WARNING(f"⊘ {product.name}: No URL for seed '{primary_seed}'"))
                continue

            # Update the primary image
            primary_img = product.images.filter(is_primary=True).first()
            if not primary_img:
                primary_img = product.images.first()

            if not primary_img:
                self.stdout.write(self.style.WARNING(f"⊘ {product.name}: No images exist"))
                continue

            try:
                self._download_and_save_product_image(primary_img, url)
                self.stdout.write(self.style.SUCCESS(f"✓ Product: {product.name}"))
            except Exception as e:
                self.stdout.write(self.style.WARNING(f"✗ {product.name}: {e}"))

        self.stdout.write(self.style.SUCCESS("\n✓ Skincare image update complete!"))

    def _download_and_save_image(self, image_field, url, filename):
        tmp_path = tempfile.mktemp(suffix=".jpg")
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            with open(tmp_path, 'wb') as f:
                f.write(response.read())

        with open(tmp_path, 'rb') as f:
            image_field.save(filename, File(f), save=True)

        try:
            os.unlink(tmp_path)
        except:
            pass

    def _download_and_save_product_image(self, product_image, url):
        tmp_path = tempfile.mktemp(suffix=".jpg")
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            with open(tmp_path, 'wb') as f:
                f.write(response.read())

        filename = f"product_{product_image.product.id}_{product_image.id}.jpg"
        with open(tmp_path, 'rb') as f:
            product_image.image.save(filename, File(f), save=True)

        try:
            os.unlink(tmp_path)
        except:
            pass
