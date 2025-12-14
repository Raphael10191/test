"""Django-Modelle fuer Listings, Laender, Bilder und Verfuegbarkeiten."""

from django.db import models


class Country(models.Model):
    """Verwaltet ein Land, um Listings eindeutig zuzuordnen."""

    name = models.CharField(max_length=100, unique=True)

    def __str__(self) -> str:
        # Lesbare Darstellung, z. B. fuer Admin und Debugging
        return self.name


class Listing(models.Model):
    """Zentrales Listing-Modell mit Stammdaten und Preisen."""

    # Kerninformationen einer Unterkunft (Titel, Kurztext, Adresse, Ort, Land)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    address = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    # PROTECT: Land kann nicht geloescht werden, wenn noch Listings darauf zeigen
    country = models.ForeignKey(Country, related_name="listings", on_delete=models.PROTECT)

    # Pricing und Kapazitaet (Grundlage fuer Filter/Suchlogik)
    price_per_night = models.DecimalField(max_digits=10, decimal_places=2)
    max_guests = models.PositiveIntegerField()
    property_type = models.CharField(max_length=50, default="Apartment")
    rating = models.FloatField(default=0.0)

    # Timestamps fuer Historie (auto_now*_True setzt sie automatisch)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"{self.title} ({self.city}, {self.country})"


class ListingImage(models.Model):
    """Speichert Bild-URLs, die zu einem Listing gehoeren."""

    # CASCADE: Wenn ein Listing geloescht wird, fallen Bilder mit
    listing = models.ForeignKey(Listing, related_name="images", on_delete=models.CASCADE)
    # Wir speichern nur die URL, kein physisches File-Handling
    image = models.URLField()

    def __str__(self) -> str:
        return f"Image for {self.listing.title}"


class Availability(models.Model):
    """Zeitraeume, in denen ein Listing frei oder blockiert ist."""

    # CASCADE: Verfuegbarkeitsfenster gehoeren fest zum Listing
    listing = models.ForeignKey(Listing, related_name="availabilities", on_delete=models.CASCADE)
    start_date = models.DateField()
    end_date = models.DateField()
    is_available = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "Availabilities"

    def __str__(self) -> str:
        status = "available" if self.is_available else "blocked"
        return f"{self.listing.title}: {self.start_date} - {self.end_date} ({status})"
