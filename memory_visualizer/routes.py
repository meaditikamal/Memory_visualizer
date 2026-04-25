from flask import Blueprint, jsonify, render_template, request

from .services.comparison import compare_algorithms
from .services.paging import simulate_paging
from .services.segmentation import simulate_segmentation, translate_address
from .services.virtual_memory import simulate_virtual_memory
from .utils.validation import ValidationError


main_bp = Blueprint("main", __name__)

SIMULATION_STATE = {
    "paging": None,
    "segmentation": None,
    "virtual_memory": None,
    "comparison": None,
}


def json_error(message, status=400):
    return jsonify({"ok": False, "error": message}), status


@main_bp.route("/")
def index():
    return render_template("index.html")


@main_bp.post("/api/paging/simulate")
def paging_simulation():
    try:
        result = simulate_paging(request.get_json(silent=True) or {})
        SIMULATION_STATE["paging"] = result
        return jsonify({"ok": True, "data": result})
    except ValidationError as exc:
        return json_error(str(exc))


@main_bp.post("/api/segmentation/simulate")
def segmentation_simulation():
    try:
        result = simulate_segmentation(request.get_json(silent=True) or {})
        SIMULATION_STATE["segmentation"] = result
        return jsonify({"ok": True, "data": result})
    except ValidationError as exc:
        return json_error(str(exc))


@main_bp.post("/api/segmentation/translate")
def segmentation_translation():
    try:
        payload = request.get_json(silent=True) or {}
        result = translate_address(payload, SIMULATION_STATE.get("segmentation"))
        return jsonify({"ok": True, "data": result})
    except ValidationError as exc:
        return json_error(str(exc))


@main_bp.post("/api/virtual-memory/simulate")
def virtual_memory_simulation():
    try:
        result = simulate_virtual_memory(request.get_json(silent=True) or {})
        SIMULATION_STATE["virtual_memory"] = result
        return jsonify({"ok": True, "data": result})
    except ValidationError as exc:
        return json_error(str(exc))


@main_bp.post("/api/compare")
def comparison():
    try:
        result = compare_algorithms(request.get_json(silent=True) or {})
        SIMULATION_STATE["comparison"] = result
        return jsonify({"ok": True, "data": result})
    except ValidationError as exc:
        return json_error(str(exc))


@main_bp.post("/api/reset")
def reset():
    for key in SIMULATION_STATE:
        SIMULATION_STATE[key] = None
    return jsonify({"ok": True, "data": {"message": "Simulation state reset."}})
