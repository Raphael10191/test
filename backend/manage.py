#!/usr/bin/env python
"""Kommandozeilen-Einstieg fuer Django-Admin- und Serverbefehle.

Beispiele:
- ``python manage.py runserver`` startet den Entwicklungsserver.
- ``python manage.py migrate`` fuehrt Datenbankmigrationen aus.
- ``python manage.py createsuperuser`` legt einen Admin an.
Alle Befehle landen hier und gehen dann weiter an Django.
"""

import os
import sys


def main() -> None:
    # Aktiviert die Django-Einstellungen, damit manage.py-Befehle funktionieren.
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "airbnb_clone.settings")
    from django.core.management import execute_from_command_line

    # Leitet alle uebergebenen CLI-Argumente an Djangos Command-Handler weiter.
    execute_from_command_line(sys.argv)


if __name__ == "__main__":
    main()
