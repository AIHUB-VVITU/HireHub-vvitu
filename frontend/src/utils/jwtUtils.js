/**
 * JWT Utility Functions
 * Decode JWT tokens to extract user information
 */

/** Refresh when ≤ 1 minute remains on an 8h token (silent replace). */
export const TOKEN_REFRESH_BUFFER_MS = 60 * 1000;

/**
 * Decode JWT token without verification (client-side only)
 * @param {string} token - JWT token string
 * @returns {object|null} Decoded payload or null if invalid
 */
export const decodeJWT = (token) => {
  try {
    if (!token) return null;
    
    // JWT format: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    
    // Decode the payload (second part)
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

/**
 * Milliseconds until token `exp` (negative if already expired).
 */
export const getTokenRemainingMs = (token) => {
  try {
    const decoded = decodeJWT(token);
    if (!decoded?.exp) return -1;
    return decoded.exp * 1000 - Date.now();
  } catch {
    return -1;
  }
};

/**
 * Check if JWT token is expired
 * @param {string} token - JWT token string
 * @returns {boolean} True if expired, false otherwise
 */
export const isTokenExpired = (token) => {
  return getTokenRemainingMs(token) <= 0;
};

/**
 * True when token is still valid but within the silent-refresh window.
 */
export const shouldRefreshToken = (token, bufferMs = TOKEN_REFRESH_BUFFER_MS) => {
  const remaining = getTokenRemainingMs(token);
  return remaining > 0 && remaining <= bufferMs;
};

/**
 * Get user role from JWT token
 * @param {string} token - JWT token string
 * @returns {string|null} User role or null
 */
export const getRoleFromToken = (token) => {
  const decoded = decodeJWT(token);
  return decoded?.role || null;
};

/**
 * Get user email from JWT token
 * @param {string} token - JWT token string
 * @returns {string|null} User email or null
 */
export const getEmailFromToken = (token) => {
  const decoded = decodeJWT(token);
  return decoded?.email || null;
};
