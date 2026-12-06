# External Application & Recruitment Progress Tracking

> **Status:** V1 + V2 + V3 shipped (inbox scraping still rejected)  
> **Last updated:** 2026-08-31  
> **Approach:** multi-signal confidence ladder (no inbox scraping)

---

## Problem

When a Drive redirects students to an **external company career site**, HireHub previously lost visibility after the click. Colleges fell back to Google Forms / WhatsApp / spreadsheets. A link click must **not** equal “Applied.”

## Locked status ladder

| Signal | Status | Confidence |
|--------|--------|------------|
| Eligible, no action | `ELIGIBLE_NOT_VISITED` / unknown | 0% |
| Opened company link | `LINK_CLICKED_PENDING` | ~10% |
| Student modal “Yes, I applied” | `SELF_REPORTED_APPLIED` | ~40% |
| Optional Ref ID / proof | `PROOF_SUBMITTED` | ~75% |
| CDS CSV / magic-link / ATS / manual | `COMPANY_CONFIRMED` | 100% |
| Round / final | existing pipeline | — |

**Conflict rule:** Company/CDS CSV (and ATS / magic-link / manual CDS) overrides student self-report.

**Anti-patterns (do not build):** auto-Applied on click · “Not Applied” when unknown · duplicate HireHub form · server-side Gmail/Outlook scrape.

---

## Implementation status

| Area | Status |
|------|--------|
| Drive fields + `external_application_tracks` + student APIs | **Done** |
| Create Drive — apply type + external URL | **Done** |
| Director Approvals — External chip (pending / approved / rejected) | **Done** |
| Student Drive card — Apply on Company Website + tracked `hh_ref` URL | **Done** |
| Post-redirect confirm modal | **Done** |
| My Applications — external chips | **Done** |
| CDS funnel + rates + “Unverified by employer” | **Done** |
| CDS CSV import | **Done** |
| V1 24h in-app confirm nudges (+ WhatsApp-ready copy text) | **Done** |
| Counselor read-only external chips on counselee apps / drives | **Done** |
| V2 Employer magic-link upload (public token) | **Done** |
| V2 CDS manual / phone-WhatsApp status | **Done** |
| V3 ATS webhook (`X-HireHub-Secret`) | **Done** |
| V3 Funnel export CSV | **Done** |

### Backend highlights

- Student: `POST .../external/redirect` (returns `trackedExternalUrl`), `confirm`, `track`
- CDS: `external-funnel`, `external-import`, `external-reminders`, `external-manual-status`, `external-employer-token`, `external-ats-secret`, `external-export`
- Public: `GET/POST /api/public/external-upload/{token}`, `POST /api/public/external-ats/{drive_id}`

### Frontend highlights

- Create drive accordion; DriveCard external CTA + confirm modal
- CDS workspace: funnel, CSV, nudges, employer link, ATS secret, manual status, export
- Director External chips on all approval tabs
- Counselor ApplicationsList / AllDrives external visibility (read-only)

---

## Explicitly deferred / rejected

- Server-side `gmail.readonly` / Microsoft Graph inbox scraping (DPDP + CASA; research ~3.5/10)
- Scraping company career portals
- Treating redirect click as Applied
- Full WhatsApp Business API (in-app nudge + `whatsappReadyText` for copy only)

---

## How to verify

```bash
python3 -m pytest tests/unit/test_external_tracking.py -v
python3 -m pytest tests/api/test_external_tracking_api.py -v   # needs Mongo
./scripts/run_tests.sh
```

## One-liner

> HireHub bridges Drive → company site → college tracking via redirect logs + confirm + optional proof + CDS CSV / magic-link / ATS / manual truth — without duplicate forms or fake “applied” on click.
