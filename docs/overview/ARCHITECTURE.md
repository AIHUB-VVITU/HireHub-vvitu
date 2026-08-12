# System architecture

HireHub is a React SPA talking to a FastAPI backend, with MongoDB as the data store and Google/Microsoft OAuth for campus sign-in.

## High-level system

```mermaid
flowchart TB
  subgraph Client
    SPA[React SPA - Vite / MUI]
  end

  subgraph Edge
    NGINX[nginx frontend container]
  end

  subgraph API
    FastAPI[FastAPI - Uvicorn]
    AuthMW[JWT + role middleware]
    Modules[Student / CDC / Director / Counselor]
  end

  subgraph Data
    Mongo[(MongoDB)]
    GridFS[(GridFS files)]
  end

  subgraph External
    Google[Google OAuth]
    MS[Microsoft OAuth]
  end

  SPA -->|/api /auth /queries| NGINX
  NGINX -->|proxy| FastAPI
  SPA -->|OAuth start| FastAPI
  FastAPI --> AuthMW --> Modules
  Modules --> Mongo
  Modules --> GridFS
  FastAPI --> Google
  FastAPI --> MS
```

## Backend modules

```mermaid
flowchart LR
  main[main.py] --> shared[shared/core + middleware]
  main --> student[modules/student]
  main --> cdc[modules/cdc]
  main --> director[modules/cdc_director]
  main --> counselor[modules/counselor]
  main --> exports[modules/exports + reports]
  main --> oauth[shared/routes/oauth]
  main --> refresh[shared/routes/token_refresh]
```

## Frontend shell

```mermaid
flowchart TD
  App --> EB[ErrorBoundary]
  EB --> QC[QueryClientProvider]
  QC --> BR[BrowserRouter]
  BR --> Theme[ThemeContextProvider]
  Theme --> UI[UIPreferencesProvider]
  UI --> Auth[AuthProvider]
  Auth --> Routes
  Routes --> Public["/ , /docs , OAuth , landing"]
  Routes --> Student["/student/*"]
  Routes --> CDC["/cdc/*"]
  Routes --> Dir["/director/*"]
  Routes --> Coun["/counselor/*"]
```

## Domain SSOT

| Term in product | Term in code / DB |
|---|---|
| Drive | `drives` collection; `/api/cdc/notifications` alias |
| CDS Member / Director | `cdc_member` / `cdc_director` |
| Application | student applications + round progress |
