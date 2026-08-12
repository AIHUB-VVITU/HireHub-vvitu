# Applications

An **application** is a student’s record against one drive.

## Status flow

```mermaid
flowchart LR
  A[applied] --> B[shortlisted]
  B --> C[interview]
  C --> D[selected]
  C --> E[rejected]
  A --> F[withdrawn]
```

Exact labels may vary slightly in UI; the portal normalizes them for consistency.

## Student view

- **My Applications** lists every application.
- Expanding a card shows round tables and **View Final Results** when available.
- Students can view final selected lists but cannot download exports.

## Staff view

CDS advances applicants in **Round Qualification**, then final selected students appear in Final Results for download.
