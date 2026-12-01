import csv
import json
import math
import re
import warnings
from html.parser import HTMLParser
from pathlib import Path

import joblib
import numpy as np
from django.conf import settings
from django.contrib.staticfiles import finders
from django.test import Client, SimpleTestCase, override_settings
from django.urls import resolve, reverse

from . import ml

PAGES = {
    "home": "analyzer/index.html",
    "dashboard": "analyzer/dashboard.html",
    "scanner": "analyzer/scanner.html",
    "manual-entry": "analyzer/manual-entry.html",
    "analysis": "analyzer/analysis.html",
    "history": "analyzer/history.html",
    "about": "analyzer/about.html",
}

# Demo "Milk Chocolate Bar" from data.js (what "Fill sample values" puts in the form)
SAMPLE = {
    "serving": 40, "price": 80, "kcal": 535, "protein": 7, "carbs": 58, "fat": 30,
    "satFat": 18, "transFat": 0, "sugar": 55, "sodium": 80, "fibre": 3,
    "cholesterol": 20, "calcium": 190, "iron": 2.5,
}
DATASET = Path(settings.BASE_DIR).parent / "packaged_foods_india.csv"


class _RefCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ("a", "link") and a.get("href"):
            self.refs.append(a["href"])
        if tag in ("script", "img") and a.get("src"):
            self.refs.append(a["src"])


def post_json(client, data, **extra):
    return client.post(reverse("predict"), data=json.dumps(data), content_type="application/json", **extra)


class PageTests(SimpleTestCase):
    def test_every_page_renders_with_its_template(self):
        for name, template in PAGES.items():
            with self.subTest(page=name):
                resp = self.client.get(reverse(name))
                self.assertEqual(resp.status_code, 200)
                self.assertTemplateUsed(resp, template)

    def test_pages_set_csrf_cookie_for_the_api(self):
        resp = self.client.get(reverse("manual-entry"))
        self.assertIn("csrftoken", resp.cookies)

    def test_internal_links_and_assets_resolve(self):
        for name in PAGES:
            parser = _RefCollector()
            parser.feed(self.client.get(reverse(name)).content.decode())
            with self.subTest(page=name):
                self.assertTrue(parser.refs)
            for ref in parser.refs:
                if ref.startswith(("http://", "https://", "#", "mailto:")):
                    continue
                with self.subTest(page=name, ref=ref):
                    self.assertTrue(ref.startswith("/"), f"relative link left in template: {ref}")
                    path = ref.split("?")[0]
                    if path.startswith(settings.STATIC_URL if settings.STATIC_URL.startswith("/") else "/" + settings.STATIC_URL):
                        rel = path.split("/static/", 1)[1]
                        self.assertIsNotNone(finders.find(rel), f"missing static file {rel}")
                    else:
                        resolve(path)  # raises Resolver404 if broken

    def test_js_config_points_at_real_urls(self):
        html = self.client.get(reverse("analysis")).content.decode()
        self.assertIn(f'predictUrl: "{reverse("predict")}"', html)
        self.assertIn(f'analysisUrl: "{reverse("analysis")}"', html)
        img_base = re.search(r'imgBase: "([^"]+)"', html).group(1)
        self.assertIsNotNone(finders.find(img_base.split("/static/", 1)[1] + "juice.png"))

    def test_active_nav_item_is_marked(self):
        html = self.client.get(reverse("history")).content.decode()
        self.assertRegex(html, r'href="/history/" class="active" aria-current="page"')
        self.assertNotRegex(html, r'href="/about/" class="active"')

    def test_no_stale_not_connected_text(self):
        for name in PAGES:
            html = self.client.get(reverse(name)).content.decode()
            with self.subTest(page=name):
                self.assertNotIn("not connected yet", html)
                self.assertNotIn("Phase 3", html)

    def test_old_html_urls_are_gone(self):
        self.assertEqual(self.client.get("/dashboard.html").status_code, 404)


class PredictApiTests(SimpleTestCase):
    def test_full_payload_returns_prediction(self):
        resp = post_json(self.client, SAMPLE)
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn(data["category"], ml.CATEGORY_LABELS)
        self.assertEqual(data["label"], ml.CATEGORY_LABELS[data["category"]])
        self.assertTrue(0 < data["probability"] <= 1)
        self.assertEqual(data["missing"], [])
        self.assertLessEqual(len(data["alternatives"]), 2)
        for alt in data["alternatives"]:
            self.assertLessEqual(alt["probability"], data["probability"])

    def test_flags_follow_project_thresholds(self):
        data = post_json(self.client, SAMPLE).json()
        self.assertEqual({f["key"] for f in data["flags"]}, {"sugar", "satFat"})

        at_limit = {**SAMPLE, "sugar": 15, "sodium": 600, "satFat": 5}
        self.assertEqual(post_json(self.client, at_limit).json()["flags"], [])

        over = {**SAMPLE, "sugar": 15.1, "sodium": 600.1, "satFat": 5.1}
        self.assertEqual(len(post_json(self.client, over).json()["flags"]), 3)

    def test_missing_values_are_allowed_and_reported(self):
        payload = {**SAMPLE, "price": None}
        del payload["transFat"]
        resp = post_json(self.client, payload)
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["missing"], ["transFat", "price"])

    def test_numeric_strings_are_accepted(self):
        resp = post_json(self.client, {k: str(v) for k, v in SAMPLE.items()})
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["category"], post_json(self.client, SAMPLE).json()["category"])

    def test_too_few_values_rejected(self):
        payload = {k: SAMPLE[k] for k in list(SAMPLE)[: ml.MIN_KNOWN_FIELDS - 1]}
        resp = post_json(self.client, payload)
        self.assertEqual(resp.status_code, 400)
        self.assertIn("__all__", resp.json()["errors"])

    def test_invalid_values_rejected_per_field(self):
        cases = {
            "kcal": -1, "sugar": "abc", "fat": True, "protein": [1], "sodium": {"a": 1},
            "iron": "NaN", "calcium": "inf", "price": ml.MAX_VALUE + 1, "serving": 0,
        }
        for field, bad in cases.items():
            with self.subTest(field=field, value=bad):
                resp = post_json(self.client, {**SAMPLE, field: bad})
                self.assertEqual(resp.status_code, 400)
                self.assertIn(field, resp.json()["errors"])

    def test_bad_bodies_rejected(self):
        for body in (b"not json", b"", b"[1, 2]", b'"text"', b"null", b"\xff\xfe"):
            with self.subTest(body=body):
                resp = self.client.post(reverse("predict"), data=body, content_type="application/json")
                self.assertEqual(resp.status_code, 400)
                self.assertIn("errors", resp.json())

    def test_only_post_allowed(self):
        self.assertEqual(self.client.get(reverse("predict")).status_code, 405)

    def test_csrf_is_enforced(self):
        client = Client(enforce_csrf_checks=True)
        self.assertEqual(post_json(client, SAMPLE).status_code, 403)

        client.get(reverse("manual-entry"))
        token = client.cookies["csrftoken"].value
        self.assertEqual(post_json(client, SAMPLE, HTTP_X_CSRFTOKEN=token).status_code, 200)

    def test_missing_model_returns_503(self):
        ml.reset_model_cache()
        try:
            with override_settings(NUTRISCAN_MODEL_PATH="/nonexistent/model.joblib"):
                with self.assertLogs("analyzer.views", level="ERROR"):
                    resp = post_json(self.client, SAMPLE)
            self.assertEqual(resp.status_code, 503)
            self.assertIn("__all__", resp.json()["errors"])
        finally:
            ml.reset_model_cache()

    def test_no_feature_name_warning_leaks(self):
        with warnings.catch_warnings():
            warnings.filterwarnings("error", message=".*feature names.*")
            self.assertEqual(post_json(self.client, SAMPLE).status_code, 200)


class ModelParityTests(SimpleTestCase):
    """The API must give the same answer as the notebook's model on the real dataset."""

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        if not DATASET.exists():
            raise __import__("unittest").SkipTest("dataset not available (e.g. inside the Docker image)")
        bundle = joblib.load(settings.NUTRISCAN_MODEL_PATH)
        cls.model, cls.features = bundle["model"], bundle["features"]
        feature_to_field = {v: k for k, v in ml.FIELD_TO_FEATURE.items()}

        def num(s):
            try:
                v = float(s)
                return v if math.isfinite(v) else None
            except (TypeError, ValueError):
                return None

        # (API payload keyed by front-end field, raw model input in the model's own column order)
        cls.rows = []
        with open(DATASET, encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                payload = {feature_to_field[feat]: num(row[feat]) for feat in cls.features}
                raw = [np.nan if num(row[feat]) is None else num(row[feat]) for feat in cls.features]
                cls.rows.append((payload, raw))

    def test_feature_mapping_matches_model(self):
        self.assertEqual(list(ml.FIELD_TO_FEATURE.values()), self.features)

    def test_api_matches_model_on_every_dataset_row(self):
        checked = 0
        for i, (values, raw) in enumerate(self.rows):
            if sum(v is not None for v in values.values()) < ml.MIN_KNOWN_FIELDS:
                continue
            x = np.array([raw])
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                expected = self.model.predict(x)[0]
            with self.subTest(row=i):
                self.assertEqual(ml.predict(ml.clean_values(values))["category"], expected)
            checked += 1
        self.assertGreater(checked, 800)
