from django.urls import path
from .views import LicenseDetailView, LicenseListCreateView, LoginView

# Rutas principales de la API REST bajo el prefijo /api/
urlpatterns = [
    path("login", LoginView.as_view(), name="login"),
    path("licencias", LicenseListCreateView.as_view(), name="license-list-create"),
    path("licencias/<str:license_id>", LicenseDetailView.as_view(), name="license-detail"),
]