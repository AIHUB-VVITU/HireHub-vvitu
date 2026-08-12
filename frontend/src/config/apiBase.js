/**
 * API origin used by fetch / OAuth redirects.
 *
 * - unset (local Vite): defaults to http://localhost:8000
 * - empty string (Docker / nginx same-origin): '' so /api, /auth, /queries hit nginx → backend
 */
export function getApiBaseUrl() {
  const raw = import.meta.env.VITE_API_URL;
  if (raw === undefined || raw === null) {
    return 'http://localhost:8000';
  }
  return String(raw).replace(/\/$/, '');
}
