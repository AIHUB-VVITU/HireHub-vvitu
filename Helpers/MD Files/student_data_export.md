# Student Data Export

This document captures the final student-side export design exactly as requested. Each table includes sample data with at least 5 records and a short explanation of what the table represents.

## 1) Placement Drive Report

### 1.1 Summary
This table provides a high-level view of each placement drive. It helps students quickly compare opportunity scale, eligibility criteria, and participation activity.

| Company | Role | Deadline | Created | Updated | Minimum CGPA | Eligible Branches | Eligible Count | Viewed Count | Applied Count |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Amazon | SDE-1 | 2026-04-18 | 2026-04-01 | 2026-04-10 | 7.0 | CSE, IT, ECE | 320 | 210 | 148 |
| Infosys | Systems Engineer | 2026-04-22 | 2026-04-03 | 2026-04-11 | 6.0 | CSE, ECE, EEE, IT | 580 | 402 | 297 |
| TCS | Ninja | 2026-04-25 | 2026-04-05 | 2026-04-12 | 6.5 | All Branches | 760 | 540 | 420 |
| Deloitte | Analyst | 2026-04-20 | 2026-04-02 | 2026-04-09 | 7.2 | CSE, IT, MBA | 240 | 165 | 102 |
| Wipro | Project Engineer | 2026-04-27 | 2026-04-06 | 2026-04-12 | 6.0 | CSE, ECE, IT, MECH | 610 | 398 | 255 |

### 1.2 Job Description
This table gives the core drive title and the normal description shown to students. It is useful for understanding role fit and expectations before applying.

| Drive Title | Description |
| --- | --- |
| Amazon SDE-1 Hiring 2026 | Full-time software role with OA, two technical rounds, and HR interview. |
| Infosys Systems Engineer 2026 | Entry-level engineering role with aptitude, coding, and communication rounds. |
| TCS Ninja National Hiring | Pan-India fresher drive with aptitude, coding, and managerial discussion. |
| Deloitte Analyst Campus Hiring | Analyst role focused on problem-solving, communication, and business reasoning. |
| Wipro Project Engineer Drive | Fresher engineering role with online assessment and technical interview. |

### 1.3 Metrics (Branch-wise Viewed/Eligible/Applied)
This table shows branch-level participation behavior for each drive. Students can see where competition is highest and how their branch is performing.

| Branch | Total Viewed | Total Eligible | Total Applied |
| --- | --- | --- | --- |
| CSE | 220 | 260 | 180 |
| IT | 140 | 180 | 115 |
| ECE | 120 | 170 | 96 |
| EEE | 85 | 130 | 62 |
| MECH | 60 | 95 | 44 |

### 1.4 Eligible Students List
This table lists students eligible for the drive and whether they applied. It helps a student track active competition among peers.

| S.No | RegdNo | Student Name | Branch | Status |
| --- | --- | --- | --- | --- |
| 1 | 21CS101 | Akhil Reddy | CSE | Applied |
| 2 | 21CS118 | Bhavya N | CSE | NotApplied |
| 3 | 21IT044 | Charan Teja | IT | Applied |
| 4 | 21EC066 | Sravani K | ECE | Applied |
| 5 | 21EE031 | Nikhil Kumar | EEE | NotApplied |

### 1.5 Updates
This table captures all drive updates in a timeline format. It ensures students can track schedule and policy changes quickly.

| Date | Title | Content |
| --- | --- | --- |
| 2026-04-08 | Round 1 Schedule | Online assessment starts at 10:00 AM and closes at 1:00 PM. |
| 2026-04-09 | Eligibility Revision | Minimum CGPA remains 7.0; active backlogs must be 0. |
| 2026-04-10 | Hall Ticket Instructions | Download the hall ticket from the student portal before test day. |
| 2026-04-11 | Round 1 Results | Shortlist for technical round published in the drive dashboard. |
| 2026-04-12 | Technical Interview Slots | Interview slot booking opens at 6:00 PM. |

## 2) Student Application Round Report

### 2.1 Summary
This table summarizes each student application context with eligibility, timestamps, and round totals. It gives a complete snapshot before reading round-wise records.

| Student Name | RegdNo | Branch | Section | Company | Role | Deadline | LastUpdated | CreatedOn | MinCGPA | Backlogs | Total Rounds | Round-wise total count |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Akhil Reddy | 21CS101 | CSE | A | Amazon | SDE-1 | 2026-04-18 | 2026-04-12 | 2026-04-03 | 7.0 | 0 | 4 | R1:148, R2:60, R3:20, R4:8 |
| Bhavya N | 21CS118 | CSE | A | Infosys | Systems Engineer | 2026-04-22 | 2026-04-11 | 2026-04-04 | 6.0 | 0 | 3 | R1:297, R2:170, R3:95 |
| Charan Teja | 21IT044 | IT | B | TCS | Ninja | 2026-04-25 | 2026-04-12 | 2026-04-05 | 6.5 | 0 | 3 | R1:420, R2:260, R3:120 |
| Sravani K | 21EC066 | ECE | C | Deloitte | Analyst | 2026-04-20 | 2026-04-10 | 2026-04-04 | 7.2 | 1 | 3 | R1:102, R2:48, R3:19 |
| Nikhil Kumar | 21EE031 | EEE | B | Wipro | Project Engineer | 2026-04-27 | 2026-04-12 | 2026-04-06 | 6.0 | 0 | 3 | R1:255, R2:140, R3:58 |

### 2.2 Round Table
This table shows round-level progression status per student/drive. It is useful to track movement through stages like Appeared, Shortlisted, Interviewed, and Selected.

| S.No | DriveID | Drive Name | Status |
| --- | --- | --- | --- |
| 1 | DRV-2026-041 | Amazon SDE-1 | Appeared |
| 2 | DRV-2026-041 | Amazon SDE-1 | Shortlisted |
| 3 | DRV-2026-041 | Amazon SDE-1 | Interviewed |
| 4 | DRV-2026-052 | Infosys Systems Engineer | Cleared |
| 5 | DRV-2026-061 | TCS Ninja | Selected |

## 3) Overall Students Data of Application Round Report

### 3.1 Summary
This table gives company-role level round outcome totals across all students. It helps compare conversion performance across different drives.

| CompanyName | JobRole | Total Applied | Total Cleared | Total Appeared | Total Shortlisted | Total Interviewed | Total Selected |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Amazon | SDE-1 | 148 | 120 | 148 | 60 | 20 | 8 |
| Infosys | Systems Engineer | 297 | 240 | 297 | 170 | 95 | 40 |
| TCS | Ninja | 420 | 350 | 420 | 260 | 120 | 55 |
| Deloitte | Analyst | 102 | 84 | 102 | 48 | 19 | 7 |
| Wipro | Project Engineer | 255 | 210 | 255 | 140 | 58 | 24 |

### 3.2 Student-wise Details (Round-wise status)
This table shows student-level round outcomes for cross-comparison within the same drive ecosystem. It is useful for understanding competition progression at peer level.

| S.No | Student Name | RegdNo | Branch | Round-wise status |
| --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | 21CS101 | CSE | OA: Appeared, Tech1: Cleared, Tech2: Shortlisted, HR: Interviewed |
| 2 | Bhavya N | 21CS118 | CSE | OA: Cleared, Technical: Shortlisted, HR: Selected |
| 3 | Charan Teja | 21IT044 | IT | OA: Appeared, Coding: Cleared, MR: Interviewed |
| 4 | Sravani K | 21EC066 | ECE | OA: Cleared, Case Round: Shortlisted, HR: Rejected |
| 5 | Nikhil Kumar | 21EE031 | EEE | OA: Appeared, Technical: Cleared, HR: Shortlisted |
