# Integrated Frontend & Backend Workflows

This document contains Mermaid diagrams showing how the frontend and backend interact, including typical user scenarios and data flows.

---

## 1. User Login Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Enter credentials
    FE->>BE: POST /login
    BE->>DB: Query user
    DB-->>BE: User data
    BE-->>FE: JWT Token / Error
    FE-->>User: Login Success / Failure
```

---

## 2. Application Submission Flow

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Fill application form
    FE->>BE: POST /applications
    BE->>DB: Store application
    DB-->>BE: Success
    BE-->>FE: Application submitted
    FE-->>User: Show confirmation
```

---

## 3. Announcement Fetch Flow

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Open Announcements
    FE->>BE: GET /announcements
    BE->>DB: Fetch announcements
    DB-->>BE: Announcements data
    BE-->>FE: Announcements JSON
    FE-->>User: Display announcements
```

---

---

## 4. User Registration Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Enter registration info
    FE->>BE: POST /register
    BE->>DB: Create user
    DB-->>BE: Success/Error
    BE-->>FE: Registration Success/Error
    FE-->>User: Show result
```

---

## 5. Document Upload Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Select file
    FE->>BE: POST /upload
    BE->>DB: Store file
    DB-->>BE: Upload result
    BE-->>FE: Upload Success/Error
    FE-->>User: Show result
```

---

## 6. Notification Delivery Scenario

```mermaid
sequenceDiagram
    participant System
    participant BE as Backend
    participant DB as Database
    participant FE as Frontend
    System->>BE: Trigger notification
    BE->>DB: Store notification
    BE-->>FE: Push notification
    FE-->>User: Show notification
```

---

## 7. Error Handling Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    User->>FE: Perform action
    FE->>BE: API call
    BE-->>FE: Error response
    FE-->>User: Show error message
```

---

## 8. User Logout Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    User->>FE: Click logout
    FE->>BE: POST /logout
    BE-->>FE: Logout success
    FE-->>User: Redirect to login
```

---

## 9. Profile View & Update Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database (GridFS)
    User->>FE: Navigate to profile
    FE->>BE: GET /profiles/me
    BE->>DB: Fetch profile data
    DB-->>BE: Profile details (with photo URL)
    BE-->>FE: Profile JSON
    FE-->>User: Display profile with photo
    User->>FE: Edit & save profile
    FE->>BE: PUT /profiles/me
    BE->>DB: Update profile
    DB-->>BE: Update success
    BE-->>FE: Updated profile
    FE-->>User: Show success message
    User->>FE: Upload profile photo
    FE->>BE: POST /profiles/photo (FormData)
    BE->>DB: Save photo to GridFS
    DB-->>BE: Photo URL
    BE->>DB: Update profile with photo URL
    BE-->>FE: Updated profile
    FE-->>User: Show updated photo in navbar
```

---

## 10. Drive Listing & Details Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Open drives page
    FE->>BE: GET /drives/active
    BE->>DB: Query active drives
    BE->>DB: Get valid student profiles
    BE->>DB: Count applications per drive
    BE->>BE: Calculate eligibleCount & appliedCount
    DB-->>BE: Drives list with metrics
    BE-->>FE: Drives JSON (with transparency metrics)
    FE-->>User: Display drive cards with eligible/applied counts
    User->>FE: Click on drive
    FE->>BE: GET /drives/:id
    BE->>DB: Fetch drive details
    BE->>DB: Increment view count
    DB-->>BE: Drive data
    BE-->>FE: Drive details JSON
    FE-->>User: Show drive details
    User->>FE: Request drive stats
    FE->>BE: GET /drives/:id/stats
    BE->>DB: Aggregate application statistics
    DB-->>BE: Stats data (total, pending, accepted, rejected)
    BE-->>FE: Stats JSON
    FE-->>User: Display application stats
```

---

## 11. Application to Drive Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant Modal as ApplyConfirmModal
    participant BE as Backend
    participant DB as Database
    User->>FE: Click apply on drive
    FE->>Modal: Open confirmation modal
    Modal-->>User: Show drive summary (Company, Role, CTC, Deadline)
    User->>Modal: Choose action
    alt Cancel
        Modal->>FE: Close modal
    else View Details
        Modal->>FE: Navigate to drive details
    else Apply Now
        Modal->>FE: Proceed with application
        FE->>BE: POST /drives/:id/apply
        BE->>DB: Check eligibility
        DB-->>BE: Eligibility result
        alt Not Eligible
            BE-->>FE: 400 Error - Not eligible
            FE-->>User: Show error message
        else Already Applied
            BE->>DB: Check existing application
            DB-->>BE: Application exists
            BE-->>FE: 400 Error - Already applied
            FE-->>User: Show error message
        else Eligible
            BE->>DB: Create application
            BE->>DB: Create notification
            DB-->>BE: Success
            BE-->>FE: 201 Application created
            FE-->>User: Show success message
        end
    end
```

---

## 12. View My Applications Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Navigate to applications
    FE->>BE: GET /applications/me
    BE->>DB: Query user applications
    DB-->>BE: Applications with drives
    BE-->>FE: Applications JSON
    FE-->>User: Display applications list
    User->>FE: Click application
    FE->>BE: GET /applications/:id
    BE->>DB: Fetch application details
    DB-->>BE: Application data
    BE-->>FE: Application JSON
    FE-->>User: Show application details
```

---

## 13. Application Withdrawal Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Click withdraw on application
    FE->>BE: POST /applications/:id/withdraw
    BE->>DB: Update application status
    BE->>DB: Create notification
    DB-->>BE: Success
    BE-->>FE: 200 Withdrawal confirmed
    FE-->>User: Show confirmation
```

---

## 14. Document Download Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database (GridFS)
    User->>FE: Click download button
    FE->>BE: GET /documents/:id/download
    BE->>DB: Retrieve file from GridFS
    DB-->>BE: File binary
    BE-->>FE: Stream file
    FE-->>User: Download file
```

---

## 15. Document Delete Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database (GridFS)
    User->>FE: Click delete document
    FE->>BE: DELETE /documents/:id
    BE->>DB: Check ownership
    DB-->>BE: Ownership confirmed
    BE->>DB: Delete from GridFS
    BE->>DB: Delete document record
    DB-->>BE: Success
    BE-->>FE: 200 Deleted
    FE-->>User: Show success & refresh list
```

---

## 16. Calendar Events & RSVP Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Open calendar
    FE->>BE: GET /calendar/events?start=&end=
    BE->>DB: Query events by date range
    DB-->>BE: Events list
    BE-->>FE: Events JSON
    FE-->>User: Display calendar with events
    User->>FE: Click RSVP on event
    FE->>BE: POST /calendar/events/:id/rsvp
    BE->>DB: Add user to attendees
    BE->>DB: Create notification
    DB-->>BE: Success
    BE-->>FE: 200 RSVP confirmed
    FE-->>User: Show confirmation
```

---

## 17. Announcement Read & Mark Read Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Click on announcement
    FE->>BE: GET /announcements/:id
    BE->>DB: Fetch announcement
    BE->>DB: Increment view count
    DB-->>BE: Announcement data
    BE-->>FE: Announcement JSON
    FE-->>User: Display full announcement
    User->>FE: Click mark as read
    FE->>BE: POST /announcements/:id/read
    BE->>DB: Add user to readBy array
    DB-->>BE: Success
    BE-->>FE: 200 Marked as read
    FE-->>User: Update UI
```

---

## 18. Notification Management Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Open notifications
    FE->>BE: GET /notifications
    BE->>DB: Query user notifications
    DB-->>BE: Notifications list
    BE-->>FE: Notifications JSON
    FE-->>User: Display notifications
    User->>FE: Click notification
    FE->>BE: POST /notifications/:id/read
    BE->>DB: Set isRead to true
    DB-->>BE: Success
    BE-->>FE: 200 Updated
    FE-->>User: Update badge & navigate
```

---

## 19. Global Search Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Enter search query
    FE->>BE: GET /drives?search=query
    FE->>BE: GET /applications?search=query
    FE->>BE: GET /documents?search=query
    BE->>DB: Search drives collection
    BE->>DB: Search applications collection
    BE->>DB: Search documents collection
    DB-->>BE: Search results
    BE-->>FE: Combined results JSON
    FE-->>User: Display categorized results
```

---

## 20. Token Expiry & Re-authentication Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    User->>FE: Perform action
    FE->>BE: API call with expired token
    BE-->>FE: 401 Unauthorized
    FE->>FE: Clear token & context
    FE-->>User: Redirect to login
    User->>FE: Re-login
    FE->>BE: POST /login
    BE-->>FE: New JWT token
    FE-->>User: Return to dashboard
```

---

## 21. Application Statistics Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Open dashboard
    FE->>BE: GET /applications/stats
    BE->>DB: Aggregate statistics
    DB-->>BE: Stats data
    BE-->>FE: Statistics JSON
    FE-->>User: Display charts & metrics
```

---

## 22. Check Resume Availability Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Attempt to apply to drive
    FE->>BE: GET /documents/has-resume
    BE->>DB: Check for resume
    DB-->>BE: Resume status
    alt No Resume
        BE-->>FE: 200 {hasResume: false}
        FE-->>User: Prompt to upload resume
    else Has Resume
        BE-->>FE: 200 {hasResume: true}
        FE-->>User: Allow application
    end
```

---

## 23. Eligibility Check Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: View drive details
    FE->>BE: GET /eligibility/:driveId
    BE->>DB: Get drive criteria
    BE->>DB: Get user profile
    DB-->>BE: Criteria & profile data
    BE->>BE: Check CGPA, year, etc.
    alt Not Eligible
        BE-->>FE: {eligible: false, reasons: [...]}
        FE-->>User: Show ineligibility message
    else Eligible
        BE-->>FE: {eligible: true}
        FE-->>User: Show apply button
    end
```

---

## 24. File Validation Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    User->>FE: Select file to upload
    FE->>FE: Validate file size & type
    alt Invalid File
        FE-->>User: Show error message
    else Valid File
        FE->>BE: POST /documents (FormData)
        BE->>BE: Validate file (type, size, virus scan)
        alt Backend Validation Failed
            BE-->>FE: 400 Invalid file
            FE-->>User: Show error message
        else Valid
            BE->>DB: Save to GridFS
            DB-->>BE: File ID
            BE-->>FE: 201 Upload success
            FE-->>User: Show success message
        end
    end
```

---

## 25. Profile Photo Upload Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database (GridFS)
    User->>FE: Navigate to profile
    FE->>BE: GET /profiles/me
    BE->>DB: Fetch profile
    DB-->>BE: Profile data
    BE-->>FE: Profile JSON
    FE-->>User: Display profile
    User->>FE: Click upload photo
    FE-->>User: Open file picker
    User->>FE: Select image file
    FE->>FE: Preview & validate (size, type)
    User->>FE: Confirm upload
    FE->>BE: POST /profiles/photo (FormData)
    BE->>BE: Validate image (type, size, dimensions)
    alt Invalid Image
        BE-->>FE: 400 Invalid photo
        FE-->>User: Show error message
    else Valid Image
        BE->>DB: Save to GridFS
        DB-->>BE: Photo URL
        BE->>DB: Update profile with photo URL
        BE-->>FE: 200 Updated profile
        FE->>FE: Update navbar photo
        FE->>FE: Update profile page photo
        FE-->>User: Show success message
    end
```

---

## 26. Drive Updates Scenario

```mermaid
sequenceDiagram
    participant Admin
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    participant Students
    Admin->>FE: Navigate to drive details
    Admin->>FE: Click "Post Update"
    FE-->>Admin: Open update modal
    Admin->>FE: Enter update content
    FE->>BE: POST /drives/:id/updates
    BE->>DB: Create drive_update record
    BE->>DB: Create notifications for applicants
    DB-->>BE: Update created
    BE-->>FE: 201 Update posted
    FE-->>Admin: Show success & refresh
    Students->>FE: View drive details
    FE->>BE: GET /drives/:id/updates
    BE->>DB: Fetch updates for drive
    DB-->>BE: Updates list
    BE-->>FE: Updates JSON
    FE-->>Students: Display updates feed
```

---

## 27. Analytics Dashboard Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Navigate to Analytics
    FE->>BE: GET /analytics/personal
    FE->>BE: GET /analytics/branch
    FE->>BE: GET /analytics/companies
    BE->>DB: Aggregate personal stats
    BE->>DB: Aggregate branch stats
    BE->>DB: Aggregate company stats
    DB-->>BE: Analytics data
    BE-->>FE: Personal analytics JSON
    BE-->>FE: Branch analytics JSON
    BE-->>FE: Company analytics JSON
    FE->>FE: Render charts & graphs
    FE-->>User: Display analytics dashboard
    User->>FE: Click "View Skills Analytics"
    FE->>BE: GET /analytics/skills
    BE->>DB: Aggregate skills data
    DB-->>BE: Skills distribution
    BE-->>FE: Skills analytics JSON
    FE-->>User: Display skills trends
```

---

## 28. Support Directory Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Navigate to Support
    FE->>BE: GET /support/contacts
    FE->>BE: GET /support/hierarchy
    BE->>DB: Query placement_contacts
    BE->>DB: Organize by department & role
    DB-->>BE: Contacts list
    DB-->>BE: Hierarchy structure
    BE-->>FE: Contacts JSON
    BE-->>FE: Hierarchy JSON
    FE-->>User: Display directory with filters
    User->>FE: Filter by role "TPO"
    FE->>BE: GET /support/contacts/role/TPO
    BE->>DB: Query contacts with role=TPO
    DB-->>BE: Filtered contacts
    BE-->>FE: TPO contacts JSON
    FE-->>User: Display TPO contacts
```

---

## 29. Add Project to Profile Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Navigate to Profile
    User->>FE: Click "Add Project"
    FE-->>User: Open project form
    User->>FE: Fill project details
    User->>FE: Add tech stack, links
    FE->>BE: POST /profiles/projects
    BE->>DB: Validate project data
    alt Invalid Data
        BE-->>FE: 400 Validation error
        FE-->>User: Show error messages
    else Valid Data
        BE->>DB: Add to projects array
        DB-->>BE: Updated profile
        BE-->>FE: 201 Project added
        FE-->>User: Show success & refresh
    end
```

---

## 30. Add Work Experience Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: Navigate to Profile
    User->>FE: Click "Add Experience"
    FE-->>User: Open experience form
    User->>FE: Fill company, role, duration
    FE->>BE: POST /profiles/experience
    BE->>DB: Validate experience data
    alt Invalid Data
        BE-->>FE: 400 Validation error
        FE-->>User: Show error messages
    else Valid Data
        BE->>DB: Add to experience array
        DB-->>BE: Updated profile
        BE-->>FE: 201 Experience added
        FE-->>User: Show success & refresh
    end
```

---

## 31. Mark All Notifications Read Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: View notifications (unread badge visible)
    User->>FE: Click "Mark all as read"
    FE->>BE: POST /notifications/read-all
    BE->>DB: Update all user notifications (isRead: true)
    DB-->>BE: Update count
    BE-->>FE: 200 All marked read
    FE->>FE: Clear unread badge
    FE->>FE: Update notification styles
    FE-->>User: Show confirmation
```

---

## 32. Export Calendar Event to ICS Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    User->>FE: View calendar event details
    User->>FE: Click "Export to Calendar"
    FE->>BE: GET /calendar/events/:id/export
    BE->>BE: Generate ICS file
    BE->>BE: Format event data (title, time, location)
    BE-->>FE: Stream ICS file
    FE-->>User: Download .ics file
    User->>User: Import to Google/Outlook calendar
```

---

## 33. Toggle Important Event Scenario

```mermaid
sequenceDiagram
    participant User
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    User->>FE: View calendar events
    User->>FE: Click star icon on event
    FE->>BE: POST /calendar/events/:id/toggle-important
    BE->>DB: Toggle important flag
    DB-->>BE: Updated event
    BE-->>FE: 200 Event updated
    FE->>FE: Update star icon (filled/unfilled)
    FE->>FE: Re-order events (important first)
    FE-->>User: Visual feedback
```

---

## 34. Check Eligible Students for Drive Scenario

```mermaid
sequenceDiagram
    participant Admin
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    Admin->>FE: View drive details
    Admin->>FE: Click "View Eligible Students"
    FE->>BE: GET /drives/:id/eligible-students
    BE->>DB: Get drive eligibility criteria
    BE->>DB: Query all student profiles
    BE->>BE: Filter by CGPA, year, branch, etc.
    BE->>BE: Calculate eligibility for each
    DB-->>BE: Eligible students list
    BE-->>FE: 200 Eligible students JSON
    FE-->>Admin: Display table with filters
    FE-->>Admin: Show eligibility breakdown
```

---

## 35. Application Status Update by Admin Scenario

```mermaid
sequenceDiagram
    participant Admin
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    participant Student
    Admin->>FE: View application details
    Admin->>FE: Select new status (Shortlisted/Rejected/Selected)
    FE->>BE: POST /applications/:id/status
    BE->>DB: Update application status
    BE->>DB: Create notification for student
    DB-->>BE: Update successful
    BE-->>FE: 200 Status updated
    FE-->>Admin: Show success & refresh
    Student->>FE: Check notifications
    FE-->>Student: "Your application status updated to Shortlisted"
```

---

## 36. Application Feedback by Admin Scenario

```mermaid
sequenceDiagram
    participant Admin
    participant FE as Frontend
    participant BE as Backend
    participant DB as Database
    participant Student
    Admin->>FE: View application details
    Admin->>FE: Click "Add Feedback"
    FE-->>Admin: Open feedback modal
    Admin->>FE: Enter feedback text
    FE->>BE: POST /applications/:id/feedback
    BE->>DB: Add feedback to application
    BE->>DB: Create notification for student
    DB-->>BE: Feedback saved
    BE-->>FE: 201 Feedback added
    FE-->>Admin: Show success & close modal
    Student->>FE: View application details
    FE->>BE: GET /applications/:id
    BE-->>FE: Application with feedback
    FE-->>Student: Display feedback section
```

---
