"""Admin Command Center routes for full-site customization, Products, Brochure PDF, Quotes & Inquiries."""

from datetime import datetime, timedelta, timezone
from functools import wraps
import os
import re
import uuid
from bson import ObjectId
from flask import Blueprint, current_app, flash, jsonify, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename
from pypdf import PdfReader, PdfWriter
from db import get_db, get_site_settings, serialize_doc
from media_store import delete_persisted_file, persist_disk_file

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")

ALLOWED_IMAGE_EXTS = {"png", "jpg", "jpeg", "webp", "svg"}
ALLOWED_CATALOG_EXTS = {"pdf"}


def _upload_folder_name(target_dir):
    return os.path.basename(os.path.normpath(target_dir))


def _save_upload(file_obj, target_dir, allowed_exts):
    """Validate and save uploaded image or PDF safely to disk + MongoDB."""
    if not file_obj or not file_obj.filename:
        return None, None
    filename = secure_filename(file_obj.filename)
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in allowed_exts:
        raise ValueError(f"Unsupported file type '.{ext}'. Allowed: {', '.join(sorted(allowed_exts))}")

    os.makedirs(target_dir, exist_ok=True)
    unique_name = f"{uuid.uuid4().hex[:10]}_{filename}"
    full_path = os.path.join(target_dir, unique_name)
    file_obj.save(full_path)
    folder = _upload_folder_name(target_dir)
    rel_path = f"uploads/{folder}/{unique_name}"
    persist_disk_file(rel_path, full_path, filename)
    size_kb = round(os.path.getsize(full_path) / 1024, 1)
    return unique_name, {"filename": filename, "stored_name": unique_name, "rel_path": rel_path, "size_kb": size_kb}


def _save_image(file_obj, target_dir):
    _, meta = _save_upload(file_obj, target_dir, ALLOWED_IMAGE_EXTS)
    return f"/media/{meta['rel_path']}" if meta else None


def login_required(view):
    """Protect admin dashboard & mutation endpoints."""
    @wraps(view)
    def wrapped(*args, **kwargs):
        if not session.get("admin_user"):
            if request.path.startswith("/admin/api"):
                return jsonify({"error": "Authentication required"}), 401
            return redirect(url_for("admin.login"))
        return view(*args, **kwargs)
    return wrapped


@admin_bp.route("/login", methods=["GET", "POST"])
def login():
    """Render and process Admin portal login."""
    if session.get("admin_user"):
        return redirect(url_for("admin.dashboard"))

    error = None
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")
        db = get_db()
        admin = db.admins.find_one({"username": username})
        if admin and check_password_hash(admin["password_hash"], password):
            session["admin_user"] = admin["username"]
            return redirect(url_for("admin.dashboard"))
        error = "Invalid username or password."

    return render_template("login.html", error=error)


@admin_bp.route("/logout")
def logout():
    """Clear admin session."""
    session.pop("admin_user", None)
    flash("Logged out of TakshAyu Command Center.", "info")
    return redirect(url_for("admin.login"))


IST_TZ = timezone(timedelta(hours=5, minutes=30))


def _attach_display_datetime(docs):
    """Add human-readable IST date and time fields to quotes/inquiries."""
    for doc in docs:
        raw = doc.get("created_at")
        dt = None
        if isinstance(raw, datetime):
            dt = raw if raw.tzinfo else raw.replace(tzinfo=timezone.utc)
        elif isinstance(raw, str) and raw.strip():
            try:
                dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
            except ValueError:
                dt = None
        if dt:
            local_dt = dt.astimezone(IST_TZ)
            doc["created_date_display"] = local_dt.strftime("%d %b %Y")
            doc["created_time_display"] = local_dt.strftime("%I:%M %p")
        else:
            doc["created_date_display"] = "-"
            doc["created_time_display"] = ""
    return docs


@admin_bp.route("/")
@login_required
def dashboard():
    """Render Vertical Admin Command Center with full website customization."""
    db = get_db()
    product_categories = [serialize_doc(d) for d in db.dosage_forms.find().sort("order", 1)]
    quotes = _attach_display_datetime([serialize_doc(q) for q in db.custom_quotes.find().sort("created_at", -1)])
    inquiries = _attach_display_datetime([serialize_doc(i) for i in db.inquiries.find().sort("created_at", -1)])
    catalogs = [serialize_doc(c) for c in db.catalog_documents.find().sort("uploaded_at", -1)]

    stats = {
        "total_categories": len(product_categories),
        "total_quotes": len(quotes),
        "pending_quotes": sum(1 for q in quotes if q.get("status") == "Pending Review"),
        "new_inquiries": sum(1 for i in inquiries if i.get("status") == "New"),
    }

    return render_template(
        "admin.html",
        product_categories=product_categories,
        quotes=quotes,
        inquiries=inquiries,
        catalogs=catalogs,
        stats=stats,
        admin_user=session.get("admin_user"),
    )


# --------------------------------------------------------------------------
# Full-Site Settings Customization Endpoints
# --------------------------------------------------------------------------
@admin_bp.route("/api/settings/general", methods=["POST"])
@login_required
def update_general_settings():
    """Update Brand, Hero Slogan, Founder, Addresses, WhatsApp, Footer & Hero/Cleanroom photos."""
    db = get_db()
    form = request.form
    updates = {
        "name": form.get("name", "").strip(),
        "brand_first": form.get("brand_first", "").strip(),
        "brand_second": form.get("brand_second", "").strip(),
        "brand_sub": form.get("brand_sub", "").strip(),
        "founder": form.get("founder", "").strip(),
        "experience_years": form.get("experience_years", "").strip(),
        "hero_eyebrow": form.get("hero_eyebrow", "").strip(),
        "tagline_prefix": form.get("tagline_prefix", "").strip(),
        "tagline_highlight": form.get("tagline_highlight", "").strip(),
        "sub_tagline": form.get("sub_tagline", "").strip(),
        "quote": form.get("quote", "").strip(),
        "factory_address": form.get("factory_address", "").strip(),
        "office_address": form.get("office_address", "").strip(),
        "email": form.get("email", "").strip(),
        "phone": form.get("phone", "").strip(),
        "phone_raw": re.sub(r"\D+", "", form.get("phone_raw", "")),
        "linkedin_url": form.get("linkedin_url", "").strip(),
        "facebook_url": form.get("facebook_url", "").strip(),
        "instagram_url": form.get("instagram_url", "").strip(),
        "footer_copyright": form.get("footer_copyright", "").strip(),
        "footer_compliance": form.get("footer_compliance", "").strip(),
        "updated_at": datetime.now(timezone.utc),
    }
    updates = {k: v for k, v in updates.items() if v != ""}
    if "tagline_prefix" in updates and "tagline_highlight" in updates:
        updates["tagline"] = f"{updates['tagline_prefix']} {updates['tagline_highlight']}"

    try:
        hero_file = request.files.get("hero_image_file")
        if hero_file and hero_file.filename:
            updates["hero_image"] = _save_image(hero_file, current_app.config["UPLOAD_PRODUCT_DIR"])
        clean_file = request.files.get("cleanroom_image_file")
        if clean_file and clean_file.filename:
            updates["cleanroom_image"] = _save_image(clean_file, current_app.config["UPLOAD_PRODUCT_DIR"])
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    db.site_settings.update_one({"_id": "main"}, {"$set": updates}, upsert=True)
    return jsonify({"message": "Site brand & contact settings updated!", "settings": get_site_settings()})


@admin_bp.route("/api/settings/capacity", methods=["POST"])
@login_required
def update_capacity_settings():
    """Update all 4 Production Capacity lines dynamically."""
    db = get_db()
    data = request.get_json(silent=True) or {}
    items = data.get("capacity")
    if not isinstance(items, list) or not items:
        return jsonify({"error": "Invalid capacity list"}), 400

    cleaned = []
    for item in items:
        try:
            rate = int(float(item.get("rate", 0)))
        except (TypeError, ValueError):
            return jsonify({"error": "Capacity rate must be a valid number"}), 400
        cleaned.append({
            "id": str(item.get("id", "tablet")).strip(),
            "label": str(item.get("label", "")).strip() or "Production Line",
            "rate": max(1, rate),
            "unit": str(item.get("unit", "UNITS")).strip(),
            "period": str(item.get("period", "hour")).strip(),
            "icon": str(item.get("icon", "tablet")).strip(),
        })

    db.site_settings.update_one(
        {"_id": "main"},
        {"$set": {"capacity": cleaned, "updated_at": datetime.now(timezone.utc)}},
        upsert=True,
    )
    return jsonify({"message": "Plant capacity settings updated!"})


@admin_bp.route("/api/settings/content", methods=["POST"])
@login_required
def update_content_settings():
    """Update Core Ethos Pillars and 5-Step Turnkey Pipeline stages."""
    db = get_db()
    data = request.get_json(silent=True) or {}
    pillars = data.get("pillars")
    pipeline = data.get("pipeline")
    updates = {"updated_at": datetime.now(timezone.utc)}

    if isinstance(pillars, list) and pillars:
        updates["pillars"] = [
            {
                "num": str(p.get("num", "")).strip(),
                "title": str(p.get("title", "")).strip(),
                "desc": str(p.get("desc", "")).strip(),
            }
            for p in pillars
        ]
    if isinstance(pipeline, list) and pipeline:
        updates["pipeline"] = [
            {
                "step": idx + 1,
                "short_title": str(s.get("short_title", "")).strip(),
                "short_sub": str(s.get("short_sub", "")).strip(),
                "badge": str(s.get("badge", "")).strip(),
                "title": str(s.get("title", "")).strip(),
                "desc": str(s.get("desc", "")).strip(),
                "deliverable": str(s.get("deliverable", "")).strip(),
            }
            for idx, s in enumerate(pipeline)
        ]

    db.site_settings.update_one({"_id": "main"}, {"$set": updates}, upsert=True)
    return jsonify({"message": "Ethos & Pipeline content updated!"})


@admin_bp.route("/api/settings/certificates", methods=["POST"])
@login_required
def upsert_certificate():
    """Add or update a Certificate badge, number, details, and official PDF document."""
    db = get_db()
    form = request.form
    code = form.get("code", "").strip()
    label = form.get("label", "").strip() or f"{code} Certified"
    cert_no = form.get("cert_no", "").strip()
    title = form.get("title", "").strip()
    desc = form.get("desc", "").strip()
    if not code or not title:
        return jsonify({"error": "Certificate code and title are required"}), 400

    settings = get_site_settings()
    certs = list(settings.get("certifications", []))
    existing_idx = next((i for i, c in enumerate(certs) if c.get("code", "").lower() == code.lower()), None)
    existing = certs[existing_idx] if existing_idx is not None else {}

    logo_url = existing.get("logo") or "/static/images/certs/iso-9001.svg"
    logo_file = request.files.get("logo_file")
    if logo_file and logo_file.filename:
        try:
            logo_url = _save_image(logo_file, current_app.config["UPLOAD_PRODUCT_DIR"])
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    doc_url = existing.get("doc_url", "")
    doc_file = request.files.get("doc_file")
    if doc_file and doc_file.filename:
        try:
            _, meta = _save_upload(doc_file, current_app.config["UPLOAD_CERT_DIR"], ALLOWED_CATALOG_EXTS)
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400
        saved_pdf = os.path.join(current_app.config["UPLOAD_CERT_DIR"], meta["stored_name"])
        _set_pdf_title(saved_pdf, f"TakshAyu Healthcare - {code} ({title})")
        persist_disk_file(meta["rel_path"], saved_pdf, meta["filename"])
        doc_url = f"/media/{meta['rel_path']}"

    new_cert = {
        "code": code,
        "cert_no": cert_no or existing.get("cert_no", ""),
        "label": label,
        "title": title,
        "logo": logo_url,
        "doc_url": doc_url,
        "desc": desc,
    }
    if existing_idx is not None:
        certs[existing_idx] = new_cert
    else:
        certs.append(new_cert)

    db.site_settings.update_one(
        {"_id": "main"},
        {"$set": {"certifications": certs, "updated_at": datetime.now(timezone.utc)}},
        upsert=True,
    )
    return jsonify({"message": f"Certificate '{code}' saved!", "certifications": certs})


@admin_bp.route("/api/settings/certificates/<path:code>", methods=["DELETE"])
@login_required
def delete_certificate(code):
    """Remove a certificate from site settings."""
    db = get_db()
    settings = get_site_settings()
    certs = [c for c in settings.get("certifications", []) if c.get("code", "").lower() != code.lower()]
    db.site_settings.update_one(
        {"_id": "main"},
        {"$set": {"certifications": certs, "updated_at": datetime.now(timezone.utc)}},
        upsert=True,
    )
    return jsonify({"deleted": True})


# --------------------------------------------------------------------------
# Brochure PDF Management
# --------------------------------------------------------------------------
def _set_pdf_title(pdf_path, title):
    """Ensure uploaded PDF brochure displays a clean title in browser tabs instead of Untitled-1."""
    try:
        reader = PdfReader(pdf_path)
        writer = PdfWriter()
        writer.append(reader)
        if "/Metadata" in writer._root_object:
            del writer._root_object["/Metadata"]
        writer.add_metadata({
            "/Title": title,
            "/Author": "TakshAyu Healthcare",
            "/Creator": "TakshAyu Healthcare",
        })
        tmp_path = pdf_path + ".tmp"
        with open(tmp_path, "wb") as f:
            writer.write(f)
        os.replace(tmp_path, pdf_path)
    except Exception:
        pass


@admin_bp.route("/api/catalog/upload", methods=["POST"])
@login_required
def upload_catalog():
    """Upload official Company Brochure PDF for the public Download Catalog button."""
    db = get_db()
    file_obj = request.files.get("catalog_pdf")
    title = request.form.get("title", "").strip() or "TakshAyu Healthcare Company Brochure"
    version = request.form.get("version", "").strip() or "2026 Edition"

    if not file_obj or not file_obj.filename:
        return jsonify({"error": "Please select a PDF brochure file."}), 400

    try:
        _, meta = _save_upload(
            file_obj, current_app.config["UPLOAD_CATALOG_DIR"], ALLOWED_CATALOG_EXTS
        )
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    saved_path = os.path.join(current_app.config["UPLOAD_CATALOG_DIR"], meta["stored_name"])
    _set_pdf_title(saved_path, title)
    persist_disk_file(meta["rel_path"], saved_path, meta["filename"])
    meta["size_kb"] = round(os.path.getsize(saved_path) / 1024, 1)

    now = datetime.now(timezone.utc)
    db.catalog_documents.update_many({}, {"$set": {"is_active": False}})
    doc = {
        "title": title,
        "version": version,
        "original_filename": meta["filename"],
        "stored_name": meta["stored_name"],
        "file_url": f"/media/{meta['rel_path']}",
        "size_kb": meta["size_kb"],
        "is_active": True,
        "uploaded_at": now,
    }
    res = db.catalog_documents.insert_one(doc)
    doc["_id"] = res.inserted_id
    return jsonify({"message": "Brochure catalog published!", "catalog": serialize_doc(doc)}), 201


@admin_bp.route("/api/catalog/<catalog_id>", methods=["DELETE"])
@login_required
def delete_catalog(catalog_id):
    """Delete an uploaded brochure catalog PDF."""
    db = get_db()
    try:
        oid = ObjectId(catalog_id)
    except Exception:
        return jsonify({"error": "Invalid catalog ID"}), 400
    doc = db.catalog_documents.find_one({"_id": oid})
    if not doc:
        return jsonify({"error": "Catalog not found"}), 404

    file_path = os.path.join(current_app.config["UPLOAD_CATALOG_DIR"], doc.get("stored_name", ""))
    if os.path.isfile(file_path):
        try:
            os.remove(file_path)
        except OSError:
            pass
    if doc.get("stored_name"):
        delete_persisted_file(f"uploads/catalog/{doc['stored_name']}")

    db.catalog_documents.delete_one({"_id": oid})
    latest = db.catalog_documents.find_one(sort=[("uploaded_at", -1)])
    if latest:
        db.catalog_documents.update_one({"_id": latest["_id"]}, {"$set": {"is_active": True}})
    return jsonify({"deleted": True})


# --------------------------------------------------------------------------
# Product Lines CRUD (Create, Full Edit, Photo Update, Delete)
# --------------------------------------------------------------------------
@admin_bp.route("/api/categories", methods=["POST"])
@login_required
def create_category():
    """Create a new Product line with photo and manufacturing specs."""
    db = get_db()
    data = request.form if (request.content_type and "multipart/form-data" in request.content_type) else (request.get_json(silent=True) or {})
    photo_file = request.files.get("photo") if request.files else None

    name = str(data.get("name", "")).strip()
    series_title = str(data.get("series_title", "")).strip()
    if not name or not series_title:
        return jsonify({"error": "Product name and series title are required"}), 400

    slug_base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-") or "category"
    slug = slug_base
    idx = 2
    while db.dosage_forms.find_one({"slug": slug}):
        slug = f"{slug_base}-{idx}"
        idx += 1

    image_url = "/static/images/categories/tablets.jpg"
    if photo_file and photo_file.filename:
        try:
            image_url = _save_image(photo_file, current_app.config["UPLOAD_PRODUCT_DIR"])
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    now = datetime.now(timezone.utc)
    next_order = db.dosage_forms.count_documents({}) + 1
    doc = {
        "slug": slug,
        "name": name,
        "series_title": series_title,
        "description": str(data.get("description", "")).strip() or "Custom WHO-GMP certified contract manufacturing series.",
        "packaging": str(data.get("packaging", "Alu-Alu / HDPE Bottles")).strip(),
        "moq": str(data.get("moq", "Flexible (Negotiable via WhatsApp / Contact)")).strip(),
        "lead_days": int(data.get("lead_days") or 18),
        "capacity_text": str(data.get("capacity_text", "High-Speed Automated Line")).strip(),
        "formats": str(data.get("formats", "Custom Formats Available")).strip(),
        "applications": str(data.get("applications", "Nutraceutical & Wellness Formulations")).strip(),
        "image_url": image_url,
        "order": next_order,
        "created_at": now,
    }
    res = db.dosage_forms.insert_one(doc)
    doc["_id"] = res.inserted_id
    return jsonify({"category": serialize_doc(doc)}), 201


@admin_bp.route("/api/categories/edit", methods=["POST"])
@login_required
def edit_category_full():
    """Edit ALL fields and optionally replace photo of an existing Product line."""
    db = get_db()
    slug = request.form.get("slug", "").strip()
    cat = db.dosage_forms.find_one({"slug": slug})
    if not cat:
        return jsonify({"error": "Product line not found"}), 404

    updates = {}
    for field in ("name", "series_title", "description", "packaging", "moq", "capacity_text", "formats", "applications"):
        val = request.form.get(field, "").strip()
        if val:
            updates[field] = val

    lead_val = request.form.get("lead_days", "").strip()
    if lead_val:
        try:
            updates["lead_days"] = max(1, int(lead_val))
        except ValueError:
            return jsonify({"error": "Lead days must be a number"}), 400

    file_obj = request.files.get("photo")
    if file_obj and file_obj.filename:
        try:
            updates["image_url"] = _save_image(file_obj, current_app.config["UPLOAD_PRODUCT_DIR"])
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400

    if not updates:
        return jsonify({"error": "No changes provided."}), 400

    db.dosage_forms.update_one({"slug": slug}, {"$set": updates})
    return jsonify({"message": "Product updated!", "category": serialize_doc(db.dosage_forms.find_one({"slug": slug}))})


@admin_bp.route("/api/categories/photo", methods=["POST"])
@login_required
def update_category_photo():
    """Backward-compatible alias to edit_category_full."""
    return edit_category_full()


@admin_bp.route("/api/categories/<category_id>", methods=["DELETE"])
@login_required
def delete_category(category_id):
    """Delete a Product line."""
    db = get_db()
    try:
        oid = ObjectId(category_id)
    except Exception:
        return jsonify({"error": "Invalid category ID"}), 400
    res = db.dosage_forms.delete_one({"_id": oid})
    if res.deleted_count == 0:
        return jsonify({"error": "Category not found"}), 404
    return jsonify({"deleted": True})


# --------------------------------------------------------------------------
# Quotes, Inquiries & Admin Account Security
# --------------------------------------------------------------------------
@admin_bp.route("/api/quotes/<quote_id>/status", methods=["PATCH"])
@login_required
def update_quote_status(quote_id):
    """Update status of a Private Label Quote."""
    db = get_db()
    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "")).strip()
    allowed = {"Pending Review", "R&D Feasibility", "Sample Production", "Approved", "Completed"}
    if new_status not in allowed:
        return jsonify({"error": "Invalid status"}), 400

    try:
        oid = ObjectId(quote_id)
    except Exception:
        return jsonify({"error": "Invalid quote ID"}), 400

    res = db.custom_quotes.update_one(
        {"_id": oid},
        {"$set": {"status": new_status, "updated_at": datetime.now(timezone.utc)}},
    )
    if res.matched_count == 0:
        return jsonify({"error": "Quote not found"}), 404
    return jsonify({"updated": True, "status": new_status})


@admin_bp.route("/api/inquiries/<inquiry_id>/status", methods=["PATCH"])
@login_required
def update_inquiry_status(inquiry_id):
    """Update status of a B2B Contact Inquiry."""
    db = get_db()
    data = request.get_json(silent=True) or {}
    new_status = str(data.get("status", "Reviewed")).strip()
    if new_status == "Closed":
        new_status = "Completed"
    allowed = {"New", "Reviewed", "Quoted", "Completed"}
    if new_status not in allowed:
        return jsonify({"error": "Invalid inquiry status"}), 400
    try:
        oid = ObjectId(inquiry_id)
    except Exception:
        return jsonify({"error": "Invalid inquiry ID"}), 400

    res = db.inquiries.update_one(
        {"_id": oid},
        {"$set": {"status": new_status, "updated_at": datetime.now(timezone.utc)}},
    )
    if res.matched_count == 0:
        return jsonify({"error": "Inquiry not found"}), 404
    return jsonify({"updated": True, "status": new_status})


@admin_bp.route("/api/inquiries/<inquiry_id>", methods=["DELETE"])
@login_required
def delete_inquiry(inquiry_id):
    """Delete a B2B Contact Inquiry from the database."""
    db = get_db()
    try:
        oid = ObjectId(inquiry_id)
    except Exception:
        return jsonify({"error": "Invalid inquiry ID"}), 400

    res = db.inquiries.delete_one({"_id": oid})
    if res.deleted_count == 0:
        return jsonify({"error": "Inquiry not found"}), 404
    return jsonify({"deleted": True})


@admin_bp.route("/api/account/password", methods=["POST"])
@login_required
def change_admin_password():
    """Allow logged-in admin to change username/password safely."""
    db = get_db()
    data = request.get_json(silent=True) or {}
    current_pw = data.get("current_password", "")
    new_pw = data.get("new_password", "")
    if len(new_pw) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400

    admin = db.admins.find_one({"username": session["admin_user"]})
    if not admin or not check_password_hash(admin["password_hash"], current_pw):
        return jsonify({"error": "Current password is incorrect."}), 400

    db.admins.update_one(
        {"_id": admin["_id"]},
        {"$set": {"password_hash": generate_password_hash(new_pw)}},
    )
    return jsonify({"message": "Admin password updated successfully!"})
