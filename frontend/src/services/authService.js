import { fetchClient } from './apiClient';
import { getApiBaseUrl } from '../config/apiBase';

const BASE_URL = getApiBaseUrl();

export const authService = {
  login: (email, password, role = 'student') => {
    // Determine endpoint based on role
    let endpoint = '/auth/login'; // default for student
    
    if (role === 'cdc_member') {
      endpoint = '/api/cdc/auth/login';
    } else if (role === 'cdc_director') {
      endpoint = '/api/director/auth/login';
    } else if (role === 'hod') {
      endpoint = '/api/hod/auth/login';
    } else if (role === 'counselor') {
      endpoint = '/api/counselor/auth/login';
    } else if (role === 'parent') {
      endpoint = '/api/parent/auth/login';
    } else if (role === 'alumni') {
      endpoint = '/api/alumni/auth/login';
    }
    
    return fetchClient(endpoint, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  },

  signup: (payload) => {
    // Determine endpoint based on role
    let endpoint = '/auth/signup'; // default for student
    
    if (payload.role === 'cdc_member') {
      endpoint = '/api/cdc/auth/signup';
    } else if (payload.role === 'cdc_director') {
      endpoint = '/api/director/auth/signup';
    } else if (payload.role === 'hod') {
      endpoint = '/api/hod/auth/signup';
    } else if (payload.role === 'counselor') {
      endpoint = '/api/counselor/auth/signup';
    } else if (payload.role === 'parent') {
      endpoint = '/api/parent/auth/signup';
    } else if (payload.role === 'alumni') {
      endpoint = '/api/alumni/auth/signup';
    }
    
    return fetchClient(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  
  getCurrentUser: () =>
    fetchClient('/auth/me', {
      method: 'GET',
    }),
  getOnboardingStatus: () =>
    fetchClient('/auth/onboarding/status', {
      method: 'GET',
    }),

  getCounselorOnboardingStatus: () =>
    fetchClient('/api/counselor/auth/onboarding/status', {
      method: 'GET',
    }),

  getCounselorProfile: () =>
    fetchClient('/api/counselor/auth/profile/me', {
      method: 'GET',
    }),

  getCdcOnboardingStatus: (role) => {
    const base = role === 'cdc_director' ? '/api/director/auth/onboarding/status' : '/api/cdc/auth/onboarding/status';
    return fetchClient(base, { method: 'GET' });
  },

  resolveCounselorPasskey: (passkey) =>
    fetchClient('/api/counselor/auth/onboarding/resolve-passkey', {
      method: 'POST',
      body: JSON.stringify({ passkey }),
    }),

  resolveCdcPasskey: (passkey, role) => {
    const base = role === 'cdc_director' ? '/api/director/auth/onboarding/resolve-passkey' : '/api/cdc/auth/onboarding/resolve-passkey';
    return fetchClient(base, {
      method: 'POST',
      body: JSON.stringify({ passkey }),
    });
  },

  completeCounselorOnboarding: (payload) =>
    fetchClient('/api/counselor/auth/onboarding/complete', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  completeCdcOnboarding: (payload, role) => {
    const base = role === 'cdc_director' ? '/api/director/auth/onboarding/complete' : '/api/cdc/auth/onboarding/complete';
    return fetchClient(base, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  buildOAuthStartUrl: (provider, role, mode = 'login', returnTo = '/') => {
    const params = new URLSearchParams({
      role: role || 'student',
      mode,
      return_to: returnTo,
    });

    return `${BASE_URL}/auth/oauth/${provider}/start?${params.toString()}`;
  },

  startOAuthFlow: (provider, role, mode = 'login', returnTo = '/') => {
    window.location.assign(authService.buildOAuthStartUrl(provider, role, mode, returnTo));
  },

  /** Silent JWT replace (Google/Microsoft/password). Uses shared /auth/refresh. */
  refreshToken: () =>
    fetchClient('/auth/refresh', {
      method: 'POST',
      skipAuthRedirect: true,
    }),
};
