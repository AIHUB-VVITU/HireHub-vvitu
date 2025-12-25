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

*Add more integrated flows for other scenarios as your project grows!*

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
