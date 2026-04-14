# Parent Data Export

This document captures the parent-side export design. The parent view is not a college administration view; it is a child-first progress view that shows only the logged-in parent's own child, their applications, their alerts, and their assigned counselor contact.

## 1) Child Placement Overview

### 1.1 Summary
This table gives a quick snapshot of the logged-in parent's child and the current placement position. It is the only student record the parent should see in this view.

| Student Name | RegdNo | Branch | CGPA | Applied Drives | Shortlisted Drives | Interviewed Drives | Selected Drives |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Akhil Reddy | 21CS101 | CSE | 8.2 | 8 | 3 | 2 | 1 |

### 1.2 Latest Placement Status
This table shows the current end state for the child's most important drives. It is useful for quick review without opening the full application history.

| S.No | Student Name | Company | Role | Latest Status | Updated On |
| --- | --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | Amazon | SDE-1 | Interviewed | 2026-04-11 |

### 1.3 Eligibility Snapshot
This table shows whether the child is currently meeting the drive eligibility pattern. It helps parents understand why an opportunity may or may not be visible.

| S.No | Student Name | Branch | Minimum CGPA | Student CGPA | Backlogs | Eligible Drives | Ineligible Drives |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | CSE | 7.0 | 8.2 | 0 | 8 | 1 |

## 2) Child Application Round Report

### 2.1 Summary
This table summarizes the child's application journey across drives and rounds. It gives parents a simple view of how far their child is moving inside the hiring process.

| Student Name | RegdNo | Branch | Company | Role | Deadline | LastUpdated | CreatedOn | MinCGPA | Backlogs | Total Rounds | Round-wise total count |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Akhil Reddy | 21CS101 | CSE | Amazon | SDE-1 | 2026-04-18 | 2026-04-11 | 2026-04-03 | 7.0 | 0 | 4 | R1:148, R2:60, R3:20, R4:8 |

### 2.2 Round Progress Detail
This table shows the stage-by-stage result for the logged-in child's drive only. It helps parents understand where their child is succeeding or getting stuck.

| S.No | DriveID | Drive Name | Status |
| --- | --- | --- | --- |
| 1 | DRV-2026-041 | Amazon SDE-1 | Interviewed |

## 3) Parent Support and Alert View

### 3.1 Summary
This table shows alerts that matter to parents. It is useful for follow-up on deadlines, documents, interviews, and counselor coordination.

| Date | Alert Type | Title | Priority | Status |
| --- | --- | --- | --- | --- |
| 2026-04-08 | Deadline | Amazon OA registration closing soon | High | Open |
| 2026-04-09 | Interview | Infosys technical slot booking available | High | Open |
| 2026-04-10 | Document | Resume upload required for TCS | Medium | Open |
| 2026-04-11 | Result | Deloitte shortlist published | High | Open |
| 2026-04-11 | Meeting | Counselor review recommended | Medium | Open |

### 3.2 Assigned Counselor Contact
This table shows the assigned counselor for the logged-in parent and their child. It is the main support bridge in the parent view, and it should return only the parent's own record.

| Student Name | Counselor Name | Counselor Email |
| --- | --- | --- |
| Akhil Reddy | Priya Sharma | counselor1@hirehub.edu |

## 4) Overall Child Application Round Report

### 4.1 Summary
This table presents company-role level conversion totals for the parent's child only. It helps parents understand their child's performance across drives without comparing other students.

| CompanyName | JobRole | Total Applied | Total Cleared | Total Appeared | Total Shortlisted | Total Interviewed | Total Selected |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Amazon | SDE-1 | 148 | 120 | 148 | 60 | 20 | 8 |

### 4.2 Parent Action View
This table translates the child's current status into the next parent action. It keeps the view practical instead of purely descriptive.

| S.No | Student Name | Current Stage | Risk Indicator | Suggested Parent Action |
| --- | --- | --- | --- | --- |
| 1 | Akhil Reddy | Interviewed | Low | Encourage interview readiness and keep counselor contact active |

## Where the Parent View Fits

The parent view sits below the student view and counselor view in scope. It should show only the child's data, the child's applications, the child's alerts, and the counselor contact path. It should not expose department-level or college-wide governance metrics, because the parent's job is support and awareness, not administration.

In practical terms, the parent view answers four questions: what has my child applied to, where is my child in the process, what action is needed next, and whom should I contact if support is needed.

## Application Scope

This export is applied per logged-in parent account. When a parent opens the dashboard, the system should filter all tables to that parent's linked student only. No other student's data, parent details, or comparison rows should be shown.