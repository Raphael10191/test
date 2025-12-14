import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Landingpage/Hero:
 * - Einfaches Suchformular, das Filter als Query-String an die Liste uebergibt.
 * - Kurze erklaerende Kacheln zu den Vorteilen.
 * - Chips mit beliebten Ausstattungen (nur visuell).
 */
const HomePage = () => {
  const navigate = useNavigate();

  // Liest die Formdaten aus und leitet zur Liste weiter (Query-Params)
  const handleSearch = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    ['city', 'start_date', 'end_date'].forEach((key) => {
      const value = data.get(key);
      if (value) params.append(key, value);
    });
    navigate(`/listings?${params.toString()}`);
  };

  return (
    <div style={{ display: 'grid', gap: '2rem', marginTop: '1rem' }}>
      {/* Hero-Section mit Suchformular */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: '1.2fr 1fr',
          gap: '1.5rem',
          padding: '1.5rem',
          borderRadius: 'var(--border-radius)',
          background: 'var(--color-card-bg)',
          boxShadow: 'var(--shadow)',
        }}
      >
        <div>
          <h1 style={{ margin: '0 0 0.5rem 0' }}>Finde dein naechstes Zuhause</h1>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--color-muted)' }}>
            Schnell suchen, filtern und direkt buchen.
          </p>
          <form
            onSubmit={handleSearch}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '0.75rem',
              alignItems: 'end',
            }}
          >
            <label style={{ display: 'grid', gap: '0.25rem' }}>
              <span>Ort</span>
              <input name="city" type="text" placeholder="z.B. Berlin" />
            </label>
            <label style={{ display: 'grid', gap: '0.25rem' }}>
              <span>Check-in</span>
              <input name="start_date" type="date" />
            </label>
            <label style={{ display: 'grid', gap: '0.25rem' }}>
              <span>Check-out</span>
              <input name="end_date" type="date" />
            </label>
            <button type="submit" className="primary" style={{ marginTop: '1.35rem' }}>
              Suchen
            </button>
          </form>
        </div>

        {/* Hero-Bild rechts */}
        <div style={{ borderRadius: 'var(--border-radius)', overflow: 'hidden', background: '#f5f5f5' }}>
          <img
            src="https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=900&q=60"
            alt="Living room"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      </section>

      {/* USP-Kacheln */}
      <section style={{ display: 'grid', gap: '0.75rem' }}>
        <h2 style={{ margin: 0 }}>Schnellstart</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          {[
            ['Persoenliche Auswahl', 'Von Apartments bis Huetten, kuratiert fuer jede Reise.'],
            ['Flexible Suche', 'Filtere nach Zeitraum, Ort und Preis mit wenigen Klicks.'],
            ['Sichere Buchung', 'Transparente Preise und klare Stornobedingungen.'],
          ].map(([title, text]) => (
            <div
              key={title}
              style={{
                padding: '1rem',
                borderRadius: 'var(--border-radius)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-card-bg)',
              }}
            >
              <strong>{title}</strong>
              <p style={{ margin: '0.35rem 0 0 0', color: 'var(--color-muted)' }}>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Chips fuer beliebte Ausstattungen */}
      <section style={{ display: 'grid', gap: '0.5rem' }}>
        <h2 style={{ margin: 0 }}>Beliebte Ausstattungen</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {['Pool', 'Parkplatz', 'Waschmaschine', 'Klimaanlage', 'Kamin', 'Fernseher', 'Heizung', 'Grill', 'Am Meer', 'Stadt'].map(
            (name) => (
              <span
                key={name}
                style={{
                  padding: '0.55rem 0.85rem',
                  borderRadius: '999px',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-card-bg)',
                }}
              >
                {name}
              </span>
            )
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
