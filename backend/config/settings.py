"""Configuración central del backend de ParkControl.

"settings.py" es el único archivo donde Django aprende cómo funciona el proyecto:
qué aplicaciones están activas, a qué base se conecta, cómo se autentica la gente
y cómo se comporta la API REST.

REGLA DE ORO: los secretos (clave de Django, contraseña de la base) NO se escriben aquí.
Se leen del archivo .env, que nunca se sube a git.
"""

import os
import socket
import sys
from datetime import timedelta
from pathlib import Path

import dj_database_url
from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

# Carpeta raíz del backend.
BASE_DIR = Path(__file__).resolve().parent.parent

# Carga las variables del archivo .env para que os.getenv pueda leerlas.
load_dotenv(BASE_DIR / ".env")


def leer_lista(nombre):
    """Convierte una variable como "a,b,c" en la lista ["a", "b", "c"]."""
    return [valor.strip() for valor in os.getenv(nombre, "").split(",") if valor.strip()]


def ip_red_local():
    """Averigua la IP de esta computadora en la red Wi-Fi (la que usa el celular)."""
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as conexion:
        try:
            # No envía datos: solo pregunta al sistema qué dirección usaría para salir a la red.
            conexion.connect(("192.0.2.1", 80))
            return conexion.getsockname()[0]
        except OSError:
            return "127.0.0.1"


# ---------------------------------------------------------------------------
# Seguridad básica
# ---------------------------------------------------------------------------

# Firma la información interna y los tokens JWT. SIN valor por defecto a propósito:
# si falta, el proyecto no arranca y no queda una clave débil.
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]

# En True muestra el detalle de los errores (solo para desarrollo).
DEBUG = os.getenv("DJANGO_DEBUG", "False") == "True"

# Direcciones desde las que se acepta llamar al servidor.
ALLOWED_HOSTS = leer_lista("DJANGO_ALLOWED_HOSTS")

# En desarrollo se aceptan además la IP local (celular físico) y 10.0.2.2 (emulador Android).
if DEBUG:
    ALLOWED_HOSTS += [ip_red_local(), "10.0.2.2"]

# ---------------------------------------------------------------------------
# Aplicaciones y rutas
# ---------------------------------------------------------------------------

INSTALLED_APPS = [
    # --- Incluidas con Django ---
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # --- Terceros ---
    "rest_framework",
    "rest_framework_simplejwt",
    "drf_spectacular",
    "drf_spectacular_sidecar",
    "corsheaders",
    # --- Propias (una por función del sistema) ---
    "apps.nucleo",  # Errores comunes, traducción a HTTP, RLS.
    "apps.cuentas",  # Registro e inicio de sesión.
    "apps.vehiculos",  # CRUD de vehículos.
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",  # Antes de CommonMiddleware.
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ]
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# ---------------------------------------------------------------------------
# Base de datos
# ---------------------------------------------------------------------------

EJECUTANDO_PRUEBAS = len(sys.argv) > 1 and sys.argv[1] == "test"

if EJECUTANDO_PRUEBAS:
    # Las pruebas usan una base temporal en memoria: nunca tocan los datos reales.
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
    # Cifrar contraseñas es lento a propósito; en las pruebas se usa un método rápido.
    PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]
else:
    URL_BASE_DATOS = os.getenv("DATABASE_URL", "")
    if not URL_BASE_DATOS or "PROJECT_REF" in URL_BASE_DATOS or "[YOUR" in URL_BASE_DATOS:
        raise ImproperlyConfigured(
            "Falta la conexión a Supabase en DATABASE_URL. "
            "Ejecuta: python scripts/configurar_supabase.py"
        )
    # La conexión viaja cifrada (SSL) y se revisa antes de reutilizarse.
    DATABASES = {
        "default": dj_database_url.parse(URL_BASE_DATOS, ssl_require=True, conn_health_checks=True)
    }

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        "OPTIONS": {"min_length": 8},
    },
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# ---------------------------------------------------------------------------
# Idioma, estáticos y fotos
# ---------------------------------------------------------------------------

LANGUAGE_CODE = "es-ec"
TIME_ZONE = "America/Guayaquil"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"

# Fotos de los vehículos: se guardan en "media/" y se publican bajo /media/.
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# Tamaño máximo de una foto (2 MB). El servidor NO confía en que la app ya la comprimió.
FOTO_MAX_BYTES = 2 * 1024 * 1024

CORS_ALLOWED_ORIGINS = leer_lista("CORS_ALLOWED_ORIGINS")

# ---------------------------------------------------------------------------
# API REST
# ---------------------------------------------------------------------------

REST_FRAMEWORK = {
    # QUIÉN ERES: se lee el token de "Authorization: Bearer <token>".
    "DEFAULT_AUTHENTICATION_CLASSES": ["rest_framework_simplejwt.authentication.JWTAuthentication"],
    # QUÉ PUEDES HACER: por defecto TODA la API exige un usuario autenticado.
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    # Listas por páginas de 20: { count, next, previous, results }.
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    # LÍMITE DE INTENTOS: al pasarse, la API responde 429.
    "DEFAULT_THROTTLE_RATES": {
        "login": os.getenv("THROTTLE_LOGIN", "5/min"),
        "registro": os.getenv("THROTTLE_REGISTRO", "10/min"),
    },
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    # Convierte los errores del negocio en respuestas HTTP (400, 404, 409, 503).
    "EXCEPTION_HANDLER": "apps.nucleo.manejador_errores.manejar_errores",
}

SIMPLE_JWT = {
    # El "access" vive poco (si lo roban sirve poco tiempo); el "refresh" solo pide accesos nuevos.
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=15),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7),
    # Cada renovación entrega también un refresh nuevo.
    "ROTATE_REFRESH_TOKENS": True,
}

SPECTACULAR_SETTINGS = {
    "TITLE": "API ParkControl",
    "DESCRIPTION": "Backend de la app móvil: cuentas con JWT y CRUD de vehículos por usuario.",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "SWAGGER_UI_DIST": "SIDECAR",
    "SWAGGER_UI_FAVICON_HREF": "SIDECAR",
    "REDOC_DIST": "SIDECAR",
    "COMPONENT_SPLIT_REQUEST": True,
}
