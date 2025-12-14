"""Serializer-Definitionen fuer die Listings-API.

Serializer sind die Uebersetzungsschicht zwischen Django-Models und JSON.
Sie validieren Request-Daten, erzeugen/aktualisieren Model-Instanzen
und definieren, welche Felder in der API sichtbar sind.
"""

from rest_framework import serializers

from .models import Listing, ListingImage, Availability, Country


class ListingImageSerializer(serializers.ModelSerializer):
    """Serialisiert ein einzelnes Bild eines Listings."""

    class Meta:
        model = ListingImage
        fields = ["id", "image"]


class AvailabilitySerializer(serializers.ModelSerializer):
    """Serialisiert Zeitfenster fuer freie oder blockierte Tage."""

    class Meta:
        model = Availability
        fields = ["id", "start_date", "end_date", "is_available"]


class ListingSerializer(serializers.ModelSerializer):
    """Komplette Darstellung eines Listings inklusive verschachtelter Daten."""

    images = ListingImageSerializer(many=True, read_only=True)
    availabilities = AvailabilitySerializer(many=True, read_only=True)
    country = serializers.CharField()

    class Meta:
        model = Listing
        fields = [
            "id",
            "title",
            "description",
            "address",
            "city",
            "country",
            "price_per_night",
            "max_guests",
            "property_type",
            "rating",
            "created_at",
            "updated_at",
            "images",
            "availabilities",
        ]

    def to_representation(self, instance):
        """Zeigt statt der Country-ID den lesbaren Namen im Response an.

        DRF wuerde sonst die PK des Landes liefern. Wir ersetzen sie
        durch ``country.name``, damit das Frontend nichts nachschlagen muss.
        """
        rep = super().to_representation(instance)
        if instance.country:
            rep["country"] = instance.country.name
        return rep

    def create(self, validated_data):
        """Lege Land an oder finde es und speichere danach das Listing.

        Erwartet im Request-Feld ``country`` den Namen des Landes.
        Gibt es das Land noch nicht, wird es automatisch erzeugt.
        """
        country_name = validated_data.pop("country")
        country_obj, _ = Country.objects.get_or_create(name=country_name)
        return Listing.objects.create(country=country_obj, **validated_data)

    def update(self, instance, validated_data):
        """Aktualisiere Land und alle weiteren Felder des Listings.

        Country wird nur gesetzt, wenn es uebergeben wird, ansonsten bleiben
        bestehende Werte erhalten.
        """
        country_name = validated_data.pop("country", None)
        if country_name:
            country_obj, _ = Country.objects.get_or_create(name=country_name)
            instance.country = country_obj

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance


class CountrySerializer(serializers.ModelSerializer):
    """Serialisiert ein Land fuer Dropdowns und Filter."""

    class Meta:
        model = Country
        fields = ["id", "name"]
