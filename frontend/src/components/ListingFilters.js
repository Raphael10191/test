import React from 'react';
import './ListingsList.css';

/**
 * Präsentiert alle Filterfelder fuer die Listenansicht.
 * Die Komponente ist kontrolliert: Werte kommen aus props.filters,
 * Änderungen werden per onChange-Callbacks nach oben gereicht.
 * onSubmit wendet die Filter an (Navigation + API-Reload).
 */
const ListingFilters = ({ filters, countries, onChange, onSubmit }) => (
  // Filterleiste fuer die Listenansicht (Datum, Sortierung, Land, Stadt, Verfuegbar)
  <form onSubmit={onSubmit} className="listings-filter">
    <label>
      Start
      <input type="date" value={filters.start_date} onChange={onChange('start_date')} />
    </label>
    <label>
      Ende
      <input type="date" value={filters.end_date} onChange={onChange('end_date')} />
    </label>
    <label>
      Sortierung
      <select value={filters.sort_by} onChange={onChange('sort_by')}>
        <option value="">-- Keine --</option>
        <option value="price">Preis</option>
      </select>
    </label>
    <label>
      Reihenfolge
      <select value={filters.order} onChange={onChange('order')}>
        <option value="asc">Aufsteigend</option>
        <option value="desc">Absteigend</option>
      </select>
    </label>
    <label>
      Land
      <select value={filters.country} onChange={onChange('country')}>
        <option value="">Alle</option>
        {countries.map((c) => (
          <option key={c.id} value={c.name}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
    <label>
      Ort
      <input type="text" placeholder="z.B. Berlin" value={filters.city} onChange={onChange('city')} />
    </label>
    <label className="available-only" title="Nur verfuegbare Unterkuenfte anzeigen">
      <input type="checkbox" checked={filters.available_only} onChange={onChange('available_only')} />
      <span>Nur verfuegbare</span>
    </label>
    <button type="submit" className="secondary">
      Anwenden
    </button>
  </form>
);

export default ListingFilters;
