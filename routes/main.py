"""Public web page routes for TakshAyu Healthcare."""

import io
import os
from flask import Blueprint, abort, current_app, render_template, send_file
from db import get_db, serialize_doc
from media_store import get_persisted_file

main_bp = Blueprint("main", __name__)


@main_bp.route("/")
def index():
    """Render the futuristic main showcase page with live Product Categories and site settings."""
    db = get_db()
    product_categories = [serialize_doc(d) for d in db.dosage_forms.find().sort("order", 1)]
    ranges = [serialize_doc(r) for r in db.categories.find().sort("_id", 1)]
    return render_template("index.html", product_categories=product_categories, ranges=ranges)


@main_bp.route("/catalogue")
def catalogue():
    """Render dedicated Products showcase page with photos and full specifications."""
    db = get_db()
    product_categories = [serialize_doc(d) for d in db.dosage_forms.find().sort("order", 1)]
    ranges = [serialize_doc(r) for r in db.categories.find().sort("_id", 1)]
    return render_template("catalogue.html", product_categories=product_categories, ranges=ranges)


@main_bp.route("/capacity")
def capacity():
    """Render dedicated Production Capacity & Plant Telemetry page."""
    return render_template("capacity.html")


@main_bp.route("/certificates")
def certificates():
    """Render dedicated Quality & Regulatory Certificates page."""
    return render_template("certificates.html")


@main_bp.route("/contact")
def contact():
    """Render dedicated Contact & Interactive Product Inquiry Assistant page."""
    db = get_db()
    product_categories = [serialize_doc(d) for d in db.dosage_forms.find().sort("order", 1)]
    return render_template("contact.html", product_categories=product_categories)


@main_bp.route("/media/<path:rel_path>")
def serve_persisted_media(rel_path):
    """Serve uploaded images/PDFs from local disk cache or persistent MongoDB storage."""
    clean = rel_path.replace("\\", "/").lstrip("/")
    if not clean or ".." in clean.split("/"):
        abort(404)
    disk_path = os.path.join(current_app.config["BASE_DIR"], "static", *clean.split("/"))
    if os.path.isfile(disk_path):
        return send_file(disk_path)
    doc = get_persisted_file(clean)
    if doc:
        return send_file(
            io.BytesIO(bytes(doc["data"])),
            mimetype=doc.get("content_type") or "application/octet-stream",
            download_name=doc.get("filename") or os.path.basename(clean),
        )
    abort(404)


@main_bp.route("/catalog/download")
def download_catalog():
    """Serve active uploaded brochure PDF or default TakshAyu Catalogue PDF as a direct download."""
    db = get_db()
    active_doc = db.catalog_documents.find_one({"is_active": True}, sort=[("uploaded_at", -1)])
    if active_doc:
        stored_name = active_doc.get("stored_name", "")
        stored_path = os.path.join(current_app.config["UPLOAD_CATALOG_DIR"], stored_name)
        download_name = active_doc.get("original_filename") or "TakshAyu_Healthcare_Catalogue.pdf"
        if os.path.isfile(stored_path):
            return send_file(stored_path, as_attachment=True, download_name=download_name)
        if stored_name:
            persisted = get_persisted_file(f"uploads/catalog/{stored_name}")
            if persisted:
                return send_file(
                    io.BytesIO(bytes(persisted["data"])),
                    mimetype="application/pdf",
                    as_attachment=True,
                    download_name=download_name,
                )

    default_path = current_app.config["DEFAULT_CATALOG_PATH"]
    if os.path.isfile(default_path):
        return send_file(
            default_path,
            as_attachment=True,
            download_name="TakshAyu_Healthcare_Catalogue.pdf",
        )
    abort(404)


@main_bp.route("/configurator")
def configurator():
    """Render Private Label Formulation Configurator & Quote Tracker."""
    db = get_db()
    dosage_forms = [serialize_doc(d) for d in db.dosage_forms.find().sort("order", 1)]
    ranges = [serialize_doc(r) for r in db.categories.find().sort("_id", 1)]
    return render_template("configurator.html", dosage_forms=dosage_forms, ranges=ranges)
