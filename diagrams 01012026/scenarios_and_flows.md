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
