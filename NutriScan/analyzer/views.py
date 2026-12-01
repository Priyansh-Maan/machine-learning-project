import json
import logging

from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST

from . import ml

logger = logging.getLogger(__name__)


def _page(template):
    @ensure_csrf_cookie
    def view(request):
        return render(request, f"analyzer/{template}.html")

    view.__name__ = template.replace("-", "_")
    return view


home = _page("index")
dashboard = _page("dashboard")
scanner = _page("scanner")
manual_entry = _page("manual-entry")
analysis = _page("analysis")
history = _page("history")
about = _page("about")


@require_POST
def predict(request):
    try:
        data = json.loads(request.body or b"null")
    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({"errors": {"__all__": "Request body must be valid JSON."}}, status=400)

    try:
        values = ml.clean_values(data)
        result = ml.predict(values)
    except ml.ValidationError as exc:
        return JsonResponse({"errors": exc.errors}, status=400)
    except ml.ModelUnavailable:
        logger.exception("NutriScan model could not be loaded")
        return JsonResponse({"errors": {"__all__": "The prediction model is not available."}}, status=503)

    return JsonResponse(result)
