"""RESTful JSON API routes backed by MongoDB."""

import random
import re
from datetime import datetime, timezone
from flask import Blueprint, jsonify, request
from db import get_db, get_site_settings, serialize_doc

api_bp = Blueprint("api", __name__, url_prefix="/api")


def _build_assistant_reply(question):
    """Generate a warm, accurate, product-aware response from TakshAyu live catalog & company profile."""
    db = get_db()
    company = get_site_settings()
    q = question.lower().strip()

    categories = list(db.dosage_forms.find().sort("order", 1))
    ranges = list(db.categories.find())

    # 1. Greetings & polite conversation
    if re.fullmatch(r"(hi|hello|hey|namaste|good morning|good afternoon|good evening)[!. ]*", q):
        return {
            "reply": (
                "Hello! Welcome to <strong>TakshAyu Healthcare</strong>. I'm here to help you with product details, "
                "packaging, flexible order quantities, plant capacity, or private-label manufacturing.<br><br>"
                "What would you like to explore today?"
            ),
            "suggestions": ["Softgel & Tablet Details", "Order < 1,000 Units", "Packaging Options", "Order on WhatsApp"],
        }

    if any(w in q for w in ("thank", "thanks", "thx", "ok great", "awesome", "nice")):
        return {
            "reply": (
                "You're very welcome! Whenever you're ready, you can complete the 4-step form on the right or "
                "message us directly on WhatsApp (<strong>+91 84018 22019</strong>) for fast pricing."
            ),
            "suggestions": ["Order on WhatsApp", "Sample & Trial Policy", "Factory Address"],
        }

    # 2. Match any specific Product Category (Softgel, Tablet, Capsule, Gummies, Syrup, Powder, Effervescent, Sachet, Liquid-Fill, Spray, External, Gym)
    matched_cats = []
    keyword_map = {
        "softgel": "softgel",
        "tablet": "tablet",
        "tab": "tablet",
        "capsule": "capsule",
        "hpmc": "capsule",
        "gelatin": "capsule",
        "gumm": "gummies",
        "syrup": "syrup",
        "liquid": "syrup",
        "tonic": "syrup",
        "powder": "powder",
        "protein": "gym-supplement",
        "whey": "gym-supplement",
        "gym": "gym-supplement",
        "creatine": "gym-supplement",
        "bcaa": "gym-supplement",
        "effervescent": "effervescent",
        "fizz": "effervescent",
        "sachet": "sachet",
        "stick": "sachet",
        "liquid-fill": "liquid-fill",
        "liquid fill": "liquid-fill",
        "spray": "spray",
        "mist": "spray",
        "sublingual": "spray",
        "external": "external",
        "gel": "external",
        "serum": "external",
        "cream": "external",
    }
    matched_slugs = {slug for kw, slug in keyword_map.items() if kw in q}
    for cat in categories:
        if cat["slug"] in matched_slugs or cat["name"].lower() in q:
            matched_cats.append(cat)

    if matched_cats:
        blocks = []
        for c in matched_cats[:2]:
            blocks.append(
                f"<strong>{c['name']}</strong> — <em>{c['series_title']}</em><br>"
                f"• <strong>Formats:</strong> {c.get('formats', '-')}<br>"
                f"• <strong>Packaging:</strong> {c.get('packaging', '-')}<br>"
                f"• <strong>Popular Formulas:</strong> {c.get('applications', '-')}<br>"
                f"• <strong>Order Quantity:</strong> {c.get('moq', 'Flexible & Negotiable')} · Lead Time: ~{c.get('lead_days', 18)} days"
            )
        return {
            "reply": "<br><br>".join(blocks) + "<br><br>Would you like a custom formulation or small trial batch for this line?",
            "suggestions": ["Order < 1,000 Units", "Sample Policy", "Order on WhatsApp", "Certificates"],
        }

    # 3. Flexible / Low Quantity / MOQ / Small Orders / Pricing / Negotiation
    if any(w in q for w in ("moq", "minimum", "less", "small", "low", "1000", "500", "trial", "qty", "quantity", "price", "cost", "rate", "quote", "nagociate", "negotiate")):
        return {
            "reply": (
                "At TakshAyu Healthcare, <strong>order quantities are completely flexible &amp; negotiable</strong> — "
                "you do <strong>not</strong> need to buy a fixed 1,000+ tablets or high bulk minimums.<br><br>"
                "• Small trial orders and starter batches are welcome.<br>"
                "• Pricing depends on active ingredients, packaging, and batch size.<br>"
                "• You can negotiate quantity &amp; rates directly with us on WhatsApp (<strong>+91 84018 22019</strong>) or via the 4-step inquiry wizard."
            ),
            "suggestions": ["Order on WhatsApp", "Sample Policy", "Packaging Options", "Lead Time"],
        }

    # 4. Samples / R&D / Private Label / White Label
    if any(w in q for w in ("sample", "r&d", "custom", "white label", "private label", "third party", "third-party", "brand", "logo")):
        return {
            "reply": (
                "We provide end-to-end <strong>Private Label, White Label &amp; Third-Party Manufacturing</strong>:<br><br>"
                "• <strong>Custom R&amp;D &amp; Samples:</strong> Lab prototype samples are typically prepared in 7–10 days.<br>"
                "• <strong>Branding Support:</strong> Custom label packaging, bottle/blister selection, and FSSAI-compliant artwork.<br>"
                "• <strong>Full Documentation:</strong> Signed Certificate of Analysis (CoA) with every batch."
            ),
            "suggestions": ["Order < 1,000 Units", "Packaging Options", "Lead Time", "Order on WhatsApp"],
        }

    # 5. Packaging
    if any(w in q for w in ("pack", "blister", "bottle", "tube", "jar", "tin", "alu")):
        return {
            "reply": (
                "We offer pharmaceutical-grade custom packaging across all dosage lines:<br><br>"
                "• <strong>Alu-Alu &amp; Alu-PVC Blisters:</strong> 10×10 / 10×15 strips &amp; cartons<br>"
                "• <strong>Bottles &amp; Jars:</strong> HDPE, Amber PET &amp; Amber Glass (30s, 60s, 100ml, 200ml)<br>"
                "• <strong>Specialty Packs:</strong> 20-tab moisture-lock effervescent tubes, protein canisters, &amp; triple-layer foil sachets."
            ),
            "suggestions": ["Order < 1,000 Units", "Softgel & Tablet Details", "Order on WhatsApp"],
        }

    # 6. Lead Time / Delivery / Shipping / Export
    if any(w in q for w in ("lead", "time", "delivery", "days", "fast", "shipping", "dispatch", "export", "india")):
        return {
            "reply": (
                "Standard manufacturing turnaround is <strong>14 to 22 days</strong> depending on dosage format and label readiness.<br><br>"
                "We supply pan-India and support international export partnerships with full quality &amp; regulatory documentation."
            ),
            "suggestions": ["Plant Capacity", "Certificates", "Order on WhatsApp"],
        }

    # 7. Capacity / Plant Speed
    if any(w in q for w in ("capacity", "machine", "production", "speed", "output", "how many")):
        cap_lines = "<br>".join(
            f"• <strong>{c['label']}:</strong> {int(c['rate']):,} {c['unit']}"
            for c in company.get("capacity", [])
        )
        return {
            "reply": f"Our facility runs high-speed automated lines:<br><br>{cap_lines}",
            "suggestions": ["Certificates", "Order < 1,000 Units", "Factory Address"],
        }

    # 8. Certificates & Quality
    if any(w in q for w in ("cert", "iso", "gmp", "who-gmp", "whogmp", "fssai", "haccp", "iec", "dgft", "export", "quality", "license", "approved")):
        cert_lines = "<br>".join(
            f"• <strong>{c['code']}</strong> ({c['title']})"
            for c in company.get("certifications", [])
        )
        return {
            "reply": f"{company['name']} operates a fully compliant manufacturing facility certified under:<br><br>{cert_lines}",
            "suggestions": ["Plant Capacity", "Sample Policy", "Order on WhatsApp"],
        }

    # 9. Founder / Address / Contact / WhatsApp
    if any(w in q for w in ("founder", "owner", "amarjeet", "who", "address", "location", "where", "factory", "office", "ahmedabad", "phone", "whatsapp", "email", "contact")):
        return {
            "reply": (
                f"<strong>{company['name']}</strong> — Founded by <strong>{company['founder']}</strong><br><br>"
                f"• <strong>Factory:</strong> {company['factory_address']}<br>"
                f"• <strong>Office:</strong> {company['office_address']}<br>"
                f"• <strong>WhatsApp / Phone:</strong> {company['phone']}<br>"
                f"• <strong>Email:</strong> {company['email']}"
            ),
            "suggestions": ["Order on WhatsApp", "Plant Capacity", "Certificates"],
        }

    # 10. Search across 85+ Therapeutic Ingredient Verticals
    matched_ingredients = []
    for r in ranges:
        for item in r.get("items", []):
            if any(tok in item.lower() for tok in q.split() if len(tok) >= 3):
                matched_ingredients.append(f"{item} ({r['name']})")
    if matched_ingredients:
        top_matches = "<br>".join(f"• {m}" for m in matched_ingredients[:5])
        return {
            "reply": (
                f"Yes! We manufacture custom formulations in that area:<br><br>{top_matches}<br><br>"
                "These can be made in Tablets, Capsules, Softgels, Gummies, Syrups, Powders, or Effervescents."
            ),
            "suggestions": ["Order < 1,000 Units", "Packaging Options", "Order on WhatsApp"],
        }

    # Helpful fallback with full overview
    return {
        "reply": (
            "We manufacture <strong>12 specialized dosage lines</strong> (Tablets, Softgels, Hard Capsules, Gummies, Syrups, "
            "Powders, Effervescents, Sachets, Liquid-Fill, Oral Sprays, Topicals &amp; GYM Supplements) with "
            "<strong>flexible, negotiable quantities</strong>.<br><br>"
            "You can ask me about any product type, small trial orders, packaging, lead time, or click a quick topic below!"
        ),
        "suggestions": ["Softgel & Tablet Details", "Order < 1,000 Units", "Packaging Options", "Certificates"],
    }


@api_bp.route("/assistant", methods=["POST"])
def product_assistant():
    """Intelligent conversational Q&A endpoint for TakshAyu AI Product Assistant."""
    data = request.get_json(silent=True) or {}
    question = str(data.get("question", "")).strip()
    if not question:
        return jsonify({"error": "Please enter a question."}), 400
    return jsonify(_build_assistant_reply(question))


@api_bp.route("/health", methods=["GET"])
def health_check():
    """Verify Flask & MongoDB health for local monitoring and live load balancers."""
    db = get_db()
    try:
        db.command("ping")
        return jsonify({
            "status": "online",
            "categories_count": db.dosage_forms.count_documents({}),
            "quotes_count": db.custom_quotes.count_documents({}),
        })
    except Exception as exc:
        return jsonify({"status": "degraded", "error": str(exc)}), 500


@api_bp.route("/categories", methods=["GET"])
def list_product_categories():
    """Filterable Product Categories endpoint."""
    db = get_db()
    search = request.args.get("q", "").strip()
    query = {}
    if search:
        regex = {"$regex": re.escape(search), "$options": "i"}
        query["$or"] = [
            {"name": regex},
            {"series_title": regex},
            {"description": regex},
            {"packaging": regex},
            {"applications": regex},
        ]
    categories = [serialize_doc(doc) for doc in db.dosage_forms.find(query).sort("order", 1)]
    return jsonify({"count": len(categories), "categories": categories})


@api_bp.route("/capacity/simulate", methods=["POST"])
def simulate_capacity():
    """Calculate manufacturing runtime based on live editable plant capacity settings."""
    data = request.get_json(silent=True) or {}
    line_id = str(data.get("line_id", "tablet")).lower()
    try:
        quantity = float(data.get("quantity", 100000))
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid quantity"}), 400

    if quantity <= 0:
        return jsonify({"error": "Quantity must be greater than zero"}), 400

    company = get_site_settings()
    rates = {}
    for cap in company.get("capacity", []):
        cid = cap.get("id", "tablet")
        rate_val = float(cap.get("rate", 100000))
        period = str(cap.get("period", "hour")).lower()
        unit = cap.get("unit", "Units")
        if cid == "powder" and "ton" in unit.lower():
            per_hr = (rate_val * 1000.0) / 8.0
        elif period == "day":
            per_hr = rate_val / 8.0
        else:
            per_hr = rate_val
        rates[cid] = {
            "rate_per_hour": max(1.0, per_hr),
            "unit": unit,
            "label": f"{cap.get('label', cid)} ({int(rate_val):,} {unit})",
        }
    spec = rates.get(line_id) or next(iter(rates.values()))
    prod_hours = round(quantity / spec["rate_per_hour"], 2)
    shifts = round(prod_hours / 8.0, 2)

    return jsonify({
        "line": spec["label"],
        "quantity": quantity,
        "unit": spec["unit"],
        "production_hours": prod_hours,
        "shifts_8hr": shifts,
        "qa_qc_days": 3,
        "estimated_turnaround_days": max(14, int(shifts) + 12),
    })


@api_bp.route("/quotes", methods=["POST"])
def submit_quote():
    """Create a custom Private Label / Contract Manufacturing quote in MongoDB."""
    db = get_db()
    data = request.get_json(silent=True) or {}

    required = ["company_name", "contact_name", "email", "phone", "dosage_form", "batch_size"]
    missing = [field for field in required if not str(data.get(field, "")).strip()]
    if missing:
        return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

    email = str(data.get("email", "")).strip()
    phone = str(data.get("phone", "")).strip()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return jsonify({"error": "Please enter a valid Business Email address."}), 400
    if not re.fullmatch(r"\d{10}", phone):
        return jsonify({"error": "Phone number must be exactly 10 digits (numbers 0-9 only)."}), 400

    try:
        batch_size = int(data["batch_size"])
        if batch_size <= 0:
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({"error": "Batch size must be a positive integer"}), 400

    year = datetime.now(timezone.utc).year
    ref_id = f"TAH-{year}-{random.randint(2000, 9999)}"
    while db.custom_quotes.find_one({"reference_id": ref_id}):
        ref_id = f"TAH-{year}-{random.randint(2000, 9999)}"

    dosage_form = str(data.get("dosage_form", "Tablets")).strip()
    hourly_map = {
        "Tablets": 100000,
        "Hard Gelatin Capsules": 60000,
        "Syrups & Liquids": 2500,
        "Powders": 375,
        "Effervescent Tablets": 25000,
    }
    rate = hourly_map.get(dosage_form, 25000)
    est_hours = round(max(0.5, batch_size / rate), 2)

    actives_raw = data.get("active_ingredients", [])
    if isinstance(actives_raw, str):
        actives = [a.strip() for a in actives_raw.split(",") if a.strip()]
    elif isinstance(actives_raw, list):
        actives = [str(a).strip() for a in actives_raw if str(a).strip()]
    else:
        actives = []

    now = datetime.now(timezone.utc)
    doc = {
        "reference_id": ref_id,
        "company_name": str(data["company_name"]).strip(),
        "contact_name": str(data["contact_name"]).strip(),
        "email": str(data["email"]).strip(),
        "phone": str(data.get("phone", "")).strip(),
        "dosage_form": dosage_form,
        "range_name": str(data.get("range_name", "Nutraceuticals Range")).strip(),
        "target_category": str(data.get("target_category", "Custom Formulation")).strip(),
        "active_ingredients": actives,
        "batch_size": batch_size,
        "batch_unit": str(data.get("batch_unit", "Units")).strip(),
        "packaging_type": str(data.get("packaging_type", "HDPE Bottle / Blister")).strip(),
        "private_label": bool(data.get("private_label", True)),
        "custom_notes": str(data.get("custom_notes", "")).strip(),
        "estimated_prod_hours": est_hours,
        "estimated_lead_days": int(data.get("estimated_lead_days", 18)),
        "status": "Pending Review",
        "created_at": now,
        "updated_at": now,
    }

    db.custom_quotes.insert_one(doc)
    return jsonify({"message": "Quote specification submitted successfully", "quote": serialize_doc(doc)}), 201


@api_bp.route("/quotes/<reference_id>", methods=["GET"])
def track_quote(reference_id):
    """Look up a Private Label Quote by Reference ID."""
    db = get_db()
    quote = db.custom_quotes.find_one({"reference_id": reference_id.strip().upper()})
    if not quote:
        return jsonify({"error": "No formulation quote found with that Reference ID."}), 404
    return jsonify({"quote": serialize_doc(quote)})


@api_bp.route("/inquiries", methods=["POST"])
def submit_inquiry():
    """Save B2B contact & interactive product inquiry to database."""
    db = get_db()
    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    company = str(data.get("company", "")).strip()
    email = str(data.get("email", "")).strip()
    notes = str(data.get("message", "")).strip()
    services = data.get("services") or []
    selected_products = data.get("selected_products") or []
    batch_tier = str(data.get("batch_tier", "")).strip()
    packaging = data.get("packaging") or []

    parts = []
    if services:
        parts.append(f"Services: {', '.join(services)}")
    if selected_products:
        parts.append(f"Products: {', '.join(selected_products)}")
    if batch_tier:
        parts.append(f"Batch Tier: {batch_tier}")
    if packaging:
        parts.append(f"Packaging: {', '.join(packaging)}")
    if notes:
        parts.append(f"Notes: {notes}")
    message = " | ".join(parts)

    phone = str(data.get("phone", "")).strip()
    if not name or not company or not email or not phone:
        return jsonify({"error": "Full Name, Brand / Company, Business Email, and 10-digit Phone are required."}), 400
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        return jsonify({"error": "Please enter a valid Business Email address."}), 400
    if not re.fullmatch(r"\d{10}", phone):
        return jsonify({"error": "Phone number must be exactly 10 digits (numbers 0-9 only)."}), 400
    if not message:
        return jsonify({"error": "Inquiry product or service details are required."}), 400

    now = datetime.now(timezone.utc)
    doc = {
        "name": name,
        "company": company,
        "email": email,
        "phone": phone,
        "interest": str(data.get("interest", ", ".join(services) if services else "Contract Manufacturing")).strip(),
        "services": services,
        "selected_products": selected_products,
        "batch_tier": batch_tier,
        "packaging": packaging,
        "notes": notes,
        "message": message,
        "status": "New",
        "created_at": now,
    }
    res = db.inquiries.insert_one(doc)
    doc["_id"] = res.inserted_id
    return jsonify({"message": "Inquiry transmitted successfully.", "inquiry": serialize_doc(doc)}), 201
