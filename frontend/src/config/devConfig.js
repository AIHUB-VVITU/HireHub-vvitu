/**
 * ═══════════════════════════════════════════════════════════
 *  DEV-MODE CONFIGURATION  —  Strict role-based dummy auth
 * ═══════════════════════════════════════════════════════════
 */

// ──── Kill-switch ────────────────────────────────────────
export const DEV_MODE = true;

// ──── Common password for every dummy account ────────────
export const DEV_PASSWORD = '123456';

// ──── Dummy users (one per role) ─────────────────────────
export const DEV_USERS = [
    { email: 'student@vvitu.edu', role: 'student', name: 'Student User' },
    { email: 'admin@vvitu.edu', role: 'cdc_admin', name: 'CDC Admin' },
    { email: 'director@vvitu.edu', role: 'cdc_director', name: 'CDC Director' },
    { email: 'cdc@vvitu.edu', role: 'cdc_member', name: 'CDC Member' },
    { email: 'hod@vvitu.edu', role: 'hod', name: 'HOD' },
    { email: 'counsellor@vvitu.edu', role: 'counsellor', name: 'Counsellor' },
    { email: 'parent@vvitu.edu', role: 'parents', name: 'Parent User' },
    { email: 'outreach@vvitu.edu', role: 'outreach', name: 'Outreach User' },
    { email: 'incharge@vvitu.edu', role: 'cdc_incharge', name: 'CDC Incharge' },
];

// ──── Strict role-based authenticator ────────────────────
/**
 * Validates email + password AND enforces role isolation.
 *
 * @param {string} email
 * @param {string} password
 * @param {string} requiredRole - The role this login page is for
 * @returns {{ access_token, email, role, name }}
 * @throws {Error}
 */
export function devAuthenticate(email, password, requiredRole) {
    if (!DEV_MODE) throw new Error('Dev mode is disabled');

    const user = DEV_USERS.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!user || password !== DEV_PASSWORD) {
        throw new Error('Invalid credentials for this role');
    }

    // ── Strict role check ──
    if (requiredRole && user.role !== requiredRole) {
        throw new Error('Invalid credentials for this role');
    }

    return {
        access_token: `dev_token_${user.role}_${Date.now()}`,
        email: user.email,
        role: user.role,
        name: user.name,
    };
}
