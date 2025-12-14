"""URL-Routing fuer das Demo-API.

Diese Datei verbindet URL-Pfade mit den DRF-ViewSets.
- /admin/: Django Admin-Interface
- /api/listings/: CRUD auf Listings
- /api/countries/: Nur-Lesen Liste der Laender
"""

from django.contrib import admin
from django.urls import include, path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework import routers

from listings.views import ListingViewSet, CountryViewSet

# REST-Router registriert die beiden ViewSets und erzeugt die Standard-CRUD-Routen.
router = routers.DefaultRouter()
router.register(r"listings", ListingViewSet, basename="listing")
router.register(r"countries", CountryViewSet, basename="country")

# Alle Projekt-URLs, die von Django bedient werden sollen.
urlpatterns = [
    # Admin-UI
    path("admin/", admin.site.urls),
    # API-Endpunkte unter /api/
    path("api/", include(router.urls)),
]

# Statische Auslieferung der Medien in Debug-Umgebung
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
