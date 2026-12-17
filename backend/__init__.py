"""Flask application factory for Titik Penalti."""

import json

from flask import Flask

from .api import api
from .paths import FRONTEND, ROSTER


def create_app():
    app = Flask(__name__, static_folder=str(FRONTEND), static_url_path="")
    app.config.update(
        MAX_CONTENT_LENGTH=4096, ROSTER=json.loads(ROSTER.read_text(encoding="utf-8"))
    )
    app.register_blueprint(api)

    @app.get("/")
    def home():
        return app.send_static_file("index.html")

    @app.get("/js/engine.js")
    def engine():
        # Static hosting serves the browser implementation at this same URL.
        return app.response_class(
            "window.flaskEngine=true;", mimetype="text/javascript"
        )

    return app
