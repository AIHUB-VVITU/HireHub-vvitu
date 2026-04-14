# Counselor Data Export

This document captures the counselor-side export design in the same format as the student export. All tables include 5 sample records and a short explanation of what each table shows.

## 1) Counselor Assigned Students Report

### 1.1 Summary
This table gives a quick snapshot of counselor-owned student coverage and placement movement. It helps the counselor identify overall load and conversion health.

| Counselor Name | Counselor Email | Total Assigned Students | Total Applied Students | Total Shortlisted | Total Interviewed | Total Selected | Placement Rate |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Priya Sharma | counselor1@hirehub.edu | 42 | 35 | 19 | 11 | 6 | 14.3% |
| Ravi Kumar | counselor2@hirehub.edu | 38 | 30 | 17 | 9 | 5 | 13.2% |
| Meena Das | counselor3@hirehub.edu | 46 | 37 | 21 | 13 | 7 | 15.2% |
| Arjun Rao | counselor4@hirehub.edu | 33 | 24 | 12 | 8 | 4 | 12.1% |
| Neha Iyer | counselor5@hirehub.edu | 40 | 32 | 18 | 10 | 6 | 15.0% |

### 1.2 Assigned Students List
This table lists students mapped to the counselor and their latest academic/placement status. It is used for student-level follow-up planning.

| S.No | RegdNo | Student Name | Branch | CGPA | Placement Status | Applied Drives | Selected Count |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 21CS101 | Akhil Reddy | CSE | 8.2 | shortlisted | 8 | 1 |
| 2 | 21CS118 | Bhavya N | CSE | 8.6 | interview | 7 | 1 |
| 3 | 21IT044 | Charan Teja | IT | 7.9 | active | 6 | 0 |
| 4 | 21EC066 | Sravani K | ECE | 7.6 | shortlisted | 5 | 0 |
| 5 | 21EE031 | Nikhil Kumar | EEE | 7.4 | active | 4 | 0 |

### 1.3 Branch-wise Metrics (Viewed/Eligible/Applied)
This table shows branch-level participation across counselor-owned students. It helps prioritize branch-focused intervention sessions.

| Branch | Total Viewed | Total Eligible | Total Applied |
| --- | --- | --- | --- |
| CSE | 120 | 135 | 94 |
| IT | 82 | 96 | 61 |
| ECE | 76 | 91 | 54 |
| EEE | 58 | 72 | 41 |
| MECH | 43 | 60 | 30 |

### 1.4 Drive Updates Feed
This table captures key updates relevant to counselor guidance timelines. It helps ensure all assigned students are advised on latest changes.

| Date | Title | Content |
| --- | --- | --- |
| 2026-04-08 | Amazon OA Schedule | OA for eligible students starts at 10:00 AM. |
| 2026-04-09 | Infosys Criteria Clarified | Min CGPA remains 6.0 and no active backlogs preferred. |
| 2026-04-10 | TCS Round-1 Result | Shortlisted list is published in dashboard. |
| 2026-04-11 | Deloitte Interview Slots | Slot booking opens at 6:00 PM. |
| 2026-04-12 | Wipro Deadline Reminder | Application closes at 11:59 PM on 27-Apr-2026. |

### 1.5 Student Contact and Parent/Counselor Mapping
This table provides communication context for intervention and follow-up. It is useful for escalation and counseling planning.

| S.No | Student Name | Student Email | Parent Name | Parent Email | Counselor Name | Counselor Email |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | student1@hirehub.edu | Ramesh Reddy | parent1@hirehub.edu | Priya Sharma | counselor1@hirehub.edu |
| 2 | Bhavya N | student2@hirehub.edu | Nalini B | parent2@hirehub.edu | Priya Sharma | counselor1@hirehub.edu |
| 3 | Charan Teja | student3@hirehub.edu | Teja Rao | parent3@hirehub.edu | Priya Sharma | counselor1@hirehub.edu |
| 4 | Sravani K | student4@hirehub.edu | Kavitha K | parent4@hirehub.edu | Priya Sharma | counselor1@hirehub.edu |
| 5 | Nikhil Kumar | student5@hirehub.edu | Suresh K | parent5@hirehub.edu | Priya Sharma | counselor1@hirehub.edu |

## 2) Counselor Student Application Round Report

### 2.1 Summary
This table summarizes selected student application context with drive eligibility and timeline fields. It gives counselors one compact briefing sheet per student-drive context.

| Student Name | RegdNo | Branch | Section | Company | Role | Deadline | LastUpdated | CreatedOn | MinCGPA | Backlogs | Total Rounds | Round-wise total count |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Akhil Reddy | 21CS101 | CSE | A | Amazon | SDE-1 | 2026-04-18 | 2026-04-12 | 2026-04-03 | 7.0 | 0 | 4 | R1:148, R2:60, R3:20, R4:8 |
| Bhavya N | 21CS118 | CSE | A | Infosys | Systems Engineer | 2026-04-22 | 2026-04-11 | 2026-04-04 | 6.0 | 0 | 3 | R1:297, R2:170, R3:95 |
| Charan Teja | 21IT044 | IT | B | TCS | Ninja | 2026-04-25 | 2026-04-12 | 2026-04-05 | 6.5 | 0 | 3 | R1:420, R2:260, R3:120 |
| Sravani K | 21EC066 | ECE | C | Deloitte | Analyst | 2026-04-20 | 2026-04-10 | 2026-04-04 | 7.2 | 1 | 3 | R1:102, R2:48, R3:19 |
| Nikhil Kumar | 21EE031 | EEE | B | Wipro | Project Engineer | 2026-04-27 | 2026-04-12 | 2026-04-06 | 6.0 | 0 | 3 | R1:255, R2:140, R3:58 |

### 2.2 Round Status Table
This table shows round-level progression for counselor-tracked students. It helps identify where each student is stuck in the pipeline.

| S.No | DriveID | Drive Name | Status |
| --- | --- | --- | --- |
| 1 | DRV-2026-041 | Amazon SDE-1 | Appeared |
| 2 | DRV-2026-041 | Amazon SDE-1 | Shortlisted |
| 3 | DRV-2026-041 | Amazon SDE-1 | Interviewed |
| 4 | DRV-2026-052 | Infosys Systems Engineer | Cleared |
| 5 | DRV-2026-061 | TCS Ninja | Selected |

### 2.3 Round Results Detail (Student-wise)
This table gives richer round context including listing status and candidate volume. It supports targeted counseling for next-round readiness.

| S.No | Student Name | DriveID | Company | Round Index | Round Name | Total Candidates | Listed | Current Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | DRV-2026-041 | Amazon | 1 | OA | 148 | Yes | Appeared |
| 2 | Akhil Reddy | DRV-2026-041 | Amazon | 2 | Technical-1 | 60 | Yes | Cleared |
| 3 | Bhavya N | DRV-2026-052 | Infosys | 2 | Technical | 170 | Yes | Shortlisted |
| 4 | Sravani K | DRV-2026-073 | Deloitte | 3 | HR | 19 | Yes | Interviewed |
| 5 | Nikhil Kumar | DRV-2026-084 | Wipro | 2 | Technical | 58 | No | NotAppeared |

## 3) Overall Assigned Students Application Round Report

### 3.1 Summary
This table presents company-role level conversion totals for counselor-owned students only. It helps compare where counselor cohort performs best.

| CompanyName | JobRole | Total Applied | Total Cleared | Total Appeared | Total Shortlisted | Total Interviewed | Total Selected |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Amazon | SDE-1 | 94 | 76 | 94 | 41 | 15 | 6 |
| Infosys | Systems Engineer | 88 | 70 | 88 | 46 | 23 | 9 |
| TCS | Ninja | 102 | 84 | 102 | 56 | 25 | 11 |
| Deloitte | Analyst | 54 | 43 | 54 | 26 | 10 | 4 |
| Wipro | Project Engineer | 61 | 48 | 61 | 29 | 12 | 5 |

### 3.2 Student-wise Details (Round-wise Status)
This table tracks individual students and their round progression summary. It is useful for creating personalized intervention plans.

| S.No | Student Name | RegdNo | Branch | Round-wise status |
| --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | 21CS101 | CSE | OA: Appeared, Tech1: Cleared, Tech2: Shortlisted, HR: Interviewed |
| 2 | Bhavya N | 21CS118 | CSE | OA: Cleared, Technical: Shortlisted, HR: Selected |
| 3 | Charan Teja | 21IT044 | IT | OA: Appeared, Coding: Cleared, MR: Interviewed |
| 4 | Sravani K | 21EC066 | ECE | OA: Cleared, Case Round: Shortlisted, HR: Rejected |
| 5 | Nikhil Kumar | 21EE031 | EEE | OA: Appeared, Technical: Cleared, HR: Shortlisted |

### 3.3 Counselor Priority View
This table identifies intervention priorities using current status and risk indicators. It helps counselors act quickly on students who need immediate support.

| S.No | Student Name | RegdNo | Branch | Current Stage | Risk Indicator | Recommended Action |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | 21CS101 | CSE | Interview | High conversion chance | Mock HR and confidence coaching |
| 2 | Bhavya N | 21CS118 | CSE | Selected | Low risk | Offer negotiation and onboarding guidance |
| 3 | Charan Teja | 21IT044 | IT | Cleared Round-1 | Medium risk | Technical round prep session |
| 4 | Sravani K | 21EC066 | ECE | Rejected in HR | Medium risk | Communication coaching and retry strategy |
| 5 | Nikhil Kumar | 21EE031 | EEE | Shortlisted | Medium-high risk | Interview simulation and resume refinement |
