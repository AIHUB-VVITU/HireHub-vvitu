# CDC Director Data Export

This document defines the CDC Director-side export format aligned to college-level oversight. Each table includes a short explanation and 5 sample records.

## 1) Institution Overview Report

### 1.1 Executive Summary
This table gives the top-level institutional snapshot for placement governance. It helps the director quickly understand college-wide scale, output, and conversion health.

| Snapshot Date | Total Students | Eligible Students | Total Applied | Total Shortlisted | Total Interviewed | Total Selected | Placement Rate |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-04-08 | 3240 | 2270 | 1222 | 678 | 312 | 134 | 5.9% |
| 2026-04-09 | 3240 | 2285 | 1248 | 691 | 319 | 137 | 6.0% |
| 2026-04-10 | 3240 | 2291 | 1270 | 706 | 326 | 141 | 6.2% |
| 2026-04-11 | 3240 | 2302 | 1298 | 721 | 334 | 146 | 6.3% |
| 2026-04-12 | 3240 | 2310 | 1326 | 739 | 346 | 152 | 6.6% |

### 1.2 Strategic KPI Cards (Key-Value)
This table provides core governance KPIs used in weekly director reviews. It helps align placement operations with strategic targets.

| Metric | Value |
| --- | --- |
| Total Active Drives | 55 |
| Pending Approval Drives | 18 |
| Avg Approval Time (Hours) | 19.4 |
| College Selection Rate | 11.5% |
| Drives at High Risk | 9 |

## 2) Department Performance Report

### 2.1 Department-wise Placement Summary
This table compares placement outcomes across departments. It helps the director identify strong and weak departments for corrective planning.

| Department | Total Students | Eligible | Applied | Shortlisted | Interviewed | Selected | Placement Rate | Avg CGPA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CSE | 820 | 690 | 452 | 281 | 145 | 68 | 8.3% | 7.9 |
| IT | 530 | 401 | 238 | 133 | 61 | 27 | 5.1% | 7.6 |
| ECE | 610 | 406 | 214 | 116 | 52 | 22 | 3.6% | 7.4 |
| EEE | 470 | 302 | 162 | 82 | 36 | 14 | 3.0% | 7.2 |
| MECH | 520 | 311 | 164 | 87 | 38 | 21 | 4.0% | 7.1 |

### 2.2 Department Ranking View
This table ranks departments by placement strength and conversion quality. It helps prioritize leadership review and resource allocation.

| Rank | Department | Applied/Eligible | Shortlisted/Applied | Selected/Interviewed | Overall Placement Rate |
| --- | --- | --- | --- | --- | --- |
| 1 | CSE | 65.5% | 62.2% | 46.9% | 8.3% |
| 2 | IT | 59.4% | 55.9% | 44.3% | 5.1% |
| 3 | MECH | 52.7% | 53.0% | 55.3% | 4.0% |
| 4 | ECE | 52.7% | 54.2% | 42.3% | 3.6% |
| 5 | EEE | 53.6% | 50.6% | 38.9% | 3.0% |

## 3) Drive Governance and Approval Report

### 3.1 Pending Approvals
This table tracks drives waiting for director decision. It helps control approval SLA and avoid last-minute deadline failures.

| S.No | Drive ID | Company | Job Role | Submitted By | Submitted At | Days to Deadline | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-120 | Cognizant | GenC | cdc1@hirehub.edu | 2026-04-10 11:30 | 6 | Pending Approval |
| 2 | DRV-2026-121 | IBM | Associate Engineer | cdc2@hirehub.edu | 2026-04-10 15:45 | 5 | Pending Approval |
| 3 | DRV-2026-122 | HCL | Graduate Trainee | cdc3@hirehub.edu | 2026-04-11 09:20 | 7 | Pending Approval |
| 4 | DRV-2026-123 | Tech Mahindra | Analyst | cdc4@hirehub.edu | 2026-04-11 13:05 | 4 | Pending Approval |
| 5 | DRV-2026-124 | Zoho | Software Developer | cdc5@hirehub.edu | 2026-04-11 17:40 | 3 | Pending Approval |

### 3.2 Approval SLA Tracking
This table measures approval turnaround by drive and decision type. It helps the director ensure governance is fast but controlled.

| S.No | Drive ID | Company | Decision | Submitted At | Decision At | Turnaround (Hours) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-111 | Amazon | Approved | 2026-04-06 09:20 | 2026-04-06 16:15 | 6.9 |
| 2 | DRV-2026-112 | Infosys | Approved | 2026-04-06 11:45 | 2026-04-07 08:10 | 20.4 |
| 3 | DRV-2026-113 | TCS | Rejected | 2026-04-07 10:10 | 2026-04-07 18:25 | 8.3 |
| 4 | DRV-2026-114 | Deloitte | Approved | 2026-04-07 13:35 | 2026-04-08 12:00 | 22.4 |
| 5 | DRV-2026-115 | Wipro | Approved | 2026-04-08 09:05 | 2026-04-08 20:00 | 10.9 |

## 4) Pipeline and Drop-off Governance Report

### 4.1 College-wide Drive Pipeline
This table shows stage counts for each major drive. It helps detect where candidate flow is weakening in the college pipeline.

| Drive ID | Company | Eligible | Applied | Shortlisted | Interviewed | Selected | Rejected |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DRV-2026-041 | Amazon | 320 | 148 | 60 | 20 | 8 | 40 |
| DRV-2026-052 | Infosys | 580 | 297 | 170 | 95 | 40 | 82 |
| DRV-2026-061 | TCS | 760 | 420 | 260 | 120 | 55 | 110 |
| DRV-2026-073 | Deloitte | 240 | 102 | 48 | 19 | 7 | 36 |
| DRV-2026-084 | Wipro | 610 | 255 | 140 | 58 | 24 | 68 |

### 4.2 Drop-off Stage Analysis
This table identifies the largest loss stage per drive. It helps the director assign the right corrective strategy at the right stage.

| S.No | Drive ID | Company | Applied Rate | Shortlist Rate | Interview Rate | Selection Rate | Biggest Drop-off Stage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-041 | Amazon | 46.3% | 40.5% | 33.3% | 40.0% | Applied to Shortlisted |
| 2 | DRV-2026-052 | Infosys | 51.2% | 57.2% | 55.9% | 42.1% | Interviewed to Selected |
| 3 | DRV-2026-061 | TCS | 55.3% | 61.9% | 46.2% | 45.8% | Applied to Shortlisted |
| 4 | DRV-2026-073 | Deloitte | 42.5% | 47.1% | 39.6% | 36.8% | Shortlisted to Interviewed |
| 5 | DRV-2026-084 | Wipro | 41.8% | 54.9% | 41.4% | 41.4% | Applied to Shortlisted |

## 5) Monthly Trend and Forecast Report

### 5.1 Monthly Placement Trend
This table tracks month-wise progression of key outcomes. It helps the director verify whether college performance is improving over time.

| Month | Total Applied | Total Shortlisted | Total Interviewed | Total Selected |
| --- | --- | --- | --- | --- |
| 2025-12 | 642 | 344 | 152 | 62 |
| 2026-01 | 588 | 309 | 134 | 54 |
| 2026-02 | 563 | 291 | 126 | 49 |
| 2026-03 | 705 | 389 | 178 | 74 |
| 2026-04 | 741 | 421 | 196 | 85 |

### 5.2 Monthly Conversion Trend
This table converts totals into monthly conversion quality indicators. It helps leadership distinguish true improvement from just higher volume.

| Month | Shortlist Rate | Interview Rate | Selection Rate |
| --- | --- | --- | --- |
| 2025-12 | 53.6% | 44.2% | 40.8% |
| 2026-01 | 52.6% | 43.4% | 40.3% |
| 2026-02 | 51.7% | 43.3% | 38.9% |
| 2026-03 | 55.2% | 45.8% | 41.6% |
| 2026-04 | 56.8% | 46.6% | 43.4% |

## 6) Company Performance and Partnership Report

### 6.1 Recruiter Performance Table
This table compares company-level outcomes and offer quality. It helps the director prioritize strategic recruiter relationships.

| Company | Drives Conducted | Total Applied | Total Selected | Conversion (Selected/Applied) | Avg Package (LPA) |
| --- | --- | --- | --- | --- | --- |
| Amazon | 3 | 262 | 18 | 6.9% | 21.5 |
| Infosys | 5 | 724 | 93 | 12.8% | 6.8 |
| TCS | 6 | 901 | 116 | 12.9% | 7.2 |
| Deloitte | 3 | 288 | 23 | 8.0% | 8.9 |
| Wipro | 4 | 602 | 57 | 9.5% | 6.5 |

### 6.2 Partnership Priority View
This table translates company outcomes into strategic action classes. It helps the director drive better recruiter planning decisions.

| S.No | Company | Current Outcome | Priority Level | Suggested Governance Action |
| --- | --- | --- | --- | --- |
| 1 | Amazon | High package, low conversion | High | Improve shortlist preparedness + mock coding loops |
| 2 | Infosys | Strong volume and stable conversion | High | Expand slots and repeat partnership |
| 3 | TCS | Best volume anchor | High | Maintain as baseline hiring partner |
| 4 | Deloitte | Mid-volume, selective process | Medium | Add domain readiness sessions pre-drive |
| 5 | Wipro | Moderate volume, moderate conversion | Medium | Improve pre-assessment guidance and reminders |

## 7) Director Action and Risk Board

### 7.1 College Risk Register
This table highlights high-priority execution risks from pipeline data. It helps the director run decision-oriented weekly governance reviews.

| S.No | Risk Area | Current Signal | Impact Level | Owner | Immediate Action |
| --- | --- | --- | --- | --- | --- |
| 1 | Low apply rate in key drives | 4 active drives below 45% fill | High | CDC Members | Branch-targeted reminder campaigns |
| 2 | Interview-to-selection drop | College average below 44% in recent month | High | Counselors/HODs | Structured mock interview week |
| 3 | Approval backlog | 18 drives pending, 5 near deadline | High | Director Office | SLA-based approval clearing window |
| 4 | Uneven department outcomes | EEE and ECE below college trend | Medium-high | HOD + Counselors | Department-specific intervention plan |
| 5 | Recruiter concentration risk | 2 companies contribute bulk offers | Medium | CDC Strategy Team | Diversify company outreach pipeline |
