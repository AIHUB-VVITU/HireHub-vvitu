# Drives

A **Drive** is the placement posting students apply to (company, role, eligibility, rounds, deadline).

## Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Draft: optional save
  Draft --> PendingApproval: submit
  PendingApproval --> Active: director approve
  PendingApproval --> Rejected: director reject
  Rejected --> PendingApproval: member resubmit
  Active --> Closed: close request approved
  [*] --> Active: director creates drive
```

- **CDS Member** create/submit → usually **Pending Approval**
- **CDS Director** approve → **Active**
- **CDS Director** create → **Active** immediately (auto-approved)
- Reject → member fixes → resubmit → Pending again

## What students see

Active drives filtered by eligibility (CGPA, branch, year, gender, and related rules). Expanded cards show updates, eligibility status, contact info, and actions (Apply / View Application / Ask a Query).

## What staff see

CDS members and directors see metrics, eligible students, updates, and round qualification tools on the drives workspace.

See the full picture in [Drive journey](../workflows/DRIVE_JOURNEY.md).
