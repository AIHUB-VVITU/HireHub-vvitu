# Drive journey (end-to-end)

Full placement path from CDS create through student selection.

## Intended journey

```mermaid
flowchart TB
  subgraph P1["Phase 1 — Authoring"]
    A[CDS Member drafts drive] --> B[Submit for approval]
  end
  subgraph P2["Phase 2 — Governance"]
    B --> C{Director review}
    C -->|Approve| D[Drive status = Active]
    C -->|Reject| E[Rejected — member fixes and resubmits]
  end
  subgraph P3["Phase 3 — Discovery"]
    D --> F[Eligible students see drive]
    F --> G[Student reviews eligibility and docs]
  end
  subgraph P4["Phase 4 — Application"]
    G --> H[Server validates eligibility + deadline]
    H --> I[Application created: applied]
  end
  subgraph P5["Phase 5 — Selection pipeline"]
    I --> J[CDS advances rounds]
    J --> K[roundProgress + status updated]
    K --> L[Student notified]
  end
  subgraph P6["Phase 6 — Outcome"]
    K --> M{Final decision}
    M -->|Selected| N[Application = selected]
    M -->|Rejected| O[Application = rejected]
  end
```

## Runtime sequence

```mermaid
sequenceDiagram
  participant M as CDS Member UI
  participant API as CDC notifications API
  participant DB as Mongo drives + applications
  participant D as Director Approvals
  participant S as Student UI
  participant C as Counselor UI

  M->>API: Draft optional / submit for approval
  D->>API: GET pending approvals
  D->>API: POST approval approve or reject
  API->>DB: Active drive + calendar eligibility
  S->>API: GET drives / POST apply
  M->>API: Bulk update applicants by round
  Note over API: progress + notify + placement on selected
  C->>API: Read counselee applications
```

## Status vocabulary

```text
applied → shortlisted → interview → selected | rejected | withdrawn
```

## Director-created drives

When a **CDS Director** creates a drive, it skips Pending and goes **Active** immediately. That decision is still recorded on the Approved history as a director create.

## Related guides

- [Drives](../concepts/DRIVES.md)
- [Approvals](../concepts/APPROVALS.md)
- [Create a drive](../how-to/CREATE_DRIVE.md)
- [Approve or reject a drive](../how-to/APPROVE_DRIVE.md)
