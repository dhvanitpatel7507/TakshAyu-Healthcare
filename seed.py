"""Seed script to populate MongoDB with TakshAyu Healthcare Product Categories (Manufacturing Series) and admin user."""

from datetime import datetime, timezone
from werkzeug.security import generate_password_hash
from config import Config
from db import get_db


CATEGORY_IMAGES = {
    "softgel": "/static/images/categories/softgels.jpg",
    "tablet": "/static/images/categories/tablets.jpg",
    "capsule": "/static/images/categories/capsules.jpg",
    "gummies": "/static/images/categories/gummies.jpg",
    "syrup": "/static/images/categories/syrup.jpg",
    "powder": "/static/images/categories/powder.jpg",
    "effervescent": "/static/images/categories/effervescent.jpg",
    "sachet": "/static/images/categories/sachet.jpg",
    "liquid-fill": "/static/images/categories/liquid-fill.jpg",
    "spray": "/static/images/categories/spray.jpg",
    "external": "/static/images/categories/external.jpg",
    "gym-supplement": "/static/images/categories/gym-supplement.jpg",
}

PRODUCT_CATEGORIES = [
    {
        "slug": "softgel",
        "name": "Softgel Capsules",
        "series_title": "Custom Softgel Capsule Formulation (Rotary Die Series)",
        "description": (
            "Precision rotary-die soft gelatin capsules engineered for oil-based, suspension, "
            "and paste fills. Available in oval, oblong, and round profiles for Omega-3, Vitamin D3, "
            "CoQ10, and lipid-soluble herbal actives."
        ),
        "packaging": "Alu-PVC / Alu-Alu Blister Packs (10s / 15s) or HDPE / Amber Bottles",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 22,
        "capacity_text": "High-Precision Rotary Encapsulation",
        "formats": "Oval, Oblong, Round & Vegetarian Softgel Shells",
        "applications": "Omega-3 Fish Oil, Vitamin D3 60,000 IU, CoQ10, Multivitamin + Ginseng, Evening Primrose",
        "image_url": CATEGORY_IMAGES["softgel"],
        "order": 1,
    },
    {
        "slug": "tablet",
        "name": "Tablets",
        "series_title": "Film-Coated & Uncoated Tablet Manufacturing Series",
        "description": (
            "High-speed rotary compression tablet line supporting plain, film-coated, enteric-coated, "
            "bilayer, and chewable tablet formats with strict weight uniformity and dissolution control."
        ),
        "packaging": "Alu-Alu, Alu-PVC Blisters, Strip Packs, or Tamper-Evident HDPE Jars",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 18,
        "capacity_text": "100,000 Tablets / Hr",
        "formats": "Film-Coated, Chewable, Bilayer, Sustained-Release & Uncoated",
        "applications": "Calcium + D3, Multivitamins, Methylcobalamin B12, Vitamin C Chewable, Joint & Diabetic Care",
        "image_url": CATEGORY_IMAGES["tablet"],
        "order": 2,
    },
    {
        "slug": "capsule",
        "name": "Hard Gelatin Capsules",
        "series_title": "Two-Piece Hard Gelatin & HPMC Capsule Series",
        "description": (
            "Precision automated capsule filling across sizes 00, 0, 1, and 2 in hard gelatin or "
            "vegetarian HPMC shells, with optional custom color-matching, printing, and band-sealing."
        ),
        "packaging": "Blister Strips (10×10 Cartons) or HDPE / Amber Glass Bottles",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 16,
        "capacity_text": "60,000 Capsules / Hr",
        "formats": "Size 00, 0, 1 & 2 · Hard Gelatin & Vegetarian HPMC Shells",
        "applications": "B-Complex, Iron + Folic Acid, Multivitamin + Antioxidants, Probiotics, Herbal Extracts",
        "image_url": CATEGORY_IMAGES["capsule"],
        "order": 3,
    },
    {
        "slug": "gummies",
        "name": "Gummies",
        "series_title": "Pectin & Sugar-Free Nutraceutical Gummy Series",
        "description": (
            "Clean-label fruit pectin and gelatin vitamin gummies formulated with natural flavors and colors "
            "for pediatric immunity, adult sleep support, hair/skin biotin, and daily multivitamins."
        ),
        "packaging": "HDPE / PET Child-Resistant Jars (30s / 60s) or Resealable Pouches",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 21,
        "capacity_text": "Automated Starchless Pectin Line",
        "formats": "Bear, Dome, Star & Custom Mold Shapes (Vegan Pectin / Sugar-Free)",
        "applications": "Melatonin + L-Theanine Sleep, Kids Multivitamin, Biotin Hair & Nails, Apple Cider Vinegar",
        "image_url": CATEGORY_IMAGES["gummies"],
        "order": 4,
    },
    {
        "slug": "syrup",
        "name": "Syrups & Liquids",
        "series_title": "Pediatric & Adult Oral Syrup & Liquid Tonic Series",
        "description": (
            "Palatable, taste-masked liquid nutraceutical syrups, drops, and tonics manufactured in "
            "SS-316 closed-loop liquid vessels with precision volumetric filling and capping."
        ),
        "packaging": "100 ml / 200 ml Amber PET & Glass Bottles with Measuring Cup & Outer Carton",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 15,
        "capacity_text": "20,000 Bottles / Day",
        "formats": "Oral Syrups, Pediatric Drops, Suspensions & Sugar-Free Tonics",
        "applications": "Multivitamin B-Complex, L-Lysine, Amino Acid Tonics, Vitamin C, Iron + Folic Acid",
        "image_url": CATEGORY_IMAGES["syrup"],
        "order": 5,
    },
    {
        "slug": "powder",
        "name": "Powders",
        "series_title": "Clinical, Pediatric & Protein Powder Blending Series",
        "description": (
            "Homogeneous ribbon and octagonal powder blending for instant-dissolve nutrition mixes, "
            "kids growth proteins, women's immunity formulas, and dietary meal replacements."
        ),
        "packaging": "200g / 400g / 1 Kg Tin Cans, HDPE Jars, or Laminated Stand-Up Pouches",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 14,
        "capacity_text": "3 Ton / Day",
        "formats": "Instant-Dissolve Beverage Mixes, Milk-Based & Plant-Based Powders",
        "applications": "Kids Protein DHA, Women Immunity Powder, Multivitamin Drink Mix, Diabetic Nutrition",
        "image_url": CATEGORY_IMAGES["powder"],
        "order": 6,
    },
    {
        "slug": "effervescent",
        "name": "Effervescent Tablets",
        "series_title": "Fast-Dissolve Effervescent Tube Manufacturing Series",
        "description": (
            "Humidity-controlled (<20% RH) effervescent tablet compression for rapid-fizz hydration, "
            "immunity boosters, electrolytes, and skin-radiance beauty tablets."
        ),
        "packaging": "20-Tablet Moisture-Lock Desiccant Tubes with Custom Shrink Sleeve",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 20,
        "capacity_text": "Humidity-Controlled Compression Suite",
        "formats": "25 mm / 22 mm Effervescent Tablets (Zero-Sugar & Natural Flavors)",
        "applications": "Vitamin C + Zinc, Hydration Electrolytes, Glutathione + Collagen, L-Arginine, Melatonin",
        "image_url": CATEGORY_IMAGES["effervescent"],
        "order": 7,
    },
    {
        "slug": "sachet",
        "name": "Sachets & Stick Packs",
        "series_title": "Multi-Lane Single-Serve Sachet & Stick Pack Series",
        "description": (
            "Precision auger and volumetric single-serve packaging for travel-ready oral powders, "
            "electrolyte ORS packs, collagen sticks, and pre-workout doses."
        ),
        "packaging": "3g–15g Triple-Layer Foil Sachets in 10s / 20s / 30s Display Cartons",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 15,
        "capacity_text": "High-Speed Multi-Lane Form-Fill-Seal",
        "formats": "Center-Seal Sachets, 4-Side Seal Pouches & Tear-Notch Stick Packs",
        "applications": "Pre-Workout Matrix, Marine/Vegan Collagen, Vitamin D3 Granules, Probiotic Sachets",
        "image_url": CATEGORY_IMAGES["sachet"],
        "order": 8,
    },
    {
        "slug": "liquid-fill",
        "name": "Liquid-Filled Capsules",
        "series_title": "Banded Liquid-Filled Hard Capsule (LFHC) Series",
        "description": (
            "Next-generation liquid-filled two-piece hard capsules with tamper-evident gelatin/HPMC "
            "band sealing for superior absorption and leakage-free shelf stability."
        ),
        "packaging": "10×10 Alu-Alu / PVDC Blisters or Nitrogen-Flushed Bottles",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 22,
        "capacity_text": "Precision Liquid Dosing & Banding Line",
        "formats": "Clear or Colored Banded HPMC / Gelatin Liquid-Fill Capsules",
        "applications": "CoQ10 + Omega-3, Curcumin Liquid Matrix, Astaxanthin, Oil-Soluble Herbal Actives",
        "image_url": CATEGORY_IMAGES["liquid-fill"],
        "order": 9,
    },
    {
        "slug": "spray",
        "name": "Oral & Sublingual Sprays",
        "series_title": "Metered Buccal & Sublingual Nutrient Mist Series",
        "description": (
            "Direct mucosal-absorption liquid mists formulated for rapid vitamin uptake, "
            "ideal for pediatric, geriatric, and pill-averse consumer segments."
        ),
        "packaging": "15 ml / 30 ml Amber Glass or HDPE Metered Spray Vials with Carton",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 18,
        "capacity_text": "Automated Micro-Mist Filling Line",
        "formats": "0.1 ml – 0.2 ml Precision Metered Oral Spray Actuators",
        "applications": "Methylcobalamin B12, Vitamin D3 Drops/Spray, Melatonin Sleep Mist, Iron Spray",
        "image_url": CATEGORY_IMAGES["spray"],
        "order": 10,
    },
    {
        "slug": "external",
        "name": "External & Topical",
        "series_title": "Nutra-Cosmeceutical Gel, Serum & Topical Series",
        "description": (
            "Custom-formulated personal-care and topical wellness preparations combining botanical "
            "extracts, pain-relief actives, and dermatological-grade bases."
        ),
        "packaging": "Laminated Squeeze Tubes, Airless Pump Dispensers, or Dropper Bottles",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 18,
        "capacity_text": "Vacuum Homogenizer Emulsion Line",
        "formats": "Hydrogels, Creams, Serums, Roll-Ons & Herbal Balms",
        "applications": "Joint Pain Relief Gel, Hair Growth Serum, Vitamin C Facial Serum, Muscle Recovery Balm",
        "image_url": CATEGORY_IMAGES["external"],
        "order": 11,
    },
    {
        "slug": "gym-supplement",
        "name": "GYM Supplements",
        "series_title": "Sports Nutrition & Athletic Performance Series",
        "description": (
            "Dope-free, FSSAI-compliant athletic nutrition engineered for muscle synthesis, endurance, "
            "electrolyte recovery, and weight management under private-label branding."
        ),
        "packaging": "500g / 1 Kg / 2 Kg Metallic Tubs with Induction-Sealed Lids & Scoop",
        "moq": "Flexible (Negotiable via WhatsApp / Contact)",
        "lead_days": 14,
        "capacity_text": "Dedicated Sports Nutrition Blending Suite",
        "formats": "Whey Isolate/Concentrate, Creatine, BCAA/EAA, Pre-Workout & Mass Gainers",
        "applications": "Whey Protein Isolate 90%, Micronized Creatine, Citrulline Pre-Workout, Vegan Protein",
        "image_url": CATEGORY_IMAGES["gym-supplement"],
        "order": 12,
    },
]

THERAPEUTIC_RANGES = [
    {
        "slug": "nutraceuticals",
        "name": "Nutraceuticals Range",
        "subtitle": "Daily Wellness, Preventive Care & Clinical Formulations",
        "items": [
            "B-Complex / Multivitamin / Multimineral", "Calcium Supplement", "Amino Acids",
            "Enzymes", "Joint Care", "Diabetic Care", "Immune Support",
            "Anti-Stress / Anti-Anxiety / Sleep Support", "Herbal Ingredients", "Respiratory Care",
            "Vitamin D Supplement", "Muscle Cramp", "Superfood & Greens", "Fertility",
            "Co-Enzyme", "L-Arginine", "L-Glutamine", "Anti-Ageing", "Nootropics",
            "Eye Care", "Aphrodisiac", "Diuretic", "Fracture Care / Bone Care",
            "Protein Snacks", "Epilepsy", "Menopause", "Fiber", "Appetizers",
            "Neuropathy", "Digestive Care",
        ],
    },
    {
        "slug": "sports-supplement",
        "name": "Sports Supplement Range",
        "subtitle": "High-Performance Athletic Recovery, Endurance & Strength",
        "items": [
            "Whey Protein Concentrate", "Whey Protein Isolate", "Creatine Monohydrate",
            "BCAA", "EAA", "Amino Acids", "Weight Gainers", "Recovery Support",
            "Fat Burners", "Vegan Protein", "Pre-Workout", "Post-Workout",
            "Testofuels", "Whey Protein Blend", "Micronutrients", "L-Arginine",
            "L-Glutamine", "Detox", "Meal Replacement Shakes", "Isotonic Drinks",
            "Electrolytes", "Beta Alanine", "Caffeine", "Vegan Collagen",
            "Weight Loss", "Hydrolysed Whey", "Pea Protein", "Raw Protein",
            "Citrulline Malate",
        ],
    },
    {
        "slug": "effervescent",
        "name": "Effervescent Range",
        "subtitle": "Rapid-Absorption Hydration, Immunity & Beauty Tubes",
        "items": [
            "Vitamin C", "Zinc", "Melatonin", "L-Arginine", "EAA", "Amino Acids",
            "Calcium", "Recovery Support", "Hyaluronic Acid", "Hydration",
            "Pre-Workout", "Post-Workout", "Testofuels", "Vitamins", "Micronutrients",
            "Glutathione", "Herbal Extracts", "Detox", "Spirulina", "Isotonic Drinks",
            "Electrolytes", "Beta Alanine", "Caffeine", "Vegan Collagen",
            "L-Carnitine", "L-Tartrate", "Hair Care", "Digestive Support", "Skin Care",
        ],
    },
]


def seed_database():
    """Populate MongoDB with rich Product Categories, Therapeutic Ranges, and Admin user."""
    db = get_db()
    now = datetime.now(timezone.utc)

    for cat in PRODUCT_CATEGORIES:
        existing = db.dosage_forms.find_one({"slug": cat["slug"]})
        if not existing:
            db.dosage_forms.insert_one({**cat, "created_at": now})
        else:
            updates = {
                "name": cat["name"],
                "series_title": cat["series_title"],
                "description": cat["description"],
                "packaging": cat["packaging"],
                "moq": cat["moq"],
                "lead_days": cat["lead_days"],
                "capacity_text": cat["capacity_text"],
                "formats": cat["formats"],
                "applications": cat["applications"],
                "order": cat["order"],
            }
            # Always keep built-in product categories synced to their unique photos unless user uploaded a custom file
            if not existing.get("image_url") or not str(existing.get("image_url", "")).startswith("/static/uploads/"):
                updates["image_url"] = cat["image_url"]
            db.dosage_forms.update_one({"slug": cat["slug"]}, {"$set": updates})

    if db.categories.count_documents({}) == 0:
        db.categories.insert_many([{**item, "created_at": now} for item in THERAPEUTIC_RANGES])

    if db.site_settings.count_documents({"_id": "main"}) == 0:
        db.site_settings.insert_one({"_id": "main", **Config.COMPANY_PROFILE, "updated_at": now})

    if db.admins.count_documents({}) == 0:
        db.admins.insert_one({
            "username": Config.ADMIN_USERNAME,
            "password_hash": generate_password_hash(Config.ADMIN_PASSWORD),
            "role": "superadmin",
            "created_at": now,
        })

    if db.custom_quotes.count_documents({}) == 0:
        db.custom_quotes.insert_one({
            "reference_id": "TAH-2026-1001",
            "company_name": "Apex BioNutrition Pvt Ltd",
            "contact_name": "Dr. Aarav Mehta",
            "email": "aarav@apexbionutrition.example",
            "phone": "+91 98250 00001",
            "dosage_form": "Effervescent Tablets",
            "range_name": "Effervescent Range",
            "target_category": "Hydration",
            "active_ingredients": ["Vitamin C 500mg", "Electrolytes", "Zinc 10mg"],
            "batch_size": 50000,
            "batch_unit": "Tablets",
            "packaging_type": "20-Tab Moisture-Lock Tube",
            "private_label": True,
            "custom_notes": "Custom orange-lime flavor profile with matte black tube branding.",
            "estimated_prod_hours": 1.5,
            "estimated_lead_days": 20,
            "status": "R&D Feasibility",
            "created_at": now,
            "updated_at": now,
        })
