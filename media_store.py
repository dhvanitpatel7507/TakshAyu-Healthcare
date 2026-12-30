"""Persistent MongoDB binary storage for uploaded images and PDFs.

Mirrors local static/uploads/ writes into MongoDB `media_files` so Admin Panel
uploads survive ephemeral container restarts on Render.
"""

from datetime import datetime, timezone
import mimetypes
import os
from bson.binary import Binary
from flask import current_app
from db import get_db


def _safe_rel_path(rel_path: str) -> str:
    clean = rel_path.replace("\\", "/").lstrip("/")
    if not clean or ".." in clean.split("/"):
        raise ValueError("Invalid media path")
    return clean


def _disk_path(rel_path: str) -> str:
    clean = _safe_rel_path(rel_path)
    return os.path.join(current_app.config["BASE_DIR"], "static", *clean.split("/"))


def persist_disk_file(rel_path: str, file_path: str, original_filename: str = "") -> None:
    """Save or update a local file's bytes in MongoDB `media_files`."""
    clean = _safe_rel_path(rel_path)
    if not os.path.isfile(file_path):
        return
    with open(file_path, "rb") as f:
        raw = f.read()
    guessed, _ = mimetypes.guess_type(original_filename or file_path)
    content_type = guessed or "application/octet-stream"
    get_db().media_files.update_one(
        {"rel_path": clean},
        {
            "$set": {
                "rel_path": clean,
                "filename": original_filename or os.path.basename(file_path),
                "content_type": content_type,
                "data": Binary(raw),
                "bytes": len(raw),
                "updated_at": datetime.now(timezone.utc),
            }
        },
        upsert=True,
    )


def get_persisted_file(rel_path: str):
    """Fetch binary file record from MongoDB `media_files` and hydrate local cache."""
    clean = _safe_rel_path(rel_path)
    doc = get_db().media_files.find_one({"rel_path": clean})
    if not doc or not doc.get("data"):
        return None
    target = _disk_path(clean)
    try:
        os.makedirs(os.path.dirname(target), exist_ok=True)
        if not os.path.isfile(target):
            with open(target, "wb") as f:
                f.write(bytes(doc["data"]))
    except OSError:
        pass
    return doc


def delete_persisted_file(rel_path: str) -> None:
    """Remove persisted file record from MongoDB `media_files`."""
    try:
        clean = _safe_rel_path(rel_path)
    except ValueError:
        return
    get_db().media_files.delete_one({"rel_path": clean})
