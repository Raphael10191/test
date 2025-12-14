# Super-einfache Doku (Backend + Frontend)

Dies ist eine Schritt-fuer-Schritt-Erklaerung auf sehr einfachem Niveau. Ziel: Du verstehst, was jede Komponente tut, warum sie existiert und wie alles zusammenspielt. Keine Vorkenntnisse noetig.

---

## Worum geht es?
- Eine kleine Airbnb-Clone-App.
- Backend: Django + Django REST Framework (DRF) liefert eine JSON-API.
- Frontend: React-App holt Daten von der API und zeigt sie als Web-UI.
- Datenbank: SQLite (Datei `backend/db.sqlite3`).

---

## Der schnelle grobe Ablauf (vom User-Klick bis Datenbank)
1) Nutzer oeffnet die React-Webseite (Frontend).
2) Frontend ruft per HTTP (Axios) die API auf, z. B. `GET /api/listings/`.
3) Django/DRF verarbeitet den Request und holt Daten aus der Datenbank.
4) DRF gibt JSON zurueck (Liste, Detail, Erfolg/Fehler).
5) Frontend zeigt die Daten an oder meldet einen Fehler.

---

## Backend ganz langsam erklaert
- Einstieg: `backend/manage.py` startet Befehle wie `runserver` oder `migrate`.
- Projekt-Einstellungen: `backend/airbnb_clone/settings.py`
  - Schaltet Apps (DRF, corsheaders, listings) an.
  - Konfiguriert DB (SQLite), CORS (wer darf zugreifen), Parser/Renderer.
  - Definiert statische Pfade und Media (fuer Bilder-URLs).
- URL-Routing: `backend/airbnb_clone/urls.py`
  - `/admin/` (Django-Admin)
  - `/api/listings/` (Listings CRUD + Bilder + Verfuegbarkeiten)
  - `/api/countries/` (Liste der Laender, read-only)
- WSGI: `backend/airbnb_clone/wsgi.py`
  - Einstieg fuer Produktionsserver (z. B. Gunicorn). Lokal kaum wichtig.

### Datenmodell (Datei `backend/listings/models.py`)
- `Country`: nur der Name eines Landes. Ein Land kann viele Listings haben.
- `Listing`: die Unterkunft selbst (Titel, Beschreibung, Adresse, Stadt, Land, Preis/Nacht, max. Gaeste, Typ, Rating).
- `ListingImage`: speichert eine Bild-URL fuer ein Listing.
- `Availability`: speichert Zeitraeume, in denen ein Listing frei oder blockiert ist (Start- und Enddatum + Flag `is_available`).

#### Warum diese Entscheidungen?
- Land als eigenes Model: ermoeglicht einfache Liste fuer Dropdown, vermeidet Tippfehler (oder legt neues Land an, falls nicht vorhanden).
- Bild-URL statt Upload: spart File-Handling, reduziert Komplexitaet. URLs koennen z. B. aus CDN/Unsplash kommen.
- Availability hat Start/Ende + Flag: einfaches Modell fuer freie/blockierte Zeitraeume; ausreichend fuer Basisfilter.
- `on_delete=PROTECT` bei Country: verhindert versehentliches Loeschen eines Landes mit aktiven Listings.
- `on_delete=CASCADE` bei ListingImage/Availability: Daten sollen mit dem Listing verschwinden.

### API-Serialisierung (Datei `backend/listings/serializers.py`)
- Uebersetzt zwischen Django-Models und JSON:
  - `ListingImageSerializer`
  - `AvailabilitySerializer`
  - `ListingSerializer` (holt Land als Namen, nicht als ID; legt Land an, falls es nicht existiert)
  - `CountrySerializer`

#### Warum so?
- DRF ModelSerializer spart Boilerplate.
- `ListingSerializer.to_representation`: ersetzt Country-ID durch Namen => Frontend muss nicht nachladen.
- `create/update`: nehmen Country-Text entgegen, sorgen selbst fuer `get_or_create` => Formular bleibt simpel.

### API-Logik (Datei `backend/listings/views.py`)
- `ListingViewSet`:
  - `list`: Filter (city, country, available_only, start_date, end_date), Sortierung nach Preis, Pagination.
  - `create`: legt Listing an, erwartet Bild-URLs als Mehrfach-Feld oder kommagetrennt.
  - `update`: PATCH/PATCH partial; kann Bilderliste ersetzen.
  - `availability`: POST auf `/api/listings/{id}/availability/` legt ein Verfuegbarkeitsfenster an (prueft Ueberlappung und Start<=Ende).
- `CountryViewSet`: nur lesen, sortiert nach Name.

#### Warum die Filter-Logik in Python?
- Prefetch holt Bilder/Verfuegbarkeiten in einem Rutsch; danach einfache Python-Filter fuer Verfuegbarkeit (Tag-fuer-Tag-Pruefung).
- Sortierung nach Preis per Python-`sort`, weil die Liste schon im Speicher ist. Bei vielen Datensaetzen sollte man auf DB-Filter/SORT umstellen.

#### Validierungen und Ecken
- `availability`: Start darf nicht nach Ende sein, gleiche Statusfenster duerfen sich nicht ueberlappen.
- `create/update`: verlangen mindestens eine Bild-URL, sonst 400.
- Country-Matching ist case-insensitive im Filter (`country.lower()`).
- `available_only` braucht Start+Ende, sonst ergibt die Pruefung wenig Sinn (Frontend prueft das vorab).

### Typische API-Endpunkte
- `GET /api/listings/`          -> Liste aller Listings (mit optionalen Parametern).
- `POST /api/listings/`         -> Neues Listing anlegen (FormData).
- `PATCH /api/listings/{id}/`   -> Listing aendern (FormData).
- `DELETE /api/listings/{id}/`  -> Listing loeschen.
- `POST /api/listings/{id}/availability/` -> Verfuegbarkeit anlegen.
- `GET /api/countries/`         -> Alle Laender.

### Wie starte ich das Backend?
```bash
cd backend
python manage.py runserver 8000
```
- API liegt danach unter `http://localhost:8000/api/`.
- DB ist `db.sqlite3` im Backend-Ordner.

---

## Frontend ganz langsam erklaert
- Einstieg: `frontend/src/index.js` rendert React in `#root` und aktiviert Routing.
- Hauptkomponente: `frontend/src/App.js` mit Header + Routes.
  - `/`             -> `HomePage`
  - `/listings`     -> `ListingsList` (Filter + Karten)
  - `/listings/new` -> `ListingForm` (neu anlegen)
  - `/listings/:id` -> `ListingDetail`
  - `/listings/:id/edit` -> `ListingForm` (bearbeiten)
- API-Client: `frontend/src/api.js`
  - Nutzt Axios, Basis-URL aus `.env` oder Default `http://localhost:8000/api`.
  - Kleine Helpers: `getListings`, `getListingDetail`, `createListing`, `updateListing`, `deleteListing`, `createAvailability`, `getCountries`.

### Seiten (Pages)
- `HomePage`: Startseite mit kleinem Suchformular; baut Query-String und leitet auf `/listings`.
- `ListingsList`: Liste aller Listings, Filter (Datum, Land, Stadt, Preis-Sortierung, nur verfuegbare), Admin-Aktionen (Edit, Delete, Availability-Modal).
- `ListingDetail`: zeigt ein Listing mit Hauptbild, Galerie, Adresse, Typ, Rating, Preis, Verfuegbarkeiten; Button zum Bearbeiten.
- `ListingForm`: Formular fuer neu/bearbeiten; laedt Laender, bei edit laedt vorhandenes Listing; sendet FormData (mehrere image_urls erlaubt).

### Komponenten (UI-Bausteine)
- `ListingCard`: Karte fuer ein Listing (Bild, Titel, Ort, Typ, Rating, Preis, Buttons).
- `ListingFilters`: Filterleiste fuer Datum, Land, Stadt, Sortierung, nur verfuegbare.
- `AddAvailabilityModal`: kleines Modal, um Start/Ende + frei/blockiert zu setzen und per API zu speichern.
- `Modal`: generisches Overlay/Portal mit Close-Button.
- Styles: `base.css` (Grundfarben, Buttons, Inputs), sowie komponentenspezifische CSS in `frontend/src/components/*.css`.

### Frontend-Entscheidungen
- Eigenes CSS statt Framework: volle Kontrolle, wenig Abhaengigkeiten.
- FormData fuer Listings: erlaubt Mehrfach-Feld `image_urls` ohne JSON-Spezialbehandlung.
- Country als Textwert: passt zum Backend-Serializer (der wandelt in Model um).
- Filter-State spiegelt sich in der URL: User kann Links teilen, Reload behaelt Filter.

### Datenfluss im Frontend (Beispiel "Liste filtern")
1) Nutzer setzt Filter in `ListingFilters`.
2) `ListingsList` haelt den Filter-State und prueft Datum-Validierung.
3) Filters werden in URL-Query geschrieben und an `getListings` uebergeben.
4) API liefert gefilterte Liste, React rendert Karten mit `ListingCard`.

### Datenfluss "Verfuegbarkeit anlegen"
1) Admin klickt "Zeiten" auf einer Karte.
2) `AddAvailabilityModal` oeffnet, Nutzer traegt Start/Ende und frei/blockiert ein.
3) POST zu `/api/listings/{id}/availability/`.
4) Erfolgreich -> Modal zu, Liste neu laden.

### Wie starte ich das Frontend?
```bash
cd frontend
npm install
npm start
```
- Laeuft per Default auf `http://localhost:3000`.
- Greift auf API unter `http://localhost:8000/api` zu (anpassbar via `.env`).

---

## Wichtigste Dateien im Schnelldurchlauf
Backend:
- `backend/manage.py`                    -> Startpunkt fuer CLI-Befehle.
- `backend/airbnb_clone/settings.py`     -> Konfiguration (Apps, DB, CORS, Parser).
- `backend/airbnb_clone/urls.py`         -> Routes fuer Admin + API.
- `backend/airbnb_clone/wsgi.py`         -> WSGI-Einstieg (Prod).
- `backend/listings/models.py`           -> Datenbank-Modelle (Country, Listing, ListingImage, Availability).
- `backend/listings/serializers.py`      -> JSON <-> Model Uebersetzung + Validierung.
- `backend/listings/views.py`            -> API-Logik (CRUD, Filter, Verfuegbarkeit).

Frontend:
- `frontend/src/index.js`                -> React-Startpunkt + Router.
- `frontend/src/App.js`                  -> Header + Route-Definitionen.
- `frontend/src/api.js`                  -> Axios-Client + API-Helper.
- `frontend/src/pages/HomePage.js`       -> Landing + Suchformular.
- `frontend/src/pages/ListingsList.js`   -> Listenansicht, Filter, Admin-Aktionen.
- `frontend/src/pages/ListingDetail.js`  -> Detailanzeige.
- `frontend/src/pages/ListingForm.js`    -> Anlegen/Bearbeiten.
- `frontend/src/components/ListingCard.js`       -> Karten-UI.
- `frontend/src/components/ListingFilters.js`    -> Filter-UI.
- `frontend/src/components/AddAvailabilityModal.js` -> Verfuegbarkeit anlegen.
- `frontend/src/components/Modal.js`     -> Generisches Modal.
- `frontend/src/base.css` + component CSS -> Styling.

---

## Was muss ich mir merken? (Kurzfassung)
- Backend liefert JSON unter `/api/`.
- Wichtige Tabellen: Country, Listing, ListingImage, Availability.
- Frontend holt alles ueber `api.js` und zeigt es mit React-Komponenten an.
- Filter und Verfuegbarkeitslogik sitzen im Backend (Python) und werden im Frontend nur angestoßen.
- Bild-URLs werden als Text uebergeben (keine Datei-Uploads).

---

## Noch tiefer: Was passiert in jedem wichtigen Code-Abschnitt?

### Backend-Dateien im Detail
- `settings.py`: schaltet DRF-PARSER (JSON, Form, MultiPart) frei, damit sowohl normale JSON-Requests als auch FormData (mit mehrfachen `image_urls`) akzeptiert werden. CORS erlaubt localhost:3000 fuer Frontend. DEBUG=True fuer Dev.
- `urls.py`: registriert die beiden ViewSets beim DRF-Router, damit Standard-CRUD-Routen automatisch entstehen (list, retrieve, create, update, partial_update, destroy).
- `models.py`:
  - `Listing` hat DecimalField fuer Preis (2 Nachkommastellen), Float fuer Rating (kein Validierungsbereich, wird aber im Formular begrenzt).
  - `Availability` hat `verbose_name_plural` fuer schoene Anzeige im Admin.
  - `__str__`-Methoden geben lesbare Strings zurueck (hilft im Admin/Debug).
- `serializers.py`:
  - `country = serializers.CharField()` macht Country zu einem einfachen Textfeld im Request/Response.
  - `to_representation`: erspart Frontend einen weiteren Request oder Mapping.
  - `create/update`: nutzen `get_or_create`, dadurch idempotent fuer Laender.
- `views.py` (Kernlogik):
  - `get_queryset`: Prefetch von `images` und `availabilities`, spart DB-Queries.
  - `list`: Filter/Sort:
    - Stadt/Land: case-insensitive Vergleich.
    - Verfuegbar nur dann, wenn jeder Tag im Intervall abgedeckt und `is_available=True` ist (Tag-fuer-Tag-Schleife).
    - Preis-Sortierung einfach in Python.
    - Pagination: nutzt DRF-Pagination, falls eingestellt (sonst einfach Liste).
  - `create/update`: Bild-URLs koennen als Liste (`getlist`) oder als kommaseparierter String kommen; falls keine URLs -> 400.
  - `availability`-Action: lehnt ab, wenn Start>Ende oder ueberlappender Zeitraum mit gleichem Status.

### Frontend-Dateien im Detail
- `api.js`: zentrale Axios-Instanz; jede Funktion gibt direkt `response.data` zurueck (kein weiteres Wrapping).
- `index.js`: React.StrictMode hilft beim Aufspueren von potenziellen Problemen (Side-Effects etc.).
- `App.js`: Sticky Header, einfache Navbar, Routes definieren alle Seiten.
- `HomePage.js`: baut Query-String aus Formularwerten und navigiert auf `/listings`. Kein API-Call hier, nur Weiterleitung.
- `ListingsList.js`:
  - State fuer Filter, Listings, Countries, Ladezustand, Fehlermeldungen.
  - Liest bei Mount vorhandene URL-Parameter ein und setzt sie in den Filter-State.
  - `fetchListings`: entfernt leere Werte, setzt `available_only` auf true wenn Checkbox an, ruft API.
  - Validierung: Start<=Ende, und fuer "nur verfuegbare" muessen beide Daten gesetzt sein.
  - Delete: bestaetigt per window.confirm, aktualisiert Liste lokal.
  - Availability-Modal: oeffnet mit der ID, schliesst und refresht Liste nach Erfolg.
- `ListingDetail.js`: holt Detaildaten beim Laden oder wenn sich die ID aendert; zeigt Galerie und Verfuegbarkeitsliste.
- `ListingForm.js`:
  - Laedt Laender; wenn editMode, laedt bestehendes Listing und fuellt Felder (inkl. join der Bild-URLs mit Zeilenumbruch).
  - Baut FormData; Bild-URLs werden aufgesplittet (Zeilenumbruch oder Komma) und einzeln angehaengt.
  - Nach Create -> gehe zu neuer Detailseite; nach Update -> gehe zur Detailseite der ID.
- `AddAvailabilityModal.js`: validiert lokal (Start/Ende gesetzt, Start<=Ende) und ruft API; setzt Formular zurueck, schliesst Modal, triggert optionales Reload.
- `ListingCard.js`: zeigt erste Bild-URL oder Platzhalter; Admin-Buttons fuer Edit/Delete/Zeiten.
- `ListingFilters.js`: kontrolliertes Formular; Option "Nur verfuegbare" ist Checkbox; Laender kommen aus API.
- `Modal.js`: Portal in `document.body`, sperrt Scroll bei offenem Modal.
- CSS:
  - `base.css`: Design-Tokens (Farben, Abstaende), Resets, Button-/Input-Styles.
  - Komponenten-CSS: Layout-Grids fuer Karten/Filter/Galerie, Modal-Overlay, etc.

### Entscheidungs-Notizen
- Keine Auth: alles offen, weil Demo/Pruefungsfall.
- Keine Datei-Uploads: reduziert Infrastruktur; URLs reichen zum Anzeigen.
- Prefetch statt Select_related: weil Bilder/Verfuegbarkeiten 1:n sind (Listen).
- Frontend-State ohne Redux/Zustandslib: kleine App, React State + Hooks genügen.
- Query-String Sync: ermoeglicht Teilen/Reload ohne Verlust der Filter.

---

## Kleine FAQ
- **Warum SQLite?** Einfach fuer lokalen Start, kein Setup noetig.
- **Wie aendere ich die API-URL im Frontend?** Env-Variable `REACT_APP_API_BASE_URL`.
- **Wie fuege ich ein neues Land hinzu?** Nicht noetig: Beim Anlegen/Updaten eines Listings wird das Land automatisch erstellt, wenn es nicht existiert.
- **Wie verhindere ich Ueberlappung bei Verfuegbarkeiten?** Macht das Backend: gleiche Statusfenster duerfen sich nicht schneiden.

---

## Minimal-Start in 3 Befehlen
```bash
cd backend && python manage.py runserver 8000
# Neues Terminal:
cd frontend && npm install && npm start
```
Dann im Browser `http://localhost:3000` oeffnen. Listings anlegen, Bilder-URLs eintragen, Verfuegbarkeiten setzen, fertig.
