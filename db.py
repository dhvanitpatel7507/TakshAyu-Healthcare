"""MongoDB connection, collection accessors, and serialization helpers."""

from datetime import datetime, timezone
from bson import ObjectId
from flask import current_app
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import PyMongoError

_client = None
_db = None


def init_db(app):
    """Initialize MongoDB client and create indexes for TakshAyu collections."""
    global _client, _db
    mongo_uri = app.config["MONGO_URI"]
    db_name = app.config["MONGO_DB_NAME"]

    _client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
    _db = _client[db_name]

    try:
        _client.admin.command("ping")
        _ensure_indexes(_db)
        app.logger.info("Connected to MongoDB database: %s", db_name)
    except PyMongoError as exc:
        app.logger.error("MongoDB connection error: %s", exc)
        raise

    return _db


def _ensure_indexes(db):
    """Create indexes for fast queries and uniqueness guarantees."""
    db.products.create_index([("slug", ASCENDING)], unique=True)
    db.products.create_index([("dosage_form", ASCENDING), ("range_name", ASCENDING)])
    db.custom_quotes.create_index([("reference_id", ASCENDING)], unique=True)
    db.custom_quotes.create_index([("created_at", DESCENDING)])
    db.inquiries.create_index([("created_at", DESCENDING)])
    db.catalog_documents.create_index([("uploaded_at", DESCENDING)])
    db.media_files.create_index([("rel_path", ASCENDING)], unique=True)
    db.admins.create_index([("username", ASCENDING)], unique=True)


def get_db():
    """Return active MongoDB database instance."""
    global _db
    if _db is None:
        return init_db(current_app)
    return _db


def get_site_settings():
    """Fetch live editable site settings from MongoDB, falling back to Config defaults."""
    db = get_db()
    defaults = current_app.config["COMPANY_PROFILE"]
    doc = db.site_settings.find_one({"_id": "main"}) or {}
    merged = {**defaults, **{k: v for k, v in doc.items() if k != "_id" and v is not None}}
    return merged


def serialize_doc(doc):
    """Convert MongoDB document ObjectId and datetime fields into JSON-safe types."""
    if not doc:
        return None
    result = {}
    for key, value in doc.items():
        if isinstance(value, ObjectId):
            result[key] = str(value)
        elif isinstance(value, datetime):
            result[key] = value.astimezone(timezone.utc).isoformat()
        elif isinstance(value, list):
            result[key] = [serialize_doc(item) if isinstance(item, dict) else item for item in value]
        elif isinstance(value, dict):
            result[key] = serialize_doc(value)
        else:
            result[key] = value
    return result
