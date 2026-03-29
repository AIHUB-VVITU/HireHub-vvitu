/**
 * JWT Utility Functions
 * Decode JWT tokens to extract user information
 */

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
 * Check if JWT token is expired
 * @param {string} token - JWT token string
 * @returns {boolean} True if expired, false otherwise
 */
export const isTokenExpired = (token) => {
  try {
    const decoded = decodeJWT(token);
    if (!decoded || !decoded.exp) return true;
    
    // exp is in seconds, Date.now() is in milliseconds
    return decoded.exp * 1000 < Date.now();
  } catch {
    return true;
  }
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
