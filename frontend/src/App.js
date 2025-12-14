import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { FaAirbnb, FaBars, FaGlobe, FaUserCircle } from 'react-icons/fa';

import ListingsList from './pages/ListingsList';
import ListingDetail from './pages/ListingDetail';
import ListingForm from './pages/ListingForm';
import HomePage from './pages/HomePage';

/**
 * Root-Komponente des SPAs.
 * Aufgaben:
 * - Globale Navigation mit Logo/CTA rendern.
 * - Router bereitstellen und Seiten auf Pfade mappen.
 * - Gemeinsames Layout (Header + Main) definieren.
 */
const App = () => (
  // Gesamtes SPA-Layout: oben Navbar, darunter der Router-Content
  <div>
    {/* Fixierte Kopfzeile mit Brand und Navigation */}
    <header
      className="site-header"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'var(--color-card-bg)',
        boxShadow: 'var(--shadow)',
        padding: '0.75rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      {/* Logo-Bereich, Link zur Startseite */}
      <Link
        to="/"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--color-primary)',
          fontSize: '1.5rem',
          fontWeight: 700,
        }}
      >
        <FaAirbnb /> <span>airbnb</span>
      </Link>

      {/* Hauptnavigation */}
      <nav style={{ flexGrow: 1, marginLeft: '2rem' }}>
        <ul
          style={{
            listStyle: 'none',
            display: 'flex',
            gap: '1.5rem',
            margin: 0,
            padding: 0,
            alignItems: 'center',
          }}
        >
          <li>
            <Link to="/" style={{ color: 'var(--color-text)', fontWeight: 500 }}>
              Home
            </Link>
          </li>
          <li>
            <Link to="/listings" style={{ color: 'var(--color-text)', fontWeight: 500 }}>
              Unterkuenfte
            </Link>
          </li>
        </ul>
      </nav>

      {/* Rechts: Account/Actions Dummy-Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Link to="#" style={{ color: 'var(--color-text)', fontWeight: 500, whiteSpace: 'nowrap' }}>
          Werde Gastgeber:in
        </Link>
        <button
          type="button"
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text)',
            fontSize: '1.25rem',
          }}
        >
          <FaGlobe />
        </button>
        <button
          type="button"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            backgroundColor: 'var(--color-card-bg)',
            border: '1px solid var(--color-border)',
            padding: '0.35rem 0.6rem',
            borderRadius: '999px',
            cursor: 'pointer',
            color: 'var(--color-text)',
          }}
        >
          <FaBars />
          <FaUserCircle style={{ fontSize: '1.2rem' }} />
        </button>
      </div>
    </header>

    {/* Router-Outlet fuer alle Seiten */}
    <main style={{ margin: '1rem' }}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/listings" element={<ListingsList isAdmin />} />
        <Route path="/listings/new" element={<ListingForm />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/listings/:id/edit" element={<ListingForm editMode />} />
      </Routes>
    </main>
  </div>
);

export default App;
