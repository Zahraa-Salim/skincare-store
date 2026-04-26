"""
Usage:
    python manage.py seed              # populate the database
    python manage.py seed --flush      # wipe app data first, then populate
"""

import os
import shutil
import tempfile
import urllib.request
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.files import File
from django.core.management.base import BaseCommand
from django.utils import timezone

from products.models import Category, Product, ProductImage, Review, Ingredient
from orders.models import Coupon

User = get_user_model()


# ---------------------------------------------------------------------------
# Raw data
# ---------------------------------------------------------------------------

CATEGORIES = [
    {
        "name": "Serums",
        "description": "Concentrated treatments packed with active ingredients for targeted skin concerns.",
        "image_seed": "serum-bottle",
    },
    {
        "name": "Moisturizers",
        "description": "Rich creams and lightweight lotions that seal in hydration all day long.",
        "image_seed": "face-cream",
    },
    {
        "name": "Cleansers",
        "description": "Gentle yet effective formulas that remove impurities without stripping the skin.",
        "image_seed": "cleanser",
    },
    {
        "name": "Toners",
        "description": "Balancing mists and essences that prep skin to absorb serums and moisturizers.",
        "image_seed": "toner-bottle",
    },
    {
        "name": "Eye Care",
        "description": "Delicate treatments formulated for the thin, sensitive skin around the eyes.",
        "image_seed": "eye-cream",
    },
    {
        "name": "Sunscreen",
        "description": "Broad-spectrum SPF protection that shields skin from UVA and UVB damage.",
        "image_seed": "sunscreen",
    },
]

PRODUCTS = [
    # ── Serums ──────────────────────────────────────────────────────────────
    {
        "category": "Serums",
        "name": "Luminous Vitamin C Serum",
        "description": "A brightening powerhouse with 15% stabilised vitamin C that fades dark spots in 4 weeks.",
        "long_description": (
            "Our Luminous Vitamin C Serum harnesses the potency of 15% L-Ascorbic Acid alongside "
            "Ferulic Acid and Vitamin E — a trio clinically proven to neutralise free radicals, "
            "visibly brighten uneven tone and stimulate collagen synthesis. The lightweight, "
            "water-serum texture absorbs in seconds and layers effortlessly under SPF or moisturiser."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "L-Ascorbic Acid (15%)", "Propylene Glycol", "Ferulic Acid",
            "Tocopherol (Vitamin E)", "Sodium Hyaluronate", "Panthenol",
            "Citric Acid", "Phenoxyethanol", "Ethylhexylglycerin",
        ]),
        "how_to_use": "\n".join([
            "Apply 3-4 drops to clean, dry skin each morning.",
            "Gently press into face and neck — do not rub.",
            "Follow with moisturiser and SPF 30+.",
            "Store in a cool, dark place to preserve potency.",
        ]),
        "skin_type": "all",
        "price": "85.00",
        "compare_price": "105.00",
        "stock": 80,
        "is_featured": True,
        "images": [
            {"seed": "vitamin-c-serum", "alt": "Luminous Vitamin C Serum bottle", "primary": True},
            {"seed": "serum-texture",   "alt": "Serum texture close-up"},
            {"seed": "bright-skin",     "alt": "Glowing skin result"},
        ],
    },
    {
        "category": "Serums",
        "name": "Hyaluronic Acid Plumping Serum",
        "description": "Multi-weight hyaluronic acid delivers deep, lasting hydration to all skin layers.",
        "long_description": (
            "This serum uses three molecular weights of Hyaluronic Acid to hydrate at every depth — "
            "high-weight HA forms a plumping film on the surface, medium-weight penetrates the "
            "epidermis, and low-weight micro-HA reaches the dermis for long-term moisture retention. "
            "Skin feels visibly bouncy within 20 minutes of the first application."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Sodium Hyaluronate (High MW)", "Sodium Hyaluronate (Low MW)",
            "Hydrolysed Hyaluronic Acid", "Glycerin", "Panthenol",
            "Allantoin", "Niacinamide (2%)", "Phenoxyethanol", "Ethylhexylglycerin",
        ]),
        "how_to_use": "\n".join([
            "Apply to damp skin morning and evening after cleansing.",
            "Use 4-5 drops and press gently over face and neck.",
            "Layer your moisturiser on top immediately to lock in moisture.",
        ]),
        "skin_type": "dry",
        "price": "72.00",
        "compare_price": None,
        "stock": 55,
        "is_featured": True,
        "images": [
            {"seed": "ha-serum",    "alt": "Hyaluronic Acid Serum", "primary": True},
            {"seed": "hydration",   "alt": "Hydrated skin close-up"},
        ],
    },
    {
        "category": "Serums",
        "name": "Retinol Renewal Night Serum",
        "description": "0.3% encapsulated retinol with ceramides — smooth skin, reduced fine lines, zero irritation.",
        "long_description": (
            "Traditional retinol can cause sensitivity. Our encapsulated 0.3% retinol releases "
            "slowly throughout the night, delivering proven anti-ageing results while dramatically "
            "reducing redness and peeling. Ceramides and Squalane restore the barrier as retinol "
            "renews it — waking up to visibly smoother, plumper skin."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Encapsulated Retinol (0.3%)", "Squalane",
            "Ceramide NP", "Ceramide AP", "Cholesterol",
            "Niacinamide (4%)", "Allantoin", "Tocopherol", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Use only at night on clean, dry skin.",
            "Apply a pea-sized amount and massage gently.",
            "Begin with 2-3 nights per week; build to nightly use over 4 weeks.",
            "Always use SPF 30+ the following morning.",
            "Avoid use during pregnancy.",
        ]),
        "skin_type": "combination",
        "price": "98.00",
        "compare_price": "118.00",
        "stock": 40,
        "is_featured": False,
        "images": [
            {"seed": "retinol-serum", "alt": "Retinol Night Serum", "primary": True},
            {"seed": "night-routine", "alt": "Evening skincare routine"},
        ],
    },
    # ── Moisturizers ────────────────────────────────────────────────────────
    {
        "category": "Moisturizers",
        "name": "Barrier Repair Rich Cream",
        "description": "A ceramide-loaded cream that rebuilds compromised skin barriers overnight.",
        "long_description": (
            "Formulated for dry and sensitive skin, this occlusive yet breathable cream floods "
            "the skin with five essential ceramides, Shea Butter and Oat Extract. Clinical trials "
            "showed a 47% improvement in TEWL (transepidermal water loss) after two weeks of "
            "nightly use. Fragrance-free, dye-free, dermatologist-approved."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Helianthus Annuus (Sunflower) Seed Oil", "Glycerin",
            "Butyrospermum Parkii (Shea) Butter", "Ceramide NP", "Ceramide AP",
            "Ceramide EOP", "Phytosphingosine", "Cholesterol",
            "Avena Sativa (Oat) Kernel Extract", "Allantoin", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Apply a generous amount to face and neck after toning.",
            "Use morning and evening as the final step of your routine.",
            "For very dry skin, layer over a hydrating serum.",
        ]),
        "skin_type": "dry",
        "price": "78.00",
        "compare_price": None,
        "stock": 65,
        "is_featured": True,
        "images": [
            {"seed": "rich-cream",     "alt": "Barrier Repair Rich Cream jar", "primary": True},
            {"seed": "cream-texture",  "alt": "Thick cream texture"},
            {"seed": "soft-skin",      "alt": "Smooth skin result"},
        ],
    },
    {
        "category": "Moisturizers",
        "name": "Balancing Oil-Free Gel Moisturiser",
        "description": "A weightless, mattifying gel that hydrates oily and combination skin without congestion.",
        "long_description": (
            "Water-gel hybrid technology delivers instant hydration while Niacinamide minimises "
            "pores and regulates sebum production. Zinc PCA keeps shine under control all day. "
            "Non-comedogenic, oil-free and silicone-free — perfect under makeup."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Glycerin", "Niacinamide (5%)", "Zinc PCA",
            "Sodium Hyaluronate", "Aloe Barbadensis Leaf Juice",
            "Panthenol", "Allantoin", "Carbomer", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Apply a small amount to clean skin morning and evening.",
            "Works perfectly as a standalone moisturiser or a light primer.",
        ]),
        "skin_type": "oily",
        "price": "58.00",
        "compare_price": "72.00",
        "stock": 90,
        "is_featured": True,
        "images": [
            {"seed": "gel-moisturiser", "alt": "Oil-Free Gel Moisturiser", "primary": True},
            {"seed": "matte-skin",      "alt": "Matte skin finish"},
        ],
    },
    {
        "category": "Moisturizers",
        "name": "Soothing Centella Recovery Cream",
        "description": "Centella Asiatica and Madecassoside calm redness, sensitivity and post-procedure skin.",
        "long_description": (
            "Inspired by Korean skincare's love of Cica, this fragrance-free cream delivers "
            "Centella Asiatica Extract, Madecassoside and Bisabolol in a milky, fast-absorbing "
            "base. Redness visibly reduces within hours. Safe for use after laser, chemical peels "
            "and microneedling — a true skin-recovery essential."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Centella Asiatica Extract (5%)", "Madecassoside",
            "Bisabolol", "Glycerin", "Sodium Hyaluronate",
            "Beta-Glucan", "Allantoin", "Squalane", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Apply liberally to cleansed skin whenever sensitivity flares.",
            "Safe to use multiple times daily during recovery periods.",
            "Can be used as an overnight mask — apply a thicker layer before bed.",
        ]),
        "skin_type": "sensitive",
        "price": "65.00",
        "compare_price": None,
        "stock": 50,
        "is_featured": False,
        "images": [
            {"seed": "cica-cream",     "alt": "Centella Recovery Cream", "primary": True},
            {"seed": "calm-skin",      "alt": "Calm, even-toned skin"},
        ],
    },
    # ── Cleansers ────────────────────────────────────────────────────────────
    {
        "category": "Cleansers",
        "name": "Gentle Micellar Cleansing Gel",
        "description": "A low-pH foaming gel that removes makeup, SPF and impurities without disrupting the skin barrier.",
        "long_description": (
            "pH-balanced at 5.5 to match the skin's natural acid mantle, this cleanser lathers "
            "softly to lift away the day without ever leaving a tight or squeaky feeling. "
            "Panthenol and Allantoin soothe as it cleans. Ophthalmologist-tested — safe enough "
            "to use around the eyes."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Cocamidopropyl Betaine", "Sodium Lauryl Glucose Carboxylate",
            "Glycerin", "Panthenol", "Allantoin",
            "Citric Acid", "Sodium Benzoate", "Potassium Sorbate",
        ]),
        "how_to_use": "\n".join([
            "Wet face with lukewarm water.",
            "Pump 1-2 times into palms and lather.",
            "Massage over face for 30-60 seconds, then rinse thoroughly.",
            "Use morning and evening.",
        ]),
        "skin_type": "all",
        "price": "38.00",
        "compare_price": None,
        "stock": 120,
        "is_featured": False,
        "images": [
            {"seed": "gel-cleanser",  "alt": "Micellar Cleansing Gel", "primary": True},
            {"seed": "clean-skin",    "alt": "Freshly cleansed skin"},
        ],
    },
    {
        "category": "Cleansers",
        "name": "Resurfacing AHA Cleanser",
        "description": "10% glycolic acid cleanser that polishes away dullness and unclogs pores in one step.",
        "long_description": (
            "This leave-on-for-60-seconds rinse-off treatment cleanser dissolves dead surface "
            "cells via 10% Glycolic Acid and 1% Salicylic Acid while Green Tea Extract "
            "neutralises free radicals. Weekly use reveals brighter, smoother skin without "
            "the need for a separate physical scrub."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Glycolic Acid (10%)", "Salicylic Acid (1%)",
            "Cocamidopropyl Betaine", "Glycerin",
            "Camellia Sinensis (Green Tea) Leaf Extract", "Niacinamide",
            "Panthenol", "Citric Acid", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Apply to dry skin and leave for 60 seconds.",
            "Add a little water and massage to emulsify.",
            "Rinse thoroughly with lukewarm water.",
            "Use 2-3 times per week in the evening only.",
            "Always follow with SPF the next morning.",
        ]),
        "skin_type": "combination",
        "price": "48.00",
        "compare_price": "58.00",
        "stock": 70,
        "is_featured": False,
        "images": [
            {"seed": "aha-cleanser",   "alt": "AHA Resurfacing Cleanser", "primary": True},
            {"seed": "smooth-texture", "alt": "Smooth skin texture"},
        ],
    },
    {
        "category": "Cleansers",
        "name": "Nourishing Oil Cleanser",
        "description": "A botanical oil blend that melts away waterproof makeup and sunscreen while nourishing dry skin.",
        "long_description": (
            "The oil-cleansing method's favourite formula — a silky blend of Camellia, Rosehip "
            "and Jojoba oils emulsifies on contact with water, rinsing away completely without "
            "greasy residue. Ideal as the first step in a double-cleanse routine or as a "
            "standalone for dry, dehydrated complexions."
        ),
        "ingredients": "\n".join([
            "Camellia Oleifera (Camellia) Seed Oil", "Simmondsia Chinensis (Jojoba) Seed Oil",
            "Rosa Canina (Rosehip) Fruit Oil", "PEG-8 Beeswax",
            "Isopropyl Myristate", "Tocopheryl Acetate",
            "Lavandula Angustifolia (Lavender) Flower Oil",
        ]),
        "how_to_use": "\n".join([
            "Dispense 2-3 pumps onto dry hands and massage onto dry face.",
            "Spend 60 seconds dissolving makeup and impurities.",
            "Wet hands and continue massaging to emulsify.",
            "Rinse with warm water or remove with a damp cloth.",
        ]),
        "skin_type": "dry",
        "price": "52.00",
        "compare_price": None,
        "stock": 45,
        "is_featured": False,
        "images": [
            {"seed": "oil-cleanser",  "alt": "Nourishing Oil Cleanser", "primary": True},
            {"seed": "botanical-oil", "alt": "Botanical oil blend"},
        ],
    },
    # ── Toners ───────────────────────────────────────────────────────────────
    {
        "category": "Toners",
        "name": "Pore-Minimising BHA Toner",
        "description": "2% salicylic acid toner that deep-cleans pores, controls oil and prevents breakouts.",
        "long_description": (
            "Salicylic Acid is oil-soluble, meaning it can travel into pores and dissolve the "
            "sebum and dead cells that cause congestion. At 2% — the FDA-approved maximum for "
            "OTC acne products — this alcohol-free toner clears existing blemishes and keeps "
            "new ones from forming. Witch Hazel tightens pores; Aloe soothes."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Salicylic Acid (2%)", "Hamamelis Virginiana (Witch Hazel) Water",
            "Aloe Barbadensis Leaf Juice", "Glycerin", "Niacinamide (2%)",
            "Panthenol", "Sodium PCA", "Citric Acid", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "After cleansing, saturate a cotton pad and swipe over face avoiding the eye area.",
            "Alternatively, pour a small amount into palms and press into skin.",
            "Use once daily in the evening; sensitive skin — start every other day.",
            "Do not rinse off.",
        ]),
        "skin_type": "oily",
        "price": "42.00",
        "compare_price": "52.00",
        "stock": 85,
        "is_featured": False,
        "images": [
            {"seed": "bha-toner",    "alt": "BHA Pore Toner", "primary": True},
            {"seed": "clear-pores",  "alt": "Clear pores result"},
        ],
    },
    {
        "category": "Toners",
        "name": "Hydrating Rose Essence Toner",
        "description": "A skin-quenching essence mist with Damask Rose water and beta-glucan for plump, glowy skin.",
        "long_description": (
            "More essence than toner, this weightless mist drenches skin in Damask Rose Hydrosol, "
            "Beta-Glucan and Sodium Hyaluronate. Spritz directly onto skin or press in with "
            "hands for the Korean 7-skin method. The natural rose scent comes entirely from "
            "the pure hydrosol — no synthetic fragrance added."
        ),
        "ingredients": "\n".join([
            "Rosa Damascena (Damask Rose) Flower Water", "Aqua (Water)", "Glycerin",
            "Beta-Glucan", "Sodium Hyaluronate", "Panthenol",
            "Allantoin", "Rosa Canina (Rosehip) Fruit Extract",
            "Phenoxyethanol", "Ethylhexylglycerin",
        ]),
        "how_to_use": "\n".join([
            "Hold 20-30 cm from face and mist 2-3 times.",
            "Gently press into skin with clean palms.",
            "Layer 3-7 times for the 7-skin hydration method.",
            "Use morning and evening after cleansing.",
        ]),
        "skin_type": "dry",
        "price": "45.00",
        "compare_price": None,
        "stock": 60,
        "is_featured": True,
        "images": [
            {"seed": "rose-toner",   "alt": "Rose Essence Toner", "primary": True},
            {"seed": "rose-petals",  "alt": "Damask rose petals"},
        ],
    },
    # ── Eye Care ─────────────────────────────────────────────────────────────
    {
        "category": "Eye Care",
        "name": "Brightening Peptide Eye Cream",
        "description": "A firming eye cream with five peptides and caffeine that lifts, brightens and de-puffs.",
        "long_description": (
            "The eye area shows ageing earliest — so we formulated the most peptide-dense eye "
            "cream in our range. Five targeted peptides (Matrixyl 3000, Argireline, Leuphasyl, "
            "Eyeseryl and SNAP-8) work synergistically to firm, smooth crow's feet and improve "
            "elasticity. Caffeine rapidly constricts blood vessels to reduce dark circles and "
            "puffiness within minutes of application."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Glycerin", "Palmitoyl Tripeptide-1", "Palmitoyl Tetrapeptide-7",
            "Acetyl Hexapeptide-3", "Dipeptide-2", "Palmitoyl Oligopeptide",
            "Caffeine (2%)", "Sodium Hyaluronate", "Squalane",
            "Tocopherol", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Dot a small amount (rice-grain size) under each eye and on the brow bone.",
            "Gently tap in with your ring finger — never pull or rub.",
            "Use morning and evening.",
            "Allow to fully absorb before applying concealer.",
        ]),
        "skin_type": "all",
        "price": "68.00",
        "compare_price": "82.00",
        "stock": 55,
        "is_featured": True,
        "images": [
            {"seed": "eye-cream",    "alt": "Peptide Eye Cream", "primary": True},
            {"seed": "bright-eyes",  "alt": "Bright, lifted eyes"},
        ],
    },
    {
        "category": "Eye Care",
        "name": "Collagen Boost Eye Serum",
        "description": "A silky liquid serum that targets deep wrinkles and loss of elasticity around the eyes.",
        "long_description": (
            "This ultra-thin serum penetrates deeper than any cream, delivering Retinyl Palmitate "
            "(a gentle retinoid ester), Copper Peptides and Niacinamide directly to the dermis. "
            "Skin around the eyes appears tighter and lines fill in progressively over 8 weeks."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Retinyl Palmitate", "Copper Tripeptide-1", "Niacinamide (3%)",
            "Sodium Hyaluronate", "Glycerin", "Panthenol",
            "Allantoin", "Squalane", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Apply 1 drop per eye area in the evening only.",
            "Tap gently with ring finger until absorbed.",
            "Follow with eye cream for extra nourishment.",
            "Use SPF around the eyes the following morning.",
        ]),
        "skin_type": "normal",
        "price": "75.00",
        "compare_price": None,
        "stock": 35,
        "is_featured": False,
        "images": [
            {"seed": "eye-serum",    "alt": "Collagen Eye Serum", "primary": True},
            {"seed": "lifted-eye",   "alt": "Lifted eye contour"},
        ],
    },
    # ── Sunscreen ────────────────────────────────────────────────────────────
    {
        "category": "Sunscreen",
        "name": "Invisible Shield SPF 50+ PA++++",
        "description": "A featherweight, invisible SPF 50+ that doubles as a silky makeup primer.",
        "long_description": (
            "Invisible Shield uses a next-generation hybrid UV filter system combining Tinosorb S "
            "and Uvinul A Plus for superior broad-spectrum protection — rated SPF 50+ UVB and "
            "PA++++ UVA. The silicone-free, alcohol-free formula smooths pores, controls shine "
            "and leaves zero white cast on all skin tones. Reef-safe formula."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine (Tinosorb S)",
            "Diethylamino Hydroxybenzoyl Hexyl Benzoate (Uvinul A Plus)", "Glycerin",
            "Niacinamide (3%)", "Sodium Hyaluronate",
            "Tocopheryl Acetate", "Allantoin", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Apply as the final step of your morning routine.",
            "Use at least ¼ teaspoon (1.25 ml) for the face alone.",
            "Reapply every 2 hours when outdoors.",
            "Do not rub in — press gently for best SPF performance.",
        ]),
        "skin_type": "all",
        "price": "55.00",
        "compare_price": "65.00",
        "stock": 100,
        "is_featured": True,
        "images": [
            {"seed": "sunscreen-tube", "alt": "Invisible Shield SPF 50+", "primary": True},
            {"seed": "spf-protection", "alt": "SPF protection outdoor"},
        ],
    },
    {
        "category": "Sunscreen",
        "name": "Tinted Mineral SPF 30",
        "description": "Zinc oxide mineral SPF 30 with a universal tint — natural coverage and sun protection in one.",
        "long_description": (
            "100% mineral UV filters (Zinc Oxide 18%) sit on the surface of the skin rather than "
            "being absorbed — making this the safest choice for pregnant women, children and "
            "sensitive skin. The adaptive light-beige tint blends seamlessly on all complexions "
            "and replaces light foundation for effortless no-makeup days."
        ),
        "ingredients": "\n".join([
            "Aqua (Water)", "Zinc Oxide (18%)", "Caprylic/Capric Triglyceride",
            "Glycerin", "Iron Oxides (CI 77491, CI 77492, CI 77499)",
            "Mica", "Squalane", "Tocopherol", "Phenoxyethanol",
        ]),
        "how_to_use": "\n".join([
            "Apply evenly to face and neck 15 minutes before sun exposure.",
            "Blend thoroughly to avoid any white cast.",
            "Reapply every 2 hours or after sweating and swimming.",
        ]),
        "skin_type": "sensitive",
        "price": "48.00",
        "compare_price": None,
        "stock": 75,
        "is_featured": False,
        "images": [
            {"seed": "mineral-spf",  "alt": "Tinted Mineral SPF 30", "primary": True},
            {"seed": "natural-glow", "alt": "Natural glowing coverage"},
        ],
    },
]

COUPONS = [
    {
        "code": "WELCOME10",
        "discount_type": "percent",
        "discount_value": "10.00",
        "min_order": "0.00",
        "max_uses": None,
        "is_active": True,
        "expires_at": None,
    },
    {
        "code": "SAVE20",
        "discount_type": "percent",
        "discount_value": "20.00",
        "min_order": "100.00",
        "max_uses": 500,
        "is_active": True,
        "expires_at": None,
    },
    {
        "code": "FLAT15",
        "discount_type": "fixed",
        "discount_value": "15.00",
        "min_order": "50.00",
        "max_uses": 200,
        "is_active": True,
        "expires_at": None,
    },
]

DEMO_USERS = [
    {"email": "sarah@example.com",  "username": "sarah_m",  "first_name": "Sarah",  "last_name": "Mitchell",  "skin_type": "dry"},
    {"email": "elena@example.com",  "username": "elena_r",  "first_name": "Elena",  "last_name": "Roberts",   "skin_type": "sensitive"},
    {"email": "jessica@example.com","username": "jessica_t","first_name": "Jessica","last_name": "Taylor",    "skin_type": "combination"},
]

INGREDIENTS_DATA = [
  {'name':'Hyaluronic Acid','category':'Humectant','what_it_does':'Draws moisture from the environment into the skin, holding up to 1000x its weight in water. Works at multiple skin depths with 3 molecular weights.','best_for':['Dry','Normal','Combination','Sensitive'],'avoid_with':'','sort_order':1},
  {'name':'Niacinamide','category':'Active','what_it_does':'Visibly minimises pores, evens skin tone, strengthens the skin barrier, and regulates sebum production.','best_for':['Oily','Combination','Sensitive'],'avoid_with':'High-dose Vitamin C (may reduce efficacy — use at different times)','sort_order':2},
  {'name':'Retinol','category':'Active','what_it_does':'Accelerates cell turnover, stimulates collagen production, and fades hyperpigmentation. Start 1–2x per week.','best_for':['Normal','Oily','Combination'],'avoid_with':'AHAs, BHAs, Vitamin C (use on alternate nights)','sort_order':3},
  {'name':'Bakuchiol','category':'Botanical','what_it_does':'Plant-based retinol alternative from babchi seeds. Delivers cell renewal and anti-ageing benefits without irritation.','best_for':['Sensitive','Dry','Normal'],'avoid_with':'','sort_order':4},
  {'name':'Vitamin C (Ascorbic Acid)','category':'Antioxidant','what_it_does':'Brightens dull skin, fades dark spots, neutralises free radical damage, and boosts collagen synthesis.','best_for':['Normal','Combination','Dry'],'avoid_with':'Niacinamide at high concentrations, Benzoyl Peroxide','sort_order':5},
  {'name':'AHA (Glycolic Acid)','category':'Exfoliant','what_it_does':'Water-soluble acid that exfoliates the skin surface, improves texture, and fades post-acne marks.','best_for':['Normal','Combination','Oily'],'avoid_with':'Retinol, BHA, Vitamin C on the same night','sort_order':6},
  {'name':'BHA (Salicylic Acid)','category':'Exfoliant','what_it_does':'Oil-soluble acid that penetrates pores to dissolve sebum, reduce blackheads, and calm inflammatory acne.','best_for':['Oily','Combination'],'avoid_with':'AHA, Retinol on the same night','sort_order':7},
  {'name':'Ceramides','category':'Barrier','what_it_does':'Lipid molecules that form the skin barrier. Replenish moisture, reduce sensitivity, and protect against environmental stressors.','best_for':['Dry','Sensitive','Normal','Combination'],'avoid_with':'','sort_order':8},
  {'name':'Peptides','category':'Active','what_it_does':'Short chains of amino acids that signal the skin to produce collagen and elastin, reducing fine lines and firming the complexion.','best_for':['Normal','Dry','Combination'],'avoid_with':'Avoid using with AHAs at the same time (AHAs may break down peptide chains)','sort_order':9},
  {'name':'Squalane','category':'Emollient','what_it_does':'A lightweight plant-derived oil that mimics natural skin oils. Seals in moisture, softens texture, and never feels greasy.','best_for':['All'],'avoid_with':'','sort_order':10},
  {'name':'Rosehip Seed Oil','category':'Botanical','what_it_does':'Rich in Vitamin A and fatty acids. Fades scars and hyperpigmentation while deeply nourishing dry and mature skin.','best_for':['Dry','Sensitive','Normal'],'avoid_with':'','sort_order':11},
  {'name':'Tranexamic Acid','category':'Active','what_it_does':'Disrupts melanin production pathways to fade melasma, PIH, and stubborn dark spots without irritation.','best_for':['All','Sensitive'],'avoid_with':'','sort_order':12},
  {'name':'Azelaic Acid','category':'Active','what_it_does':'Multi-tasking acid that reduces redness, kills acne bacteria, fades PIH, and evens skin tone. Safe during pregnancy.','best_for':['Sensitive','Oily','Combination'],'avoid_with':'','sort_order':13},
  {'name':'SPF (Zinc Oxide)','category':'Barrier','what_it_does':'Mineral UV filter that sits on the skin and physically reflects UVA and UVB rays. Less irritating than chemical filters.','best_for':['All','Sensitive'],'avoid_with':'','sort_order':14},
  {'name':'Centella Asiatica','category':'Botanical','what_it_does':'Calming botanical extract that reduces redness and inflammation, promotes wound healing, and strengthens the skin barrier.','best_for':['Sensitive','Combination','Oily'],'avoid_with':'','sort_order':15},
  {'name':'Sodium Hyaluronate','category':'Humectant','what_it_does':'The salt form of Hyaluronic Acid. Smaller molecule size allows deeper skin penetration for superior hydration.','best_for':['Dry','Sensitive','All'],'avoid_with':'','sort_order':16},
  {'name':'Lactic Acid','category':'Exfoliant','what_it_does':'Gentler AHA derived from milk. Exfoliates, brightens, and has extra humectant properties that make it ideal for dry and sensitive skin.','best_for':['Dry','Sensitive','Normal'],'avoid_with':'Retinol on the same night','sort_order':17},
  {'name':'Kojic Acid','category':'Antioxidant','what_it_does':'Inhibits tyrosinase enzyme to prevent melanin formation, reducing dark spots and uneven tone.','best_for':['Normal','Combination','Oily'],'avoid_with':'','sort_order':18},
  {'name':'Ferulic Acid','category':'Antioxidant','what_it_does':'Potent antioxidant that doubles the effectiveness of Vitamins C and E. Protects collagen and neutralises UV-induced free radicals.','best_for':['All'],'avoid_with':'','sort_order':19},
  {'name':'Resveratrol','category':'Antioxidant','what_it_does':'Polyphenol antioxidant found in red grapes. Protects against oxidative stress and has anti-inflammatory and anti-ageing properties.','best_for':['Normal','Dry','Combination'],'avoid_with':'','sort_order':20},
]

# product name → list of (user_email, rating, title, body)
REVIEWS = {
    "Luminous Vitamin C Serum": [
        ("sarah@example.com",   5, "Genuinely life-changing",
         "Four weeks in and my dark spots have faded visibly. My skin has never looked this radiant. The texture is beautiful — absorbs in seconds and layers perfectly under my SPF."),
        ("jessica@example.com", 4, "Great brightening, slightly sticky at first",
         "Takes a couple of minutes to fully absorb in humid weather, but once it settles the glow is undeniable. Using it every morning now."),
    ],
    "Barrier Repair Rich Cream": [
        ("elena@example.com",   5, "Finally a brand that gets sensitive skin",
         "No redness, no tingling, no breakouts — just calm, soft skin. I've been through dozens of moisturisers over the years. This is the one I'll repurchase for life."),
        ("sarah@example.com",   5, "Transformed my winter skin",
         "My skin would crack every winter. Not anymore. I apply a thick layer before bed and wake up to baby-soft skin every single morning."),
    ],
    "Balancing Oil-Free Gel Moisturiser": [
        ("jessica@example.com", 5, "Oily skin's best friend",
         "I've simplified my routine to just three products and this is the hero. Pores look smaller, oil stays under control until the evening. Zero breakouts since I started."),
    ],
    "Invisible Shield SPF 50+ PA++++": [
        ("sarah@example.com",   5, "The only SPF I can wear daily",
         "I used to skip sunscreen because everything felt heavy or left a white cast. This is truly invisible and my skin feels great all day. Repurchase forever."),
        ("elena@example.com",   4, "Excellent protection, love the finish",
         "Absolutely no white cast and it even blurs pores a little. Sensitive skin-friendly. Taking one star off only because I wish it came in a larger size."),
    ],
}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

SKINCARE_IMAGE_URLS = {
    # Categories
    "serum-bottle":    "https://images.pexels.com/photos/3735153/pexels-photo-3735153.jpeg?auto=compress&w=800",
    "face-cream":      "https://images.pexels.com/photos/4464811/pexels-photo-4464811.jpeg?auto=compress&w=800",
    "cleanser":        "https://images.pexels.com/photos/3762879/pexels-photo-3762879.jpeg?auto=compress&w=800",
    "toner-bottle":    "https://images.pexels.com/photos/4046305/pexels-photo-4046305.jpeg?auto=compress&w=800",
    "eye-cream":       "https://images.pexels.com/photos/3823489/pexels-photo-3823489.jpeg?auto=compress&w=800",
    "sunscreen":       "https://images.pexels.com/photos/5938277/pexels-photo-5938277.jpeg?auto=compress&w=800",
    # Product primaries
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
    # Secondary / lifestyle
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

def _local_image(seed: str, subdir: str) -> tuple[str | None, str | None]:
    """Copy a local media file to a tempfile and return (tmp_path, filename)."""
    backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
    src = os.path.join(backend_dir, "media", subdir, f"{seed}.jpg")
    if not os.path.exists(src):
        folder = os.path.join(backend_dir, "media", subdir)
        jpgs = [f for f in os.listdir(folder) if f.endswith(".jpg")]
        if not jpgs:
            return None, None
        src = os.path.join(folder, jpgs[0])
        seed = jpgs[0].replace(".jpg", "")
    suffix = ".jpg"
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    tmp.close()
    shutil.copy2(src, tmp.name)
    return tmp.name, f"{seed}{suffix}"

def _fetch_image(seed: str, subdir: str) -> tuple[str | None, str | None]:
    """Download skincare image from Pexels, fallback to local file."""
    url = SKINCARE_IMAGE_URLS.get(seed)
    if url:
        try:
            suffix = ".jpg"
            tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
            urllib.request.urlretrieve(url, tmp.name)
            tmp.close()
            return tmp.name, f"{seed}{suffix}"
        except Exception:
            pass
    return _local_image(seed, subdir)


# ---------------------------------------------------------------------------
# Command
# ---------------------------------------------------------------------------

class Command(BaseCommand):
    help = "Seed the database with categories, products, coupons and demo users."

    def add_arguments(self, parser):
        parser.add_argument(
            "--flush",
            action="store_true",
            help="Delete all existing products, categories, coupons and demo users before seeding.",
        )

    def handle(self, *args, **options):
        if options["flush"]:
            self.stdout.write("Flushing existing data…")
            Review.objects.all().delete()
            ProductImage.objects.all().delete()
            Product.objects.all().delete()
            Category.objects.all().delete()
            Ingredient.objects.all().delete()
            Coupon.objects.all().delete()
            User.objects.filter(is_superuser=False).exclude(
                username="admin"
            ).delete()
            self.stdout.write(self.style.WARNING("  Data cleared."))

        # ── Superuser ────────────────────────────────────────────────────────
        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser(
                username="admin",
                email="admin@naturalsbyearth.com",
                password="Admin1234!",
                first_name="Admin",
                last_name="Lumiere",
            )
            self.stdout.write(self.style.SUCCESS("  Superuser created — admin@naturalsbyearth.com / Admin1234!"))
        else:
            self.stdout.write("  Superuser already exists — skipped.")

        # ── Categories ───────────────────────────────────────────────────────
        self.stdout.write("\nSeeding categories…")
        cat_map: dict[str, Category] = {}
        for data in CATEGORIES:
            cat, created = Category.objects.get_or_create(
                name=data["name"],
                defaults={"description": data["description"]},
            )
            if created:
                # Attach local image
                try:
                    path, fname = _fetch_image(data["image_seed"], "categories")
                    if path is None:
                        self.stdout.write(self.style.WARNING(f"  [OK] {cat.name} (image skipped: no local file)"))
                    else:
                        with open(path, "rb") as f:
                            cat.image.save(fname, File(f), save=True)
                        os.unlink(path)
                        self.stdout.write(f"  [OK] {cat.name}")
                except Exception as exc:
                    self.stdout.write(self.style.WARNING(f"  [OK] {cat.name} (image skipped: {exc})"))
            else:
                self.stdout.write(f"  [-] {cat.name} (already exists)")
            cat_map[cat.name] = cat

        # ── Products ─────────────────────────────────────────────────────────
        self.stdout.write("\nSeeding products…")
        prod_map: dict[str, Product] = {}
        for data in PRODUCTS:
            category = cat_map.get(data["category"])
            product, created = Product.objects.get_or_create(
                name=data["name"],
                defaults={
                    "category":         category,
                    "description":      data["description"],
                    "long_description": data["long_description"],
                    "ingredients":      data["ingredients"],
                    "how_to_use":       data["how_to_use"],
                    "skin_type":        data["skin_type"],
                    "price":            Decimal(data["price"]),
                    "compare_price":    Decimal(data["compare_price"]) if data["compare_price"] else None,
                    "stock":            data["stock"],
                    "is_featured":      data["is_featured"],
                    "is_available":     True,
                },
            )
            prod_map[product.name] = product

            if not created:
                self.stdout.write(f"  [-] {product.name} (already exists)")
                continue

            # Attach images
            for idx, img_data in enumerate(data.get("images", [])):
                try:
                    path, fname = _fetch_image(img_data["seed"], "products")
                    if path is None:
                        self.stdout.write(self.style.WARNING(f"    image '{img_data['seed']}' skipped: no local file"))
                    else:
                        pi = ProductImage(
                            product=product,
                            alt_text=img_data.get("alt", ""),
                            is_primary=img_data.get("primary", False),
                            sort_order=idx,
                        )
                        with open(path, "rb") as f:
                            pi.image.save(fname, File(f), save=True)
                        os.unlink(path)
                except Exception as exc:
                    self.stdout.write(self.style.WARNING(f"    image '{img_data['seed']}' skipped: {exc}"))

            self.stdout.write(f"  [OK] {product.name}")

        # ── Coupons ──────────────────────────────────────────────────────────
        self.stdout.write("\nSeeding coupons…")
        for data in COUPONS:
            _, created = Coupon.objects.get_or_create(
                code=data["code"],
                defaults={
                    "discount_type":  data["discount_type"],
                    "discount_value": Decimal(data["discount_value"]),
                    "min_order":      Decimal(data["min_order"]),
                    "max_uses":       data["max_uses"],
                    "is_active":      data["is_active"],
                    "expires_at":     data["expires_at"],
                },
            )
            status = "[OK]" if created else "[-]"
            note = "" if created else " (already exists)"
            self.stdout.write(f"  {status} {data['code']}{note}")

        # ── Demo users ───────────────────────────────────────────────────────
        self.stdout.write("\nSeeding demo users…")
        user_map: dict[str, User] = {}
        for ud in DEMO_USERS:
            user, created = User.objects.get_or_create(
                email=ud["email"],
                defaults={
                    "username":   ud["username"],
                    "first_name": ud["first_name"],
                    "last_name":  ud["last_name"],
                    "skin_type":  ud["skin_type"],
                },
            )
            if created:
                user.set_password("Demo1234!")
                user.save()
                self.stdout.write(f"  [OK] {user.email}")
            else:
                self.stdout.write(f"  [-] {user.email} (already exists)")
            user_map[user.email] = user

        # ── Reviews ──────────────────────────────────────────────────────────
        self.stdout.write("\nSeeding reviews…")
        for product_name, review_list in REVIEWS.items():
            product = prod_map.get(product_name)
            if not product:
                continue
            for email, rating, title, body in review_list:
                user = user_map.get(email)
                if not user:
                    continue
                _, created = Review.objects.get_or_create(
                    product=product,
                    user=user,
                    defaults={"rating": rating, "title": title, "body": body},
                )
                status = "[OK]" if created else "[-]"
                self.stdout.write(f"  {status} {email} -> {product_name} ({rating}*)")

        # ── Ingredients ──────────────────────────────────────────────────────
        self.stdout.write("\nSeeding ingredients…")
        for ing_data in INGREDIENTS_DATA:
            _, created = Ingredient.objects.get_or_create(
                name=ing_data['name'],
                defaults={
                    'category':     ing_data['category'],
                    'what_it_does': ing_data['what_it_does'],
                    'best_for':     ing_data['best_for'],
                    'avoid_with':   ing_data['avoid_with'],
                    'sort_order':   ing_data['sort_order'],
                    'is_published': True,
                }
            )
            status = "[OK]" if created else "[-]"
            note = "" if created else " (already exists)"
            self.stdout.write(f"  {status} {ing_data['name']}{note}")

        self.stdout.write(self.style.SUCCESS("\n[DONE]  Seed complete!"))
        self.stdout.write(
            "\nAdmin login: admin@naturalsbyearth.com / Admin1234!\n"
            "Demo users:  sarah@example.com, elena@example.com, jessica@example.com / Demo1234!"
        )
