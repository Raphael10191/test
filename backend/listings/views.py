"""REST-ViewSets fuer Listings, Bilder, Verfuegbarkeiten und Laender."""

from datetime import timedelta

from django.db.models import Prefetch
from django.utils.dateparse import parse_date
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from .models import Availability, Listing, ListingImage, Country
from .serializers import (
    AvailabilitySerializer,
    ListingSerializer,
    CountrySerializer,
)


class ListingViewSet(viewsets.ModelViewSet):
    """CRUD-API fuer Listings inkl. Bilder- und Verfuegbarkeitslogik."""

    queryset = Listing.objects.all()
    serializer_class = ListingSerializer
    parser_classes = [FormParser, JSONParser, MultiPartParser]

    def get_queryset(self):
        """Zieht Bilder und Verfuegbarkeiten per Prefetch in einem Query."""
        return Listing.objects.prefetch_related(
            Prefetch("images"),
            Prefetch("availabilities"),
        )

    def list(self, request, *args, **kwargs):
        """Listet Listings mit Filter-, Sortier- und Verfuegbarkeitspruefung."""
        queryset = list(self.get_queryset())

        # Basis-Filter auf Stadt und Land (case-insensitive).
        # Dies geschieht hier in Python-Liste, weil wir Prefetch nutzen
        # und spaeter weitere Python-Filter anwenden (Verfuegbarkeit).
        city = request.query_params.get("city")
        country = request.query_params.get("country")
        if city:
            queryset = [l for l in queryset if l.city.lower() == city.lower()]
        if country:
            queryset = [
                l
                for l in queryset
                if l.country and l.country.name.lower() == country.lower()
            ]

        # Sortier- und Verfuegbarkeitsparameter auslesen.
        # start_date/end_date erlauben spaeter die Verfuegbarkeitspruefung.
        sort_by = request.query_params.get("sort_by")
        order = request.query_params.get("order", "asc").lower()
        reverse = order == "desc"
        start_date_str = request.query_params.get("start_date")
        end_date_str = request.query_params.get("end_date")
        available_only_param = request.query_params.get("available_only")
        available_only = str(available_only_param).lower() == "true"
        start_date = parse_date(start_date_str) if start_date_str else None
        end_date = parse_date(end_date_str) if end_date_str else None

        # Wenn ein Zeitraum gesetzt ist und nur freie Unterkuenfte gewuenscht sind,
        # pruefen wir, ob jeder Tag im Intervall abgedeckt und frei ist.
        if start_date and end_date:
            if available_only:

                def is_fully_available(obj):
                    """Prueft Tag fuer Tag, ob der Zeitraum vollstaendig frei ist."""
                    current = start_date
                    while current <= end_date:
                        covered = False
                        for avail in obj.availabilities.all():
                            # Liegt der Tag innerhalb eines Verfuegbarkeitsfensters?
                            if avail.start_date <= current <= avail.end_date:
                                if not avail.is_available:
                                    # Ist es blockiert -> Listing raus
                                    return False
                                covered = True
                                break
                        if not covered:
                            # Kein passendes Zeitfenster gefunden -> ebenfalls raus
                            return False
                        current += timedelta(days=1)
                    return True

                queryset = [l for l in queryset if is_fully_available(l)]

        # Preis-Sortierung optional anwenden
        if sort_by == "price":
            queryset.sort(key=lambda x: x.price_per_night, reverse=reverse)

        # Pagination von DRF nutzen, damit die Response konsistent bleibt.
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(
                page,
                many=True,
                context={
                    "request": request,
                    "start_date": start_date,
                    "end_date": end_date,
                },
            )
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(
            queryset,
            many=True,
            context={"request": request, "start_date": start_date, "end_date": end_date},
        )
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        """Erstellt ein neues Listing und verknuepft uebergebene Bild-URLs."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        listing = serializer.save()

        # Bild-URLs koennen als mehrfaches Feld oder komma-/zeilen-getrennt kommen
        image_urls = (
            request.data.getlist("image_urls") if hasattr(request.data, "getlist") else []
        )
        if not image_urls and request.data.get("image_urls"):
            image_urls = [
                u.strip() for u in str(request.data.get("image_urls")).split(",") if u.strip()
            ]
        if not image_urls:
            return Response({"detail": "image_urls erforderlich"}, status=status.HTTP_400_BAD_REQUEST)

        # Fuer jede valide URL wird ein ListingImage-Datensatz angelegt
        for url in image_urls:
            ListingImage.objects.create(listing=listing, image=url)
        return Response(self.get_serializer(listing).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        """Aktualisiert ein Listing und ersetzt bei Bedarf die Bilderliste."""
        partial = kwargs.pop("partial", False)
        instance = self.get_object()

        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        listing = serializer.save()

        # Falls neue Bild-URLs geliefert werden, alte entfernen und neu anlegen.
        # Dadurch wird die Bildliste immer vollstaendig ersetzt.
        image_urls = (
            request.data.getlist("image_urls") if hasattr(request.data, "getlist") else []
        )
        if not image_urls and request.data.get("image_urls") is not None:
            image_urls = [
                u.strip() for u in str(request.data.get("image_urls")).split(",") if u.strip()
            ]
        if image_urls:
            listing.images.all().delete()
            for url in image_urls:
                ListingImage.objects.create(listing=listing, image=url)

        return Response(self.get_serializer(listing).data)

    @action(detail=True, methods=["post"])
    def availability(self, request, pk=None):
        """Fuegt dem Listing einen Verfuegbarkeitszeitraum hinzu."""
        listing = self.get_object()
        serializer = AvailabilitySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        start = serializer.validated_data["start_date"]
        end = serializer.validated_data["end_date"]
        is_available = serializer.validated_data.get("is_available", True)

        # Zeitraum-Validierung und einfache Ueberlappungspruefung
        if start > end:
            return Response(
                {"detail": "Startdatum darf nicht nach dem Enddatum liegen."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        for avail in listing.availabilities.all():
            # Nur gleiche Status-Fenster pruefen (frei mit frei, blockiert mit blockiert)
            if avail.is_available == is_available:
                # Kein Konflikt, wenn der neue Zeitraum komplett vor oder hinter dem bestehenden liegt
                if not (end < avail.start_date or start > avail.end_date):
                    return Response(
                        {"detail": "Zeitraum ueberlappt mit bestehender Verfuegbarkeit."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

        availability = serializer.save(listing=listing)
        return Response(
            AvailabilitySerializer(availability).data,
            status=status.HTTP_201_CREATED,
        )


class CountryViewSet(viewsets.ReadOnlyModelViewSet):
    """Nur-Lese-Endpoints fuer Laender (Dropdown/Filter)."""

    queryset = Country.objects.all().order_by("name")
    serializer_class = CountrySerializer
