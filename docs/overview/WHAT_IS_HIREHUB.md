# What is HireHub?

HireHub is VVIT’s campus placement portal. It connects **students**, **CDS members**, **CDS directors**, and **counselors** in one workflow—from drive creation and approvals through applications, rounds, and final selection.

## The problem it solves

Campus placement work often spreads across WhatsApp groups, spreadsheets, and email. HireHub keeps the same journey in one place with clear role boundaries and an approval trail.

## End-to-end at a glance

```mermaid
flowchart LR
  A[Author drive] --> B[Director approve]
  B --> C[Student apply]
  C --> D[Round progression]
  D --> E[Final selection]
```

## What you can do in HireHub

| Capability | Who uses it |
|---|---|
| Browse eligible drives and apply | Student |
| Track application status and round progress | Student |
| Create and manage placement drives | CDS Member |
| Advance students through selection rounds | CDS Member |
| Approve or reject drives (and edits) | CDS Director |
| Verify student profiles for placement readiness | Counselor |

## How to start

1. Open the HireHub landing page.
2. Read this documentation (you are here).
3. Choose your role and sign in / sign up.
4. Complete onboarding if prompted, then follow your Quick Start page.

## Naming note

Product UI often says **CDS**. In code and some APIs you may see **CDC** (`cdc_member`, `cdc_director`). Same role family.

The system source of truth for a placement posting is a **Drive**.

Next: [Roles](./ROLES.md) · [Architecture](./ARCHITECTURE.md) · [Drive journey](../workflows/DRIVE_JOURNEY.md)