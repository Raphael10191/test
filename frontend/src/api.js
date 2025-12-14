import axios from 'axios';

/**
 * Zentrales API-Modul:
 * - kapselt die Axios-Instanz mit Basis-URL,
 * - bietet kleine Helper-Funktionen pro Endpoint,
 * - sorgt dafuer, dass alle Requests gleich konfiguriert sind.
 * Anpassung der Basis-URL erfolgt ueber .env (REACT_APP_API_BASE_URL).
 */

export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Listings abrufen mit optionalen Filtern/Query-Parametern.
// params darf leere Felder enthalten; Axios haengt nur vorhandene an.
export const getListings = async (params = {}) => {
  const response = await api.get('/listings/', { params });
  return response.data;
};

// Einzelnes Listing abrufen (Detailansicht).
export const getListingDetail = async (id) => {
  const response = await api.get(`/listings/${id}/`);
  return response.data;
};

// Neues Listing anlegen (FormData, weil Bild-URLs mehrfach uebergeben werden koennen).
export const createListing = async (formData) => {
  const response = await api.post('/listings/', formData);
  return response.data;
};

// Bestehendes Listing per PATCH aktualisieren.
export const updateListing = async (id, formData) => {
  const response = await api.patch(`/listings/${id}/`, formData);
  return response.data;
};

// Listing loeschen.
export const deleteListing = async (id) => {
  const response = await api.delete(`/listings/${id}/`);
  return response.data;
};

// Verfuegbarkeit fuer ein Listing anlegen (POST auf Unter-Route).
export const createAvailability = async (id, availability) => {
  const response = await api.post(`/listings/${id}/availability/`, availability);
  return response.data;
};

// Laender abrufen (Dropdown/Filter fuer Formular und Liste).
export const getCountries = async () => {
  const response = await api.get('/countries/');
  return response.data;
};
