from django.urls import path

from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("dashboard/", views.dashboard, name="dashboard"),
    path("scanner/", views.scanner, name="scanner"),
    path("manual-entry/", views.manual_entry, name="manual-entry"),
    path("analysis/", views.analysis, name="analysis"),
    path("history/", views.history, name="history"),
    path("about/", views.about, name="about"),
    path("api/predict/", views.predict, name="predict"),
]
