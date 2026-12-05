# Roberto Rocuant
# contact@robertorocuant.dev

from pathlib import Path
import os

# Directorio raíz del backend
BASE_DIR = Path(__file__).resolve().parent.parent

# Claves secretas y tiempo de expiración para JWT
SECRET_KEY = os.getenv("DJANGO_SECRET_KEY", "dev-secret-key-medipass-2026")
JWT_SECRET = os.getenv("JWT_SECRET", "jwt-secret-medipass-2026")
JWT_EXP_MINUTES = 60

DEBUG = True
ALLOWED_HOSTS = ["*"]

# Aplicaciones mínimas requeridas sin ORM ni sesiones de Django
INSTALLED_APPS = [
    "corsheaders",
    "rest_framework",
    "core",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

# Se deshabilita cualquier base de datos relacional (solo persistencia en JSON)
DATABASES = {}

CORS_ALLOW_ALL_ORIGINS = True

# Configuración stateless de Django REST Framework con autenticación JWT personalizada
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "core.auth.JWTAuthentication",
    ],
    "UNAUTHENTICATED_USER": None,
    "EXCEPTION_HANDLER": "core.exceptions.custom_exception_handler",
}

LANGUAGE_CODE = "en-us"
TIME_ZONE = "America/Santiago"
USE_TZ = True

# Ruta al archivo JSON que actúa como almacenamiento de licencias
DATA_FILE_PATH = BASE_DIR / "data" / "licencias.json"