"""Configuration module for TakshAyu Healthcare web application."""

import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    """Base configuration supporting local MongoDB and live server deployment."""

    SECRET_KEY = os.environ.get("SECRET_KEY", "takshayu-dev-fallback-key")
    FLASK_ENV = os.environ.get("FLASK_ENV", "development")
    DEBUG = FLASK_ENV == "development"

    MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/takshayu_db")
    MONGO_DB_NAME = os.environ.get("MONGO_DB_NAME", "takshayu_db")

    ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "admin")
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "TakshAyu@2026")

    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    UPLOAD_PRODUCT_DIR = os.path.join(BASE_DIR, "static", "uploads", "products")
    UPLOAD_CATALOG_DIR = os.path.join(BASE_DIR, "static", "uploads", "catalog")
    UPLOAD_CERT_DIR = os.path.join(BASE_DIR, "static", "uploads", "certs")
    DEFAULT_CATALOG_PATH = os.path.join(BASE_DIR, "static", "catalog", "TakshAyu_Healthcare_Catalogue.pdf")
    MAX_CONTENT_LENGTH = 25 * 1024 * 1024  # 25 MB for PDF catalog & high-res product photos

    COMPANY_PROFILE = {
        "name": "TakshAyu Healthcare",
        "brand_first": "Taksh",
        "brand_second": "Ayu",
        "brand_sub": "HEALTHCARE",
        "founder": "Amarjeet Jaiswal",
        "hero_eyebrow": "NEXT-GEN CONTRACT MANUFACTURING · AHMEDABAD, INDIA",
        "tagline_prefix": "A Significant Path to",
        "tagline_highlight": "Build Your Own Nutrition Brand",
        "tagline": "A Significant Path to Build Your Own Nutrition Brand",
        "sub_tagline": (
            "Your one-stop-answer for contract manufacturing solutions from formulation "
            "design to manufacturing operations that meet all regulatory compliance requirements."
        ),
        "quote": "You can't help getting older but with the right nutrition you can grow old gracefully...",
        "experience_years": "5+",
        "hero_image": "/static/images/hero_biolab.jpg",
        "cleanroom_image": "/static/images/facility_cleanroom.jpg",
        "footer_copyright": "© 2026 TakshAyu Healthcare. All Rights Reserved.",
        "footer_compliance": "ISO 9001:2015 · WHO-GMP · HACCP · DGFT IEC · FSSAI Certified",
        "factory_address": "A/163, Sahitya Industrial Estate, Bakrol Bujrang Road, Ahmedabad - 382433, Gujarat",
        "office_address": "C-910, Swati Trinity, Applewoods, Shantipura Circle, Ahmedabad, Gujarat - 380058",
        "email": "takshayuhealthcare@gmail.com",
        "phone": "+91 84018 22019",
        "phone_raw": "918401822019",
        "linkedin_url": "https://www.linkedin.com/in/takshayu-healthcare-2a1b14375/",
        "facebook_url": "https://www.facebook.com/profile.php?id=61596713400716",
        "instagram_url": "https://www.instagram.com/takshayuhealthcare/",
        "pillars": [
            {
                "num": "01 / R&D",
                "title": "Innovation",
                "desc": "Active Research & Development introducing next-generation nutraceuticals and impactful supplements without deploying unnecessary price pressure.",
            },
            {
                "num": "02 / DATA",
                "title": "Transparency",
                "desc": "Full product awareness, medical data, Certificate of Analysis (CoA), and regulatory documentation before every production batch.",
            },
            {
                "num": "03 / SCALE",
                "title": "Accessibility",
                "desc": "Expanding sustainable, cost-effective healthcare access by partnering with clinics, D2C founders, and international distributors.",
            },
        ],
        "pipeline": [
            {
                "step": 1,
                "short_title": "R&D Formulation",
                "short_sub": "Custom or turnkey formula",
                "badge": "STAGE 01 · FORMULATION R&D",
                "title": "Formulation Design & Ingredient Sourcing",
                "desc": "Our food scientists and nutraceutical chemists benchmark active dosages, bioavailability enhancers, and FSSAI regulatory compliance to craft a competitive market-leading formula.",
                "deliverable": "Formula Spec Sheet + Costing",
            },
            {
                "step": 2,
                "short_title": "Pilot & Stability",
                "short_sub": "Taste, texture & trials",
                "badge": "STAGE 02 · PILOT & STABILITY",
                "title": "Prototype Sampling & Palatability Trials",
                "desc": "Lab-scale pilot batches validate flavor masking, tablet hardness, dissolution rate, and accelerated stability before committing to full commercial production.",
                "deliverable": "Physical R&D Samples (7–10 Days)",
            },
            {
                "step": 3,
                "short_title": "WHO-GMP Production",
                "short_sub": "Automated high-speed lines",
                "badge": "STAGE 03 · WHO-GMP PRODUCTION",
                "title": "High-Speed Automated Manufacturing",
                "desc": "Commercial runs execute on our 100,000 Tab/Hr compression, 60,000 Cap/Hr encapsulation, 20,000/Day syrup, and 3 Ton/Day powder lines under strict cleanroom HVAC control.",
                "deliverable": "Batch Manufacturing Record (BMR)",
            },
            {
                "step": 4,
                "short_title": "Private Labelling",
                "short_sub": "Custom jars, blisters & foils",
                "badge": "STAGE 04 · PRIVATE LABELLING",
                "title": "Custom Packaging & Regulatory Artwork",
                "desc": "Turnkey Alu-Alu blisters, HDPE bottles, moisture-lock effervescent tubes, and metallic tubs dressed in FSSAI-compliant custom labels ready for retail & e-commerce.",
                "deliverable": "Shelf-Ready Branded Units",
            },
            {
                "step": 5,
                "short_title": "QC Release & Dispatch",
                "short_sub": "CoA & pan-India / global shipping",
                "badge": "STAGE 05 · QC RELEASE & DISPATCH",
                "title": "In-House Lab Testing & Global Logistics",
                "desc": "Every finished lot clears microbial, heavy-metal, and potency verification with a signed Certificate of Analysis (CoA) prior to pan-India or export dispatch.",
                "deliverable": "Signed CoA + Final Dispatch",
            },
        ],
        "certifications": [
            {
                "code": "ISO 9001:2015",
                "cert_no": "QMS/26M05173",
                "label": "ISO 9001:2015 Certified",
                "title": "Quality Management System",
                "logo": "/static/images/certs/iso-9001.svg",
                "doc_url": "/static/certificates/TakshAyu_ISO_9001_2015.pdf",
                "desc": "Certified by MQA Certification Services ensuring consistent manufacturing quality and process precision.",
            },
            {
                "code": "WHO-GMP",
                "cert_no": "WGMP/26M05175",
                "label": "WHO-GMP Certified",
                "title": "Good Manufacturing Practice",
                "logo": "/static/images/certs/who-gmp.svg",
                "doc_url": "/static/certificates/TakshAyu_WHO_GMP.pdf",
                "desc": "Strict pharmaceutical-grade hygiene, contamination control, and batch traceability for tablets, capsules, softgels & liquids.",
            },
            {
                "code": "HACCP",
                "cert_no": "HACCP/26M05174",
                "label": "HACCP Certified",
                "title": "Hazard Analysis Critical Control",
                "logo": "/static/images/certs/haccp.svg",
                "doc_url": "/static/certificates/TakshAyu_HACCP.pdf",
                "desc": "Systematic preventive approach to biological, chemical, and physical safety across food & nutraceutical lines.",
            },
            {
                "code": "DGFT IEC",
                "cert_no": "IEC: AAYFT1037A",
                "label": "DGFT IEC Registered",
                "title": "Importer-Exporter Code (DGFT)",
                "logo": "/static/images/certs/dgft-iec.svg",
                "doc_url": "/static/certificates/TakshAyu_DGFT_IEC.pdf",
                "desc": "Government of India Directorate General of Foreign Trade Importer-Exporter Code authorizing global export operations.",
            },
            {
                "code": "FSSAI",
                "cert_no": "Lic. 10726994000398",
                "label": "FSSAI Central License",
                "title": "FSSAI Approved Central License",
                "logo": "/static/images/certs/fssai.svg",
                "doc_url": "/static/certificates/TakshAyu_FSSAI_Central_License.pdf",
                "desc": "Central FSSAI licensed nutraceutical manufacturer, relabeller, and exporter approved under FSS Act, 2006.",
            },
        ],
        "capacity": [
            {"id": "tablet", "label": "Tablet Line", "rate": 100000, "unit": "TAB / HR", "period": "hour", "icon": "tablet"},
            {"id": "capsule", "label": "Capsule Line", "rate": 60000, "unit": "CAP / HR", "period": "hour", "icon": "capsule"},
            {"id": "syrup", "label": "Syrup & Liquid", "rate": 20000, "unit": "BOTTLES / DAY", "period": "day", "icon": "syrup"},
            {"id": "powder", "label": "Powder Blending", "rate": 3, "unit": "TON / DAY", "period": "day", "icon": "powder"},
        ],
        "hot_products": [
            {
                "name": "Ch-OSA Collagen Booster Tablets with Biotin, Vitamin K2 & Probiotics",
                "dosage": "Tablets",
                "pack": "30 Tablets · Amber Jar",
                "image": "/static/images/hot_products/hot_collagen_booster.jpg",
            },
            {
                "name": "Citrus Lemon, Punarnava, Gokshura, Jav & Kulath Syrup",
                "dosage": "Syrups & Liquids",
                "pack": "200ml Glass / PET Bottle",
                "image": "/static/images/hot_products/hot_citrus_lemon_syrup.jpg",
            },
            {
                "name": "Calcium, Magnesium & Zinc Effervescent Tablets",
                "dosage": "Effervescent Tablets",
                "pack": "20 Tabs · Moisture-Lock Tube",
                "image": "/static/images/hot_products/hot_calcium_mg_zn_tubes.jpg",
            },
            {
                "name": "Kids Chocolate Protein Powder & DHA Multivitamin",
                "dosage": "Powders",
                "pack": "200gm Nutrition Jar",
                "image": "/static/images/hot_products/hot_kids_protein_powder.jpg",
            },
            {
                "name": "Cyanocobalamin (Vitamin B12), Ferrous Fumarate, Folic Acid & Zinc Sulphate Capsules",
                "dosage": "Hard Gelatin Capsules",
                "pack": "10×10 Alu-Alu / Blister Box",
                "image": "/static/images/hot_products/hot_b12_ferrous_capsules.jpg",
            },
            {
                "name": "L-Glutathione, GLA, ALA, Grape Seed Extract, Resveratrol, Biotin & Co-Enzyme Q10 Tablets",
                "dosage": "Tablets",
                "pack": "1×10 Alu-Alu Blister Carton",
                "image": "/static/images/hot_products/hot_glutathione_coq10_tabs.jpg",
            },
            {
                "name": "Sodium Bicarbonate, Sodium Citrate, Citric Acid & Tartaric Acid Sachets",
                "dosage": "Sachets",
                "pack": "4gm · 10 Pack Box",
                "image": "/static/images/hot_products/hot_sodium_bicarb_sachets.jpg",
            },
            {
                "name": "L-Carnitine, Co-Enzyme Q10, Lycopene & Zinc Tablets",
                "dosage": "Tablets",
                "pack": "3×10 Alu-Alu Carton Box",
                "image": "/static/images/hot_products/hot_lcarnitine_coq10_tabs.jpg",
            },
        ],
    }
