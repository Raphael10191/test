import React, { useState } from 'react';
import Modal from './Modal';
import { createAvailability } from '../api';

/**
 * Komponente fuer das kleine Dialogfenster, das neue Verfuegbarkeiten
 * zu einem Listing hinzufuegt.
 * Schritte:
 * 1) User traegt Start/Ende ein und ob der Zeitraum frei oder blockiert ist.
 * 2) Frontend validiert einfache Regeln (kein leeres Datum, Start <= Ende).
 * 3) POST gegen /listings/:id/availability/ erzeugt den Datensatz.
 * 4) Bei Erfolg: Formular wird geleert, Modal schliesst, Parent kann reloaden.
 */
const AddAvailabilityModal = ({ isOpen, onClose, listingId, onAdded }) => {
  // Formzustand fuer Start/Ende und ob der Zeitraum frei ist
  const [formData, setFormData] = useState({ start_date: '', end_date: '', is_available: true });
  const [error, setError] = useState('');

  // Aktualisiert das jeweilige Formfeld (Checkbox oder Text/Datum)
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  // Validiert Eingaben und sendet sie an die API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.start_date || !formData.end_date) {
      setError('Bitte Start- und Enddatum angeben.');
      return;
    }
    if (formData.start_date > formData.end_date) {
      setError('Startdatum darf nicht nach dem Enddatum liegen.');
      return;
    }

    try {
      await createAvailability(listingId, formData);
      // Formular leeren und Liste aktualisieren
      setFormData({ start_date: '', end_date: '', is_available: true });
      if (onAdded) onAdded();
      onClose();
    } catch (err) {
      setError('Fehler beim Hinzufuegen der Verfuegbarkeit');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3 style={{ marginTop: 0 }}>Verfuegbarkeit hinzufuegen</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <label style={{ display: 'flex', flexDirection: 'column' }}>
          Startdatum
          <input
            type="date"
            name="start_date"
            value={formData.start_date}
            onChange={handleChange}
            required
          />
        </label>
        <label style={{ display: 'flex', flexDirection: 'column' }}>
          Enddatum
          <input
            type="date"
            name="end_date"
            value={formData.end_date}
            onChange={handleChange}
            required
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox"
            name="is_available"
            checked={formData.is_available}
            onChange={handleChange}
          />
          Frei
        </label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="primary">Hinzufuegen</button>
          <button type="button" onClick={onClose}>Abbrechen</button>
        </div>
      </form>
      {/* Fehlermeldung anzeigen, falls Validierung/API fehlschlaegt */}
      {error && <p style={{ color: '#d63d3d', marginTop: '0.5rem' }}>{error}</p>}
    </Modal>
  );
};

export default AddAvailabilityModal;
