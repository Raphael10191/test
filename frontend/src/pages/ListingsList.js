import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import { getListings, deleteListing, getCountries } from '../api';
import AddAvailabilityModal from '../components/AddAvailabilityModal';
import ListingCard from '../components/ListingCard';
import ListingFilters from '../components/ListingFilters';
import '../components/ListingsList.css';

// Standardwerte fuer alle Filterfelder
const defaults = {
  start_date: '',
  end_date: '',
  sort_by: '',
  order: 'asc',
  available_only: false,
  country: '',
  city: '',
};

/**
 * Seite fuer die Liste aller Listings mit Filtern.
 * - Filter werden im State gehalten und in der URL gespiegelt (Query-String).
 * - Beim Laden werden vorhandene Query-Parameter eingelesen und gesetzt.
 * - Delete, Edit, Detail, Verfuegbarkeit (Modal) sind hier gebuendelt.
 */
const ListingsList = ({ isAdmin = true }) => {
  const [filters, setFilters] = useState(defaults);
  const [listings, setListings] = useState([]);
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');
  const [isAddAvailOpen, setIsAddAvailOpen] = useState(false);
  const [availabilityListingId, setAvailabilityListingId] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Laedt Listings auf Basis der aktuellen Filter
  const fetchListings = async (override = {}) => {
    const params = { ...filters, ...override };
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== false && v !== null)
    );
    if (params.available_only) cleaned.available_only = true;

    setLoading(true);
    setError('');
    try {
      const data = await getListings(cleaned);
      setListings(data);
    } catch {
      setError('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Filter aus der URL uebernehmen und Stammdaten laden
    const initial = { ...defaults };
    searchParams.forEach((value, key) => {
      if (key in initial) initial[key] = key === 'available_only' ? value === 'true' : value;
    });
    setFilters(initial);
    fetchListings(initial);
    getCountries().then(setCountries).catch(() => {});
  }, []);

  // Handhabt Eingabe bei Filterfeldern
  const onFilterChange = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const onFilterSubmit = (e) => {
    e.preventDefault();

    // Grundvalidierung fuer Datumslogik
    if (filters.start_date && filters.end_date && filters.start_date > filters.end_date) {
      setFilterError('Start darf nicht nach Ende liegen.');
      return;
    }
    if (filters.available_only && (!filters.start_date || !filters.end_date)) {
      setFilterError('Fuer "Nur verfuegbare" bitte Start- und Enddatum setzen.');
      return;
    }

    setFilterError('');

    // Filter in URL abbilden, damit Zustand shareable ist
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.append(k, v.toString());
    });
    navigate(`/listings?${params.toString()}`);
    fetchListings();
  };

  const handleDelete = async (id) => {
    // Entfernt ein Listing nach Bestaetigung
    if (!window.confirm('Listing wirklich loeschen?')) return;
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((item) => item.id !== id));
    } catch {
      alert('Delete fehlgeschlagen');
    }
  };

  const openAddAvailability = (id) => {
    // Oeffnet das Modal fuer Verfuegbarkeiten
    setAvailabilityListingId(id);
    setIsAddAvailOpen(true);
  };

  const closeAddAvailability = () => {
    setIsAddAvailOpen(false);
    setAvailabilityListingId(null);
  };

  // Wenn beide Daten gesetzt sind, kann das UI spaeter Gesamtpreise berechnen
  const showTotal = filters.start_date && filters.end_date;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2rem' }}>
        <h2 style={{ margin: 0 }}>Unterkuenfte</h2>
        {isAdmin && (
          <Link to="/listings/new">
            <button className="primary" style={{ display: 'flex', alignItems: 'center' }}>
              <FaPlus /> Inserat erstellen
            </button>
          </Link>
        )}
      </div>

      {/* Filterbereich */}
      <ListingFilters
        filters={filters}
        countries={countries}
        onChange={onFilterChange}
        onSubmit={onFilterSubmit}
      />
      {filterError && <p style={{ color: '#d63d3d', marginTop: '-0.5rem' }}>{filterError}</p>}

      {/* Ergebnisliste */}
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div className="listings-grid" style={{ marginTop: '1rem' }}>
          {listings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              showTotalPrice={showTotal}
              isAdmin={isAdmin}
              onDetails={() => navigate(`/listings/${listing.id}`)}
              onEdit={() => navigate(`/listings/${listing.id}/edit`)}
              onAddAvailability={() => openAddAvailability(listing.id)}
              onDelete={() => handleDelete(listing.id)}
            />
          ))}
        </div>
      )}

      {/* Modal fuer Verfuegbarkeit */}
      <AddAvailabilityModal
        isOpen={isAddAvailOpen}
        onClose={closeAddAvailability}
        listingId={availabilityListingId}
        onAdded={() => fetchListings()}
      />
    </div>
  );
};

export default ListingsList;
