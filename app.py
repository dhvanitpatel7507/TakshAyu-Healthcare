"""Main Flask application factory for TakshAyu Healthcare."""

import os
from flask import Flask, render_template
from werkzeug.middleware.proxy_fix import ProxyFix
from config import Config
from db import get_site_settings, init_db
from seed import seed_database
from routes.main import main_bp
from routes.api import api_bp
from routes.admin import admin_bp


def create_app(config_class=Config):
    """Create and configure the Flask application instance."""
    app = Flask(__name__)
    app.config.from_object(config_class)
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1)

    # Initialize MongoDB & seed initial TakshAyu data
    with app.app_context():
        init_db(app)
        seed_database()

    # Register modular Blueprints
    app.register_blueprint(main_bp)
    app.register_blueprint(api_bp)
    app.register_blueprint(admin_bp)

    @app.context_processor
    def inject_site_settings():
        return {"company": get_site_settings()}

    @app.errorhandler(404)
    def not_found(error):
        return render_template("404.html"), 404

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=app.config["DEBUG"])
