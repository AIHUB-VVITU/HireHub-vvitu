# Auth & session refresh

HireHub uses JWT access tokens for all live roles (password and OAuth).

## Token lifetime

- Default access token lifetime: **8 hours** (`ACCESS_TOKEN_EXPIRE_MINUTES=480`)
- Frontend silently refreshes near expiry via `POST /auth/refresh`
- Users stay signed in unless they log out or the refresh fails after expiry

## Refresh flow

```mermaid
sequenceDiagram
  participant UI as React app
  participant API as FastAPI /auth/refresh
  participant JWT as JWT layer

  UI->>UI: Poll / focus check — token near expiry?
  UI->>API: POST /auth/refresh with Bearer token
  API->>JWT: Validate current token
  JWT-->>API: Claims OK
  API-->>UI: New access_token
  UI->>UI: Replace sessionStorage token
```

## Same-origin Docker routing

In Docker, nginx proxies these prefixes to the backend:

- `/api/*`
- `/auth/*` (login, OAuth, refresh)
- `/queries/*`

Keep `VITE_API_URL` empty for same-origin builds.
