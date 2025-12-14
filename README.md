# Airbnb-Clone – Listings & Verfügbarkeiten

Diese Komponente bildet eine einfache Unterkunftsverwaltung mit Backend (Django/DRF) und Frontend (React) ab. Mitarbeitende können Unterkünfte pflegen, Bilder hinterlegen, Verfügbarkeiten definieren und über ein Web-UI filtern/anzeigen.

## Hauptfunktionen

### Listings verwalten (Django REST API)
- Unterkünfte anlegen, bearbeiten, löschen
- Felder: Titel, Beschreibung, Adresse, Stadt, Land, Preis/Nacht, max. Gäste, Unterkunftstyp, Rating
- Bilder via URL

### Verfügbarkeiten pflegen
- Zeiträume mit Status „frei“ oder „blockiert“ hinzufügen
- „Nur verfügbare“ Filter im Frontend prüft vollständige Abdeckung des gewählten Datumsbereichs

### Frontend (React)
- Listenansicht mit Filtern (Datum, Land, Stadt, Sortierung Preis)
- Detailseite mit Bildern, Beschreibung, Verfügbarkeiten
- Formular zum Anlegen/Bearbeiten inkl. Bild-URLs und Länder-Auswahl

## Nicht abgedeckt
- Nutzer-Login/Rollen
- Bezahlvorgänge oder Buchungs-Workflow
- Touren-/Routenoptimierung

## Kurze Bedienung

### Backend starten
```bash
cd backend
python manage.py runserver 8000
```
- Datenbank: SQLite (`db.sqlite3`)
- Wichtige Tabellen: `listings_country`, `listings_listing`, `listings_listingimage`, `listings_availability`

### Frontend starten
```bash
cd frontend
npm install
npm start
```
- Basis-URL der API: `http://localhost:8000/api`

### API-Endpunkte (DRF Router)
- `GET /api/listings/` – Liste mit optionalen Parametern: `city`, `country`, `start_date`, `end_date`, `available_only`, `sort_by=price`, `order=asc|desc`
- `POST /api/listings/` – Listing anlegen
- `PATCH /api/listings/{id}/` – Listing aktualisieren
- `DELETE /api/listings/{id}/` – Listing löschen
- `POST /api/listings/{id}/availability/` – Verfügbarkeitszeitraum anlegen
- `GET /api/countries/` – Länder

## Dateien im Überblick

Backend (Django/DRF)
- `backend/listings/models.py` – Country, Listing, ListingImage, Availability
- `backend/listings/serializers.py` – Serializer für Listings, Bilder, Verfügbarkeiten, Länder
- `backend/listings/views.py` – ViewSets (Listings CRUD)
- `backend/airbnb_clone/urls.py` – Router für Listings und Countries

Frontend (React)
- `frontend/src/api.js` – Axios-Client/Funktionen für Listings, Countries, Availability
- `frontend/src/pages/HomePage.js` – Start mit Suche
- `frontend/src/pages/ListingsList.js` – Listenansicht mit Filtern/Aktionen
- `frontend/src/pages/ListingDetail.js` – Detailanzeige
- `frontend/src/pages/ListingForm.js` – Anlegen/Bearbeiten von Listings
- `frontend/src/components/AddAvailabilityModal.js` – Modal für Verfügbarkeiten
- `frontend/src/components/ListingCard.js`, `ListingFilters.js`, `Modal.js` – UI-Bausteine
- `frontend/src/base.css` + komponentenspezifische CSS – Grundstil und Komponenten-Styles

## Kurze Design-Erklärung & Entscheidungen
- Django/DRF für schnelle CRUD-API + browsable API, SQLite als prototypische DB.
- React-SPA mit Axios und eigenen Styles (kein UI-Framework), einfache Filter/Sortierung.
- Verfügbarkeitsfilter („Nur verfügbare“) prüft lückenlose Abdeckung des gewählten Datumsbereichs.
- Bild-URLs werden als FormData-Feld `image_urls` übergeben (mehrere Werte erlaubt).

## Integration
- Frontend ruft direkt die DRF-Endpunkte unter `/api/...` (siehe `frontend/src/api.js`).
- Keine weiteren Services eingebunden; kein Auth, keine Payments, kein Buchungs-Workflow.

## Technologien
- Backend: Python 3, Django 4.2, Django REST Framework, SQLite
- Frontend: React, Axios, React Router, einfache CSS-Styles 

## Abweichungen zur ACD / Nicht implementiert
- Keine Microservices/Cloud-Infra, sondern Monolith mit SQLite.
- Keine Reviews/Like-/Score-Endpunkte, keine Payments, kein Rollenmodell/Auth.
- Kein CDN/WAF/Observability-Stack; kein Kalender-Sync oder iCal.

## Datenbankschema (implementiert)
- `listings_country`: `id`, `name`
- `listings_listing`: `id`, `title`, `description`, `address`, `city`, `price_per_night`, `max_guests`, `property_type`, `rating`, `created_at`, `updated_at`, `country_id`
- `listings_listingimage`: `id`, `image`, `listing_id`
- `listings_availability`: `id`, `start_date`, `end_date`, `is_available`, `listing_id`
