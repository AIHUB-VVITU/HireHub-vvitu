# CDC Member Data Export

This document defines the CDC Member-side export format aligned to current system behavior. Every table includes a short explanation and 5 sample records.

## 1) CDC Dashboard Summary Report

### 1.1 Summary
This table gives a high-level operational snapshot for CDC Members. It helps quickly assess current pipeline scale, conversion health, and pending workload.

| CDC Member | Email | Total Drives | Active Drives | Pending Approvals | Total Applications | Total Selections | Selection Rate |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kiran R | cdc1@hirehub.edu | 34 | 12 | 4 | 1842 | 276 | 15.0% |
| Deepa M | cdc2@hirehub.edu | 29 | 10 | 3 | 1615 | 238 | 14.7% |
| Arvind S | cdc3@hirehub.edu | 31 | 11 | 5 | 1730 | 251 | 14.5% |
| Nisha P | cdc4@hirehub.edu | 27 | 9 | 2 | 1488 | 220 | 14.8% |
| Manoj K | cdc5@hirehub.edu | 33 | 13 | 4 | 1904 | 289 | 15.2% |

### 1.2 Dashboard Stats (Key-Value)
This table provides KPI-style values often shown in cards. It helps CDC members track whether daily execution is on target.

| Metric | Value |
| --- | --- |
| Total Drives | 154 |
| Active Drives | 55 |
| Pending Approval Drives | 18 |
| Total Applications | 8579 |
| Total Selections | 1274 |

## 2) Drive Pipeline Report

### 2.1 Drive List
This table is the core operational view for each drive. It helps CDC Members monitor status, deadlines, and conversion counts at drive level.

| Drive ID | Company | Role | Status | Location | Deadline | Posted Date | Eligible Count | Applicant Count | Shortlisted Count | Selected Count |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DRV-2026-041 | Amazon | SDE-1 | Active | Hyderabad | 2026-04-18 | 2026-04-01 | 320 | 148 | 60 | 8 |
| DRV-2026-052 | Infosys | Systems Engineer | Active | Bengaluru | 2026-04-22 | 2026-04-03 | 580 | 297 | 170 | 40 |
| DRV-2026-061 | TCS | Ninja | Active | Chennai | 2026-04-25 | 2026-04-05 | 760 | 420 | 260 | 55 |
| DRV-2026-073 | Deloitte | Analyst | Closed | Hyderabad | 2026-04-20 | 2026-04-02 | 240 | 102 | 48 | 7 |
| DRV-2026-084 | Wipro | Project Engineer | Active | Pune | 2026-04-27 | 2026-04-06 | 610 | 255 | 140 | 24 |

### 2.2 Drive Risk View
This table highlights drives that need immediate attention. It helps CDC Members act before deadlines and low-conversion drives become failures.

| S.No | Drive ID | Company | Days Left | Eligible | Applied | Fill Rate | Risk Level | Recommended Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-084 | Wipro | 2 | 610 | 255 | 41.8% | High | Trigger reminder + class announcement |
| 2 | DRV-2026-097 | Capgemini | 1 | 430 | 121 | 28.1% | High | Extend deadline request + targeted outreach |
| 3 | DRV-2026-052 | Infosys | 3 | 580 | 297 | 51.2% | Medium | Push branch-wise counselor follow-up |
| 4 | DRV-2026-110 | Accenture | 4 | 500 | 205 | 41.0% | Medium | Share prep resources + quick orientation |
| 5 | DRV-2026-041 | Amazon | 2 | 320 | 148 | 46.3% | Medium | Release last-call notification |

## 3) Applications and Round Outcomes Report

### 3.1 Recent Applications
This table provides latest student application activity across drives. It helps CDC Members validate momentum and monitor application freshness.

| Application ID | Student Name | Roll No | Branch | Company | Job Role | Status | Applied Date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| APP-5001 | Akhil Reddy | 21CS101 | CSE | Amazon | SDE-1 | Shortlisted | 2026-04-03 |
| APP-5002 | Bhavya N | 21CS118 | CSE | Infosys | Systems Engineer | Interview | 2026-04-04 |
| APP-5003 | Charan Teja | 21IT044 | IT | TCS | Ninja | Applied | 2026-04-05 |
| APP-5004 | Sravani K | 21EC066 | ECE | Deloitte | Analyst | Rejected | 2026-04-04 |
| APP-5005 | Nikhil Kumar | 21EE031 | EEE | Wipro | Project Engineer | Shortlisted | 2026-04-06 |

### 3.2 Round Outcome Summary
This table shows pipeline counts at each stage by drive. It helps CDC Members detect where candidate progression is breaking.

| Drive ID | Company | Applied | Shortlisted | Interviewed | Selected | Rejected |
| --- | --- | --- | --- | --- | --- | --- |
| DRV-2026-041 | Amazon | 148 | 60 | 20 | 8 | 40 |
| DRV-2026-052 | Infosys | 297 | 170 | 95 | 40 | 82 |
| DRV-2026-061 | TCS | 420 | 260 | 120 | 55 | 110 |
| DRV-2026-073 | Deloitte | 102 | 48 | 19 | 7 | 36 |
| DRV-2026-084 | Wipro | 255 | 140 | 58 | 24 | 68 |

### 3.3 Drop-off Stage Table
This table identifies the largest conversion drop stage for each drive. It helps CDC Members choose precise interventions instead of generic communication.

| S.No | Drive ID | Company | Eligible | Applied | Shortlisted | Interviewed | Selected | Biggest Drop-off Stage |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-041 | Amazon | 320 | 148 | 60 | 20 | 8 | Applied to Shortlisted |
| 2 | DRV-2026-052 | Infosys | 580 | 297 | 170 | 95 | 40 | Interviewed to Selected |
| 3 | DRV-2026-061 | TCS | 760 | 420 | 260 | 120 | 55 | Applied to Shortlisted |
| 4 | DRV-2026-073 | Deloitte | 240 | 102 | 48 | 19 | 7 | Shortlisted to Interviewed |
| 5 | DRV-2026-084 | Wipro | 610 | 255 | 140 | 58 | 24 | Applied to Shortlisted |

## 4) Company and Eligibility Performance Report

### 4.1 Company Statistics
This table compares recruiter performance and offer strength. It helps CDC Members prioritize company relationships with better conversion outcomes.

| Company | Offers | Avg Package (LPA) | Applied | Shortlisted | Selected |
| --- | --- | --- | --- | --- | --- |
| Amazon | 8 | 21.5 | 148 | 60 | 8 |
| Infosys | 40 | 6.8 | 297 | 170 | 40 |
| TCS | 55 | 7.2 | 420 | 260 | 55 |
| Deloitte | 7 | 8.9 | 102 | 48 | 7 |
| Wipro | 24 | 6.5 | 255 | 140 | 24 |

### 4.2 Eligibility Statistics
This table summarizes eligibility and response behavior of students. It helps CDC Members understand whether awareness, eligibility, or conversion is the bottleneck.

| Label | Count | Percent |
| --- | --- | --- |
| Total Eligible Students | 2270 | 100.0% |
| Applied Students | 1222 | 53.8% |
| Not Applied (Eligible) | 1048 | 46.2% |
| Shortlisted Students | 678 | 29.9% |
| Selected Students | 134 | 5.9% |

## 5) Approval and Updates Report

### 5.1 Pending Approval Drives
This table tracks drives awaiting director action. It helps CDC Members follow up and avoid approval bottlenecks near deadlines.

| S.No | Drive ID | Company | Job Role | Submitted By | Submitted At | Current Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-120 | Cognizant | GenC | cdc1@hirehub.edu | 2026-04-10 11:30 | Pending Approval |
| 2 | DRV-2026-121 | IBM | Associate Engineer | cdc2@hirehub.edu | 2026-04-10 15:45 | Pending Approval |
| 3 | DRV-2026-122 | HCL | Graduate Trainee | cdc3@hirehub.edu | 2026-04-11 09:20 | Pending Approval |
| 4 | DRV-2026-123 | Tech Mahindra | Analyst | cdc4@hirehub.edu | 2026-04-11 13:05 | Pending Approval |
| 5 | DRV-2026-124 | Zoho | Software Developer | cdc5@hirehub.edu | 2026-04-11 17:40 | Pending Approval |

### 5.2 Drive Update Timeline
This table captures operational updates sent during drive lifecycle. It helps CDC Members audit communication timing and consistency.

| Date | Drive ID | Update Title | Update Content | Updated By |
| --- | --- | --- | --- | --- |
| 2026-04-08 | DRV-2026-041 | OA Slot Released | OA link and slot timings published. | cdc1@hirehub.edu |
| 2026-04-09 | DRV-2026-052 | Criteria Clarification | Min CGPA 6.0 and branch list confirmed. | cdc2@hirehub.edu |
| 2026-04-10 | DRV-2026-061 | Round-1 Result | Shortlist released in drive applicants tab. | cdc3@hirehub.edu |
| 2026-04-11 | DRV-2026-073 | Interview Instructions | Interview schedule and document checklist shared. | cdc4@hirehub.edu |
| 2026-04-12 | DRV-2026-084 | Last Date Reminder | Final reminder for pending eligible students. | cdc5@hirehub.edu |

## 6) CDC Member Action Priority View

### 6.1 Operational Priority Table
This table converts export analytics into immediate action items. It helps CDC Members move from reporting to execution quickly.

| S.No | Insight | Current Observation | Risk Indicator | Recommended Action |
| --- | --- | --- | --- | --- |
| 1 | Low fill rate in key drives | Multiple active drives below 45% fill | High | Trigger branch-wise targeted reminders |
| 2 | Applied-to-shortlist drop high | Biggest drop in technical screening stage | High | Share screening prep resources rapidly |
| 3 | Pending approvals near deadlines | 5 drives waiting for director decision | Medium-high | Escalate with approval SLA follow-up |
| 4 | Uneven company conversion | Similar applicant volume but varied selections | Medium | Prioritize high-conversion recruiters |
| 5 | Update cadence inconsistent | Some drives have delayed communication updates | Medium | Enforce fixed update timeline template |
