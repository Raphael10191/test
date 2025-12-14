import React from 'react';
import { FaEye, FaEdit, FaTrash, FaStar } from 'react-icons/fa';
import './ListingCard.css';

/**
 * Zeigt ein einzelnes Listing in der Kartenansicht.
 * Enthaltene Infos:
 * - erstes Bild (oder Platzhalter),
 * - Titel, Ort, Land, Typ, Rating,
 * - Preis pro Nacht.
 * Aktionen:
 * - Details ansehen (immer),
 * - bei isAdmin: bearbeiten, Verfuegbarkeit pflegen, loeschen.
 */
const ListingCard = ({
  listing,
  showTotalPrice = false, // bleibt fuer spaetere Erweiterungen
  isAdmin = false,
  onDetails,
  onEdit,
  onDelete,
  onAddAvailability,
}) => (
  // Karte mit Listing-Infos und optionalen Admin-Aktionen
  <div className="card">
    {/* Titelbild oder Platzhalter */}
    {listing.images && listing.images.length > 0 ? (
      <img src={listing.images[0].image} alt={listing.title} />
    ) : (
      <div
        style={{
          height: '220px',
          backgroundColor: '#f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#999',
          fontSize: '0.9rem',
        }}
      >
        Kein Bild
      </div>
    )}

    <div className="card-content">
      <div className="card-title">{listing.title}</div>
      <div className="card-meta">
        {listing.city}, {listing.country}
      </div>

      {/* Typ, Rating etc. */}
      <div style={{ fontSize: '0.875rem', color: 'var(--color-muted)', marginBottom: '0.3rem' }}>
        {listing.property_type}
        {listing.rating > 0 && (
          <>
            {' \u00b7 '}
            <FaStar color="#f5a623" style={{ verticalAlign: 'middle' }} /> {listing.rating.toFixed(1)}
          </>
        )}
      </div>

      <div style={{ marginBottom: '0.25rem' }}>
        <strong>EUR {listing.price_per_night}</strong> / Nacht
      </div>

      {/* Aktionen: immer Details, bei Admin zusaetzlich Edit/Zeiten/Loeschen */}
      <div className="card-actions">
        <button className="secondary" onClick={onDetails}>
          <FaEye /> Details
        </button>
        {isAdmin && (
          <>
            <button className="secondary" onClick={onEdit}>
              <FaEdit /> Bearbeiten
            </button>
            {onAddAvailability && (
              <button className="secondary" onClick={onAddAvailability}>
                <FaEdit style={{ transform: 'rotate(90deg)' }} /> Zeiten
              </button>
            )}
            <button className="delete" onClick={onDelete}>
              <FaTrash /> Loeschen
            </button>
          </>
        )}
      </div>
    </div>
  </div>
);

export default ListingCard;
