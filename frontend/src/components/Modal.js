import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './Modal.css';

/**
 * Einfache Modal-Komponente mit Portal:
 * - rendert ihre Kinder ueber ReactDOM.createPortal direkt in document.body,
 *   damit sie ueber allem anderen liegen.
 * - legt ein dunkles Overlay ueber die Seite.
 * - sperrt Scrollen des Body, solange die Modal offen ist.
 * - schliesst sich ueber den X-Button oder den Parent (onClose).
 */
const Modal = ({ isOpen, onClose, children }) => {
  // Scroll-Lock steuern, sobald die Modal geoeffnet/geschlossen wird.
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Wenn nicht offen, gar nichts rendern (keine DOM-Knoten)
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="modal-overlay open">
      {/* Klick innerhalb der Box soll die Modal nicht schliessen */}
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Close">
          &times;
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
