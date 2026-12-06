# Onboarding flows

How each role enters HireHub after choosing a card on the landing page.

## Student (Microsoft OAuth)

```mermaid
flowchart TD
  A[Select Student role] --> B[Microsoft OAuth]
  B --> C[Upsert user and parse VVIT email]
  C --> D[Status: pending_login_approval]
  D --> E{Counselor mapped?}
  E -->|No| F[Student onboarding: pick counselor]
  F --> G[Pending approval: wait login approve]
  E -->|Yes| G
  G --> H[Counselor Approvals: Login tab]
  H -->|Approve| I[Status: login_approved]
  H -->|Reject| J[Rejected with reason — recover and retry]
  I --> K[Forced route: student profile]
  K --> L[Fill profile and submit for verification]
  L --> M[Status: pending_profile_verification]
  M --> N[Counselor Approvals: Personal data tab]
  N -->|Approve| P[verified + onboarding complete]
  N -->|Reject| Q[Stay pending with reason]
  Q --> K
  P --> R[Full portal: drives and applications]
```

### Why two counselor gates?

| Gate | Purpose |
|---|---|
| Login approval | Is this a real student under my care? |
| Personal data verification | Is the placement profile accurate enough to apply? |

## Counselor (Google OAuth)

```mermaid
flowchart TD
  A[Select Counselor role] --> B[Google OAuth]
  B --> C[User draft / inactive]
  C --> D[Counselor onboarding page]
  D --> E[Enter branch passkey]
  E --> F[Branch resolved from passkey config]
  F --> G[Complete title, designation, phone]
  G --> H[active + onboarding complete]
  H --> I[Counselor approvals workspace]
```

## CDS Member and CDS Director (Google OAuth)

```mermaid
flowchart TD
  A[Select CDS Member or Director] --> B[Google OAuth]
  B --> C[Status: pending_passkey_confirmation]
  C --> D[Shared CDC onboarding UI]
  D --> E[Enter shared CDC passkey]
  E --> F[Team name from config]
  F --> G[Status: active]
  G --> H{Role?}
  H -->|Member| I[Member dashboard / drives]
  H -->|Director| J[Director dashboard / approvals]
```

## Auth entry pattern

```mermaid
flowchart TD
  H[Homepage role card] --> L[Role login page]
  L --> S{Role?}
  S -->|Student| M[Microsoft]
  S -->|Counselor| G1[Google]
  S -->|CDS Member| G2[Google]
  S -->|CDS Director| G3[Google]
```
