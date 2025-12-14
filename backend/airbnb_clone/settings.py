"""Zentrale Django-Konfiguration fuer das Airbnb-Clone-Beispiel.

Diese Datei legt fest:
- wo das Projekt im Dateisystem liegt (BASE_DIR),
- welche Apps/Middleware geladen werden,
- wie Requests geparst/gerendert werden (REST_FRAMEWORK),
- wie statische Dateien, Medien und CORS behandelt werden.
Sie ist der technische Dreh- und Angelpunkt, damit Server, Admin
und API sauber zusammenarbeiten.
"""

from pathlib import Path
import os

# Basisverzeichnis des Projekts (zwei Ebenen oberhalb dieser Datei).
# Wird fuer Pfadangaben bei DB, Media usw. wiederverwendet.
BASE_DIR = Path(__file__).resolve().parent.parent

# Achtung: In Produktion muss der Secret Key geheim bleiben.
SECRET_KEY = "django-insecure-change-me"

# Debug nur fuer lokale Entwicklung aktiv lassen.
DEBUG = True

# Keine Restriktion fuer Hosts im Demo-Projekt.
# In Produktion hier Domainnamen eintragen.
ALLOWED_HOSTS: list[str] = []

# Installierte Django-Apps inkl. REST-Framework und lokaler listings-App.
# Diese Reihenfolge bestimmt die Ladereihenfolge der App-Konfigurationen.
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "rest_framework",
    "corsheaders",
    "listings",
]

# Middleware-Reihenfolge: erst CORS (muss frueh), dann Security/Session etc.
# Jede Middleware kann den Request/Response anreichern oder blocken.
MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

# Einstiegspunkt fuer URL-Routing.
ROOT_URLCONF = "airbnb_clone.urls"

# Template-Engine-Konfiguration (wir nutzen hier nur App-Templates).
# DIRS kann zusaetzliche Template-Ordner aufnehmen.
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

# WSGI-Einstieg fuer Deployment (z. B. Gunicorn).
WSGI_APPLICATION = "airbnb_clone.wsgi.application"

# SQLite als einfache lokale Datenbank.
# In Produktion wuerde hier Postgres/MySQL konfiguriert.
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

# Automatische PK-Erzeugung (BigAutoField = 64bit Integer).
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# Medien-Dateien (z. B. Bilder) landen unter /media/.
# Bei DEBUG True werden sie ueber urlpatterns in urls.py ausgeliefert.
MEDIA_URL = "/media/"
MEDIA_ROOT = os.path.join(BASE_DIR, "media")

# Erlaubte Frontend-Hosts fuer CORS-Anfragen.
# Nur diese Origins duerfen Browser-Requests gegen die API stellen.
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# REST-Framework: erlaubte Parser/Renderer.
# Parser bestimmen, welche Request-Bodies verstanden werden,
# Renderer, in welchen Formaten die API antwortet.
REST_FRAMEWORK = {
    "DEFAULT_PARSER_CLASSES": [
        "rest_framework.parsers.JSONParser",
        "rest_framework.parsers.FormParser",
        "rest_framework.parsers.MultiPartParser",
    ],
    "DEFAULT_RENDERER_CLASSES": [
        "rest_framework.renderers.JSONRenderer",
    ],
}

# Lokale Sprache/Zeitzone (UTC keeps server-neutral timestamps).
LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

# Statische Assets (CSS/JS). Bei Produktion wuerde STATIC_ROOT gesetzt.
STATIC_URL = "static/"
