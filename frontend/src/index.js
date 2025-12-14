import React from 'react';
import ReactDOM from 'react-dom';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

// Basisstyles fuer das komplette Frontend
import './base.css';

/**
 * Frontend-Einstieg:
 * - bindet das Root-Element #root im HTML,
 * - aktiviert React StrictMode (hilft beim Finden von Problemen),
 * - BrowserRouter stellt History/Navigation bereit,
 * - rendert die App-Komponente (Navigation + Seiten).
 */
ReactDOM.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
  document.getElementById('root')
);
