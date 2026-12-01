"""Loads the trained NutriScan model and turns nutrition values into a category prediction."""
import math
import threading
import warnings

import joblib
import numpy as np
from django.conf import settings

# Front-end field name -> model feature name, in the order the model was trained with.
FIELD_TO_FEATURE = {
    "serving": "Serving_Size_g",
    "kcal": "Calories_kcal",
    "carbs": "Carbohydrates_g",
    "protein": "Proteins_g",
    "fat": "Total_Fat_g",
    "satFat": "Saturated_Fat_g",
    "transFat": "Trans_Fat_g",
    "sugar": "Sugar_g",
    "sodium": "Sodium_mg",
    "fibre": "Dietary_Fiber_g",
    "cholesterol": "Cholesterol_mg",
    "calcium": "Calcium_mg",
    "iron": "Iron_mg",
    "price": "Price_INR",
}
FIELDS = list(FIELD_TO_FEATURE)

# Fewer known values than this and the prediction is little more than a guess.
MIN_KNOWN_FIELDS = 6
MAX_VALUE = 100_000

CATEGORY_LABELS = {
    "BISCUIT": "Biscuits",
    "CAKE": "Cakes",
    "CHOCOLATE": "Chocolates",
    "DAIRY": "Dairy",
    "ICEREAMES": "Ice cream",
    "INSTANT FOOD": "Instant food",
    "JUICE": "Juices",
    "SAUCE": "Sauces",
    "SNACKS": "Snacks",
    "SPREAD": "Spreads",
    "SWEETS": "Sweets",
    "WAFER": "Wafers",
    "WAFFLE": "Waffles",
}

# Project-defined screening thresholds (same as the notebook and data.js), not medical guidelines.
THRESHOLDS = {"sugar": 15, "sodium": 600, "satFat": 5}
FLAG_LABELS = {"sugar": "High sugar", "sodium": "High sodium", "satFat": "High saturated fat"}


class ValidationError(ValueError):
    def __init__(self, errors):
        super().__init__("Invalid input")
        self.errors = errors


class ModelUnavailable(RuntimeError):
    pass


_model = None
_lock = threading.Lock()


def get_model():
    global _model
    if _model is None:
        with _lock:
            if _model is None:
                try:
                    bundle = joblib.load(settings.NUTRISCAN_MODEL_PATH)
                except (OSError, EOFError) as exc:
                    raise ModelUnavailable(str(exc)) from exc
                features = list(bundle["features"])
                if features != list(FIELD_TO_FEATURE.values()):
                    raise ModelUnavailable(f"Unexpected model features: {features}")
                _model = bundle["model"]
    return _model


def reset_model_cache():
    global _model
    _model = None


def clean_values(data):
    """Validates the payload. Missing or null fields become None; returns {field: float|None}."""
    if not isinstance(data, dict):
        raise ValidationError({"__all__": "Expected a JSON object."})

    values, errors = {}, {}
    for field in FIELDS:
        raw = data.get(field)
        if raw is None or raw == "":
            values[field] = None
            continue
        if isinstance(raw, bool) or not isinstance(raw, (int, float, str)):
            errors[field] = "Must be a number."
            continue
        try:
            num = float(raw)
        except ValueError:
            errors[field] = "Must be a number."
            continue
        if not math.isfinite(num):
            errors[field] = "Must be a number."
        elif num < 0:
            errors[field] = "Must be 0 or more."
        elif field == "serving" and num == 0:
            errors[field] = "Must be more than 0."
        elif num > MAX_VALUE:
            errors[field] = f"Must be {MAX_VALUE:,} or less."
        else:
            values[field] = num

    if errors:
        raise ValidationError(errors)

    known = sum(v is not None for v in values.values())
    if known < MIN_KNOWN_FIELDS:
        raise ValidationError({
            "__all__": f"At least {MIN_KNOWN_FIELDS} of the {len(FIELDS)} values are needed; got {known}."
        })
    return values


def screening_flags(values):
    flags = []
    for key, limit in THRESHOLDS.items():
        v = values.get(key)
        if v is not None and v > limit:
            flags.append({"key": key, "label": FLAG_LABELS[key], "threshold": limit})
    return flags


def predict(values):
    model = get_model()
    row = np.array([[np.nan if values[f] is None else values[f] for f in FIELDS]], dtype=float)
    with warnings.catch_warnings():
        # The model was fitted on a DataFrame; a plain array in the same column order is equivalent.
        warnings.filterwarnings("ignore", message="X does not have valid feature names")
        proba = model.predict_proba(row)[0]

    ranked = sorted(zip(model.classes_, proba), key=lambda cp: cp[1], reverse=True)
    top = [
        {"category": str(c), "label": CATEGORY_LABELS.get(str(c), str(c).title()), "probability": round(float(p), 4)}
        for c, p in ranked
        if p > 0
    ][:3]
    return {
        **top[0],
        "alternatives": top[1:],
        "missing": [f for f in FIELDS if values[f] is None],
        "flags": screening_flags(values),
    }
