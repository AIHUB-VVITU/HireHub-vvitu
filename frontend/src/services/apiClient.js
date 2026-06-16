const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

export const fetchClient = async (endpoint, options = {}) => {
  const token = sessionStorage.getItem("access_token");
  const isFormData = options.body instanceof FormData;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    cache: 'no-cache', // Prevent browser caching
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers, // Merge custom headers from caller
    },
  });

  if (!res.ok) {
    let message = "Something went wrong";
    // If unauthorized, clear session and redirect to role selection/login
    if (res.status === 401 || res.status === 403) {
      try {
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('user_info');
        if (typeof window !== 'undefined') {
          // Redirect to role selection/login so user can re-authenticate
          window.location.replace('/select-role');
        }
      } catch (e) {}
    }
    try {
      const err = await res.json();
      if (Array.isArray(err.detail)) {
        // FastAPI validation errors are often returned as an array in err.detail
        message = err.detail
          .map((item) => {
            const field = Array.isArray(item.loc) ? item.loc.join('.') : 'field';
            return `${field}: ${item.msg}`;
          })
          .join(' | ');
      } else {
        message = err.detail || err.message || message;
      }
    } catch {}
    throw new Error(message);
  }

  // ✅ KEY FIX: only parse JSON when response is JSON
  const contentType = res.headers.get("content-type");

  if (contentType && contentType.includes("application/json")) {
    return res.json();
  }

  // 👇 file download (PDF / image / etc.)
  return res;
};
