"""WSGI entry point for live production servers (Gunicorn / Cloud Run / Waitress)."""

from app import app

if __name__ == "__main__":
    app.run()
