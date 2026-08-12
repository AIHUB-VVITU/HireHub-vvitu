# Approvals

Director approval is the gate before students see member-authored drives.

## Decision flow

```mermaid
flowchart TD
  M[CDS Member submits create/edit/close] --> P[Pending Approvals]
  P --> D{Director decision}
  D -->|Approve| A[Active or closed as requested]
  D -->|Reject| R[Rejected with reason]
  R --> M2[Member corrects]
  M2 --> P
  Dir[CDS Director creates drive] --> Auto[Auto-approved Active]
  Auto --> Hist[Approved history]
  A --> Hist
```

## Who approves what

| Request | Who submits | Who decides |
|---|---|---|
| New drive | CDS Member | CDS Director |
| Edit to published drive | CDS Member | CDS Director |
| Close request | CDS Member | CDS Director |
| New drive by director | CDS Director | Auto-approved |

## Pending vs history

- **Pending** = needs action now
- **Approved / Rejected** = cumulative decision history
- Director-created drives appear under **Approved** as director create
