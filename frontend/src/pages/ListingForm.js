import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createListing, getListingDetail, updateListing, getCountries } from '../api';
import Modal from '../components/Modal';

/**
 * Formular fuer Erstellen und Bearbeiten von Listings.
 * - editMode=false: neues Listing, nach Erfolg zur Detailseite des neuen Eintrags.
 * - editMode=true: vorhandenes Listing laden, Felder vorausfuellen, PATCH senden.
 * Das Formular arbeitet mit FormData, damit mehrere image_urls sauber uebertragen werden.
 */

// Auswahl fuer den Unterkunftstyp
const propertyTypes = ['Apartment', 'House', 'Villa', 'Studio', 'Cabin', 'Penthouse', 'B&B', 'Townhouse', 'Chalet'];

// Leeres Formular-Template
const emptyForm = {
  title: '',
  description: '',
  address: '',
  city: '',
  country: '',
  price_per_night: '',
  max_guests: '',
  property_type: '',
  rating: '',
  image_urls: '',
};

const ListingForm = ({ editMode = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [form, setForm] = useState(emptyForm);
  const [countries, setCountries] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Laender laden und ggf. bestehendes Listing befuellen.
    // Alles in einem Effekt, damit beim ersten Render alles bereitsteht.
    const load = async () => {
      try {
        const countryData = await getCountries();
        setCountries(countryData);

        if (editMode && id) {
          const data = await getListingDetail(id);
          setForm({
            ...emptyForm,
            ...data,
            property_type: data.property_type || '',
            rating: data.rating || '',
            image_urls: (data.images || []).map((img) => img.image).join('\n'),
          });
        }
      } catch {
        setMessage('Failed to load data');
      }
    };

    load();
  }, [editMode, id]);

  // Generischer Input-Handler fuer alle Text/Select-Felder
  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    // FormData aufbauen, damit mehrfach image_urls erlaubt sind und der Backend-Parser Multipart versteht.
    const formData = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k !== 'image_urls') {
        formData.append(k, v);
      }
    });

    // Bild-URLs akzeptieren Komma oder Zeilenumbruch als Trenner.
    // Sie werden einzeln angehaengt, damit DRF sie als Liste interpretiert.
    const urls = form.image_urls
      ? form.image_urls.split(/[\n,]/).map((u) => u.trim()).filter(Boolean)
      : [];
    urls.forEach((u) => formData.append('image_urls', u));

    try {
      if (editMode && id) {
        await updateListing(id, formData);
        navigate(`/listings/${id}`);
      } else {
        const data = await createListing(formData);
        navigate(`/listings/${data.id}`);
      }
    } catch {
      setMessage('Failed to submit form');
    }
  };

  // Schliessen = zur Detailseite (edit) oder zur Liste (neu)
  const close = () => navigate(editMode && id ? `/listings/${id}` : '/listings');

  return (
    <Modal isOpen onClose={close}>
      <h2 style={{ marginTop: 0 }}>{editMode ? 'Inserat bearbeiten' : 'Neues Inserat'}</h2>
      <form onSubmit={handleSubmit} encType="multipart/form-data">
        {/* Basiseingaben */}
        {['title', 'description', 'address', 'city'].map((field) => (
          <label key={field}>
            {field === 'title' && 'Titel'}
            {field === 'description' && 'Beschreibung'}
            {field === 'address' && 'Adresse'}
            {field === 'city' && 'Stadt'}
            {field === 'description' ? (
              <textarea name={field} value={form[field]} onChange={handleChange} required rows={4} />
            ) : (
              <input name={field} value={form[field]} onChange={handleChange} required />
            )}
          </label>
        ))}

        {/* Dropdown fuer Land */}
        <label>
          Land
          <select name="country" value={form.country} onChange={handleChange} required>
            <option value="" disabled>
              Bitte auswaehlen
            </option>
            {countries.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        {/* Unterkunftstyp */}
        <label>
          Unterkunftstyp
          <select name="property_type" value={form.property_type} onChange={handleChange} required>
            <option value="" disabled>
              Bitte auswaehlen
            </option>
            {propertyTypes.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        {/* Optionale Bewertung */}
        <label>
          Bewertung (1-5)
          <input
            type="number"
            name="rating"
            value={form.rating}
            onChange={handleChange}
            min="0"
            max="5"
            step="0.1"
            placeholder="z.B. 4.5"
          />
        </label>

        {/* Preis und Kapazitaet */}
        <label>
          Preis pro Nacht (EUR)
          <input
            type="number"
            name="price_per_night"
            value={form.price_per_night}
            onChange={handleChange}
            required
            step="0.01"
            min="0"
          />
        </label>
        <label>
          Maximale Gaeste
          <input
            type="number"
            name="max_guests"
            value={form.max_guests}
            onChange={handleChange}
            required
            min="1"
          />
        </label>

        {/* Mehrere Bild-URLs als Textfeld */}
        <label>
          Bild-URLs (Komma oder Zeilen getrennt)
          <textarea
            name="image_urls"
            value={form.image_urls}
            onChange={handleChange}
            rows={2}
            placeholder="https://... , https://..."
            required
          />
        </label>

        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="primary">
            {editMode ? 'Aktualisieren' : 'Erstellen'}
          </button>
          <button type="button" onClick={close}>
            Abbrechen
          </button>
        </div>
      </form>

      {/* Rueckmeldung bei Fehlern */}
      {message && <p style={{ color: '#d63d3d', marginTop: '0.5rem' }}>{message}</p>}
    </Modal>
  );
};

export default ListingForm;
