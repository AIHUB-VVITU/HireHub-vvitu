# HOD Data Export

This document defines the HOD-side export format aligned to the current system behavior. Every table includes 5 sample records and a short explanation.

## 1) Department Placement Drive Report

### 1.1 Summary
This table gives a department-level view of each drive. It helps HOD quickly compare eligibility scope, participation volume, and drive momentum.

| Department | Company | Role | Deadline | Created | Updated | Minimum CGPA | Eligible Branches | Eligible Count | Viewed Count | Applied Count |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CSE | Amazon | SDE-1 | 2026-04-18 | 2026-04-01 | 2026-04-10 | 7.0 | CSE, IT, ECE | 320 | 210 | 148 |
| CSE | Infosys | Systems Engineer | 2026-04-22 | 2026-04-03 | 2026-04-11 | 6.0 | CSE, ECE, EEE, IT | 580 | 402 | 297 |
| CSE | TCS | Ninja | 2026-04-25 | 2026-04-05 | 2026-04-12 | 6.5 | All Branches | 760 | 540 | 420 |
| CSE | Deloitte | Analyst | 2026-04-20 | 2026-04-02 | 2026-04-09 | 7.2 | CSE, IT, MBA | 240 | 165 | 102 |
| CSE | Wipro | Project Engineer | 2026-04-27 | 2026-04-06 | 2026-04-12 | 6.0 | CSE, ECE, IT, MECH | 610 | 398 | 255 |

### 1.2 Job Description
This table provides the drive title and normal description. It helps HOD validate if role quality and expectations match department standards.

| Drive Title | Description |
| --- | --- |
| Amazon SDE-1 Hiring 2026 | Full-time software role with OA, two technical rounds, and HR interview. |
| Infosys Systems Engineer 2026 | Entry-level engineering role with aptitude, coding, and communication rounds. |
| TCS Ninja National Hiring | Pan-India fresher drive with aptitude, coding, and managerial discussion. |
| Deloitte Analyst Campus Hiring | Analyst role focused on problem-solving, communication, and business reasoning. |
| Wipro Project Engineer Drive | Fresher engineering role with online assessment and technical interview. |

### 1.3 Metrics (Branch-wise Viewed/Eligible/Applied)
This table shows branch-wise movement for department students. It helps HOD identify low participation branches and where intervention is needed.

| Branch | Total Viewed | Total Eligible | Total Applied |
| --- | --- | --- | --- |
| CSE | 220 | 260 | 180 |
| IT | 140 | 180 | 115 |
| ECE | 120 | 170 | 96 |
| EEE | 85 | 130 | 62 |
| MECH | 60 | 95 | 44 |

### 1.4 Eligible Students List
This table lists drive-eligible students and application status. It helps HOD monitor participation competition and identify non-participating yet eligible students.

| S.No | RegdNo | Student Name | Branch | Status |
| --- | --- | --- | --- | --- |
| 1 | 21CS101 | Akhil Reddy | CSE | Applied |
| 2 | 21CS118 | Bhavya N | CSE | NotApplied |
| 3 | 21IT044 | Charan Teja | IT | Applied |
| 4 | 21EC066 | Sravani K | ECE | Applied |
| 5 | 21EE031 | Nikhil Kumar | EEE | NotApplied |

### 1.5 Updates
This table captures all important drive updates in a timeline. It helps HOD verify communication readiness and escalation timing.

| Date | Title | Content |
| --- | --- | --- |
| 2026-04-08 | Round 1 Schedule | Online assessment starts at 10:00 AM and closes at 1:00 PM. |
| 2026-04-09 | Eligibility Revision | Minimum CGPA remains 7.0; active backlogs must be 0. |
| 2026-04-10 | Hall Ticket Instructions | Download the hall ticket from the portal before test day. |
| 2026-04-11 | Round 1 Results | Shortlist for technical round published in dashboard. |
| 2026-04-12 | Technical Interview Slots | Interview slot booking opens at 6:00 PM. |

## 2) Department Student Application Round Report

### 2.1 Summary
This table summarizes student-drive context with timeline and eligibility fields. It gives HOD a compact view of each tracked candidate’s round journey.

| Student Name | RegdNo | Branch | Section | Company | Role | Deadline | LastUpdated | CreatedOn | MinCGPA | Backlogs | Total Rounds | Round-wise total count |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Akhil Reddy | 21CS101 | CSE | A | Amazon | SDE-1 | 2026-04-18 | 2026-04-12 | 2026-04-03 | 7.0 | 0 | 4 | R1:148, R2:60, R3:20, R4:8 |
| Bhavya N | 21CS118 | CSE | A | Infosys | Systems Engineer | 2026-04-22 | 2026-04-11 | 2026-04-04 | 6.0 | 0 | 3 | R1:297, R2:170, R3:95 |
| Charan Teja | 21IT044 | IT | B | TCS | Ninja | 2026-04-25 | 2026-04-12 | 2026-04-05 | 6.5 | 0 | 3 | R1:420, R2:260, R3:120 |
| Sravani K | 21EC066 | ECE | C | Deloitte | Analyst | 2026-04-20 | 2026-04-10 | 2026-04-04 | 7.2 | 1 | 3 | R1:102, R2:48, R3:19 |
| Nikhil Kumar | 21EE031 | EEE | B | Wipro | Project Engineer | 2026-04-27 | 2026-04-12 | 2026-04-06 | 6.0 | 0 | 3 | R1:255, R2:140, R3:58 |

### 2.2 Round Table
This table tracks stage movement per drive. It helps HOD understand whether students are clearing, stalling, or converting in final rounds.

| S.No | DriveID | Drive Name | Status |
| --- | --- | --- | --- |
| 1 | DRV-2026-041 | Amazon SDE-1 | Appeared |
| 2 | DRV-2026-041 | Amazon SDE-1 | Shortlisted |
| 3 | DRV-2026-041 | Amazon SDE-1 | Interviewed |
| 4 | DRV-2026-052 | Infosys Systems Engineer | Cleared |
| 5 | DRV-2026-061 | TCS Ninja | Selected |

### 2.3 Round Results Detail (Department Students)
This table gives deeper round context such as listed/not listed and total candidates in each round. It helps HOD evaluate conversion pressure and preparedness.

| S.No | Student Name | DriveID | Company | Round Index | Round Name | Total Candidates | Listed | Current Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | DRV-2026-041 | Amazon | 1 | OA | 148 | Yes | Appeared |
| 2 | Akhil Reddy | DRV-2026-041 | Amazon | 2 | Technical-1 | 60 | Yes | Cleared |
| 3 | Bhavya N | DRV-2026-052 | Infosys | 2 | Technical | 170 | Yes | Shortlisted |
| 4 | Sravani K | DRV-2026-073 | Deloitte | 3 | HR | 19 | Yes | Interviewed |
| 5 | Nikhil Kumar | DRV-2026-084 | Wipro | 2 | Technical | 58 | No | NotAppeared |

## 3) Overall Department Application Round Report

### 3.1 Summary
This table provides company-role level conversion totals for department students. It helps HOD compare outcome strength across recruiters.

| CompanyName | JobRole | Total Applied | Total Cleared | Total Appeared | Total Shortlisted | Total Interviewed | Total Selected |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Amazon | SDE-1 | 148 | 120 | 148 | 60 | 20 | 8 |
| Infosys | Systems Engineer | 297 | 240 | 297 | 170 | 95 | 40 |
| TCS | Ninja | 420 | 350 | 420 | 260 | 120 | 55 |
| Deloitte | Analyst | 102 | 84 | 102 | 48 | 19 | 7 |
| Wipro | Project Engineer | 255 | 210 | 255 | 140 | 58 | 24 |

### 3.2 Student-wise Details (Round-wise status)
This table captures student-level round progression in one view. It helps HOD identify top performers and students needing guidance support.

| S.No | Student Name | RegdNo | Branch | Round-wise status |
| --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | 21CS101 | CSE | OA: Appeared, Tech1: Cleared, Tech2: Shortlisted, HR: Interviewed |
| 2 | Bhavya N | 21CS118 | CSE | OA: Cleared, Technical: Shortlisted, HR: Selected |
| 3 | Charan Teja | 21IT044 | IT | OA: Appeared, Coding: Cleared, MR: Interviewed |
| 4 | Sravani K | 21EC066 | ECE | OA: Cleared, Case Round: Shortlisted, HR: Rejected |
| 5 | Nikhil Kumar | 21EE031 | EEE | OA: Appeared, Technical: Cleared, HR: Shortlisted |

### 3.3 Counselor Contribution Snapshot
This table maps counselor-wise outcomes in the same department. It helps HOD evaluate mentoring effectiveness and rebalance support if needed.

| S.No | Counselor Name | Assigned Students | Applied Students | Shortlisted | Interviewed | Selected |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Priya Sharma | 42 | 35 | 19 | 11 | 6 |
| 2 | Ravi Kumar | 38 | 30 | 17 | 9 | 5 |
| 3 | Meena Das | 46 | 37 | 21 | 13 | 7 |
| 4 | Arjun Rao | 33 | 24 | 12 | 8 | 4 |
| 5 | Neha Iyer | 40 | 32 | 18 | 10 | 6 |

### 3.4 Department Priority View
This table highlights immediate action candidates and intervention reasons. It helps HOD run weekly review with clear priorities.

| S.No | Student Name | RegdNo | Branch | Current Stage | Risk Indicator | Recommended Action |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | 21CS101 | CSE | Interview | High conversion chance | Technical + HR confidence support |
| 2 | Bhavya N | 21CS118 | CSE | Selected | Low risk | Offer acceptance and onboarding follow-up |
| 3 | Charan Teja | 21IT044 | IT | Cleared Round-1 | Medium risk | Focused technical interview prep |
| 4 | Sravani K | 21EC066 | ECE | Rejected in HR | Medium risk | Communication coaching and retry plan |
| 5 | Nikhil Kumar | 21EE031 | EEE | Shortlisted | Medium-high risk | Mock interview and resume refinement |

## 4) Section-wise Placement Heatmap

### 4.1 Heatmap Table
This table shows section-level performance inside the same department. It helps HOD identify exactly which sections need focused mentoring support.

| S.No | Branch | Section | Total Students | Applied | Shortlisted | Interviewed | Selected | Placement Rate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | CSE | A | 62 | 54 | 30 | 18 | 11 | 17.7% |
| 2 | CSE | B | 58 | 46 | 24 | 12 | 7 | 12.1% |
| 3 | CSE | C | 60 | 41 | 19 | 9 | 5 | 8.3% |
| 4 | IT | A | 44 | 33 | 18 | 8 | 4 | 9.1% |
| 5 | ECE | B | 52 | 36 | 17 | 7 | 3 | 5.8% |

## 5) Drive Drop-off Stage Analysis

### 5.1 Drop-off Stage Table
This table highlights where students are getting filtered out in each drive pipeline. It helps HOD choose the right intervention stage instead of generic training.

| S.No | DriveID | Company | Role | Eligible | Applied | Shortlisted | Interviewed | Selected | Biggest Drop-off Stage |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-041 | Amazon | SDE-1 | 320 | 148 | 60 | 20 | 8 | Applied to Shortlisted |
| 2 | DRV-2026-052 | Infosys | Systems Engineer | 580 | 297 | 170 | 95 | 40 | Interviewed to Selected |
| 3 | DRV-2026-061 | TCS | Ninja | 760 | 420 | 260 | 120 | 55 | Applied to Shortlisted |
| 4 | DRV-2026-073 | Deloitte | Analyst | 240 | 102 | 48 | 19 | 7 | Shortlisted to Interviewed |
| 5 | DRV-2026-084 | Wipro | Project Engineer | 610 | 255 | 140 | 58 | 24 | Applied to Shortlisted |

### 5.2 Drop-off Percent Table
This table converts stage movement into percentages for easier comparison across drives. It helps HOD prioritize high-loss stages quantitatively.

| S.No | DriveID | Applied Rate (Applied/Eligible) | Shortlist Rate (Shortlisted/Applied) | Interview Rate (Interviewed/Shortlisted) | Selection Rate (Selected/Interviewed) |
| --- | --- | --- | --- | --- | --- |
| 1 | DRV-2026-041 | 46.3% | 40.5% | 33.3% | 40.0% |
| 2 | DRV-2026-052 | 51.2% | 57.2% | 55.9% | 42.1% |
| 3 | DRV-2026-061 | 55.3% | 61.9% | 46.2% | 45.8% |
| 4 | DRV-2026-073 | 42.5% | 47.1% | 39.6% | 36.8% |
| 5 | DRV-2026-084 | 41.8% | 54.9% | 41.4% | 41.4% |

## 6) Monthly Trend (Department)

### 6.1 Monthly Pipeline Trend Table
This table shows month-wise movement of department placement pipeline. It helps HOD see whether performance is improving or declining over time.

| S.No | Month | Total Applied | Total Shortlisted | Total Interviewed | Total Selected |
| --- | --- | --- | --- | --- | --- |
| 1 | 2025-12 | 188 | 102 | 48 | 19 |
| 2 | 2026-01 | 162 | 84 | 39 | 14 |
| 3 | 2026-02 | 149 | 76 | 34 | 12 |
| 4 | 2026-03 | 205 | 116 | 52 | 23 |
| 5 | 2026-04 | 228 | 132 | 61 | 27 |

### 6.2 Monthly Conversion Trend Table
This table adds conversion percentages to monthly totals. It helps HOD measure quality of progression, not only volume.

| S.No | Month | Shortlist Rate (Shortlisted/Applied) | Interview Rate (Interviewed/Shortlisted) | Selection Rate (Selected/Interviewed) |
| --- | --- | --- | --- | --- |
| 1 | 2025-12 | 54.3% | 47.1% | 39.6% |
| 2 | 2026-01 | 51.9% | 46.4% | 35.9% |
| 3 | 2026-02 | 51.0% | 44.7% | 35.3% |
| 4 | 2026-03 | 56.6% | 44.8% | 44.2% |
| 5 | 2026-04 | 57.9% | 46.2% | 44.3% |
