from flask import Blueprint, current_app, jsonify, request

from .benchmark import FUNCTIONS, measure

api = Blueprint("api", __name__, url_prefix="/api")


@api.get("/dataset/info")
def info():
    return jsonify(current_app.config["ROSTER"])







@api.post("/factorial")
@api.post("/benchmark")
def calculate():
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or not isinstance(body.get("club"), str):
        return jsonify(error="Pilih klub terlebih dahulu."), 400
    club = current_app.config["ROSTER"]["clubs"].get(body["club"])
    if not club:
        return jsonify(error="Klub tidak tersedia."), 400
    limit = len(club["players"])
    n, method = body.get("n"), body.get("method", "both")
    if type(n) is not int or not 1 <= n <= limit:
        return jsonify(error=f"Masukkan bilangan bulat dari 1 sampai {limit}."), 400
    if method not in ("both", *FUNCTIONS):
        return jsonify(error="Metode tidak valid."), 400
    try:
        if request.path == "/api/benchmark":
            return jsonify([measure(i) for i in range(1, limit + 1)])
        return jsonify(measure(n, method))
    except ArithmeticError as error:
        return jsonify(error=str(error)), 500
