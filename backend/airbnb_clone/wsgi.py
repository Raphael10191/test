"""WSGI-Einstiegspunkt fuer klassische Deployments (z. B. Gunicorn).

Webserver wie Gunicorn/uwsgi importieren dieses ``application``-Objekt
und reichen HTTP-Requests an Django weiter. Im lokalen dev-Server
spielt diese Datei kaum eine Rolle, ist aber fuer spaetere
Produktions-Deployments notwendig.
"""

import os

from django.core.wsgi import get_wsgi_application

# Weist Django an, welche Settings-Datei verwendet wird
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "airbnb_clone.settings")

# WSGI-Application-Objekt, das der Server importiert
application = get_wsgi_application()
