import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaStar, FaEdit } from 'react-icons/fa';
import { getListingDetail } from '../api';
import '../components/ListingDetail.css';

/**
 * Detailseite fuer ein einzelnes Listing.
 * Aufgaben:
 * - Lade die Daten per API anhand der ID aus der URL.
 * - Zeige Hauptbild, Adresse, Typ, Rating, Beschreibung, Preis.
 * - Zeige alle Bilder und alle Verfuegbarkeitsfenster.
 * - Erlaube einen Klick zum Bearbeiten (Navigationsbutton).
 */
const ListingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [message, setMessage] = useState('');

  // Laedt die Detaildaten fuer ein Listing
  const loadListing = async () => {
    try {
      const data = await getListingDetail(id);
      setListing(data);
    } catch (err) {
      setMessage('Failed to load listing');
    }
  };

  // Neuladen, wenn sich die ID aus der URL aendert
  useEffect(() => {
    loadListing();
  }, [id]);

  if (!listing) return <p>Loading...</p>;

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Hero-Bild oder Platzhalter */}
      {listing.images && listing.images.length > 0 ? (
        <img
          src={listing.images[0].image}
          alt={listing.title}
          style={{ width: '100%', height: '300px', objectFit: 'cover' }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '300px',
            backgroundColor: '#eee',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#666',
          }}
        >
          Kein Bild
        </div>
      )}

      <div className="card-content">
        <h2 style={{ marginTop: 0 }}>{listing.title}</h2>
        <p style={{ margin: '0.25rem 0', color: 'var(--color-muted)' }}>
          {listing.address}, {listing.city}, {listing.country}
        </p>
        <p style={{ margin: '0.25rem 0', color: 'var(--color-muted)', fontSize: '0.9rem' }}>
          {listing.property_type}
          {listing.rating > 0 && (
            <>
              {' \u00b7 '}
              <FaStar color="#f5a623" style={{ verticalAlign: 'middle' }} /> {listing.rating.toFixed(1)}
            </>
          )}
        </p>
        <p style={{ marginTop: '0.5rem' }}>{listing.description}</p>
        <p style={{ marginTop: '0.5rem' }}>
          <strong>Preis pro Nacht:</strong> EUR {listing.price_per_night}
        </p>

        {/* Bild-Galerie */}
        <h3>Bilder</h3>
        {listing.images && listing.images.length > 0 ? (
          <div
            className="images-grid"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.5rem' }}
          >
            {listing.images.map((img) => (
              <div key={img.id} className="image-container" style={{ position: 'relative' }}>
                <img
                  src={img.image}
                  alt="Listing"
                  style={{ width: '100%', height: '80px', objectFit: 'cover', borderRadius: 'var(--border-radius)' }}
                />
              </div>
            ))}
          </div>
        ) : (
          <p>Keine Bilder vorhanden</p>
        )}

        {/* Verfuegbarkeit als Liste */}
        <h3 style={{ marginTop: '1.5rem' }}>Verfuegbarkeit</h3>
        {listing.availabilities && listing.availabilities.length > 0 ? (
          <ul style={{ paddingLeft: '1rem' }}>
            {listing.availabilities.map((avail) => (
              <li key={avail.id} style={{ marginBottom: '0.25rem' }}>
                {avail.start_date} - {avail.end_date} ({avail.is_available ? 'frei' : 'blockiert'})
              </li>
            ))}
          </ul>
        ) : (
          <p>Keine Verfuegbarkeit definiert</p>
        )}

        {message && <p style={{ color: '#d63d3d' }}>{message}</p>}

        {/* Bearbeiten-Button */}
        <div style={{ marginTop: '1.5rem' }}>
          <button className="secondary" type="button" onClick={() => navigate(`/listings/${id}/edit`)}>
            <FaEdit /> Bearbeiten
          </button>
        </div>
      </div>
    </div>
  );
};

export default ListingDetail;
