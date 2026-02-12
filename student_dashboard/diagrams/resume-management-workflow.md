```mermaid
flowchart TD
    Start([Student Applies to Drive]) --> CheckResume{Resume Required?}
    
    CheckResume -->|No| DirectApply[Apply Directly]
    CheckResume -->|Yes| OpenDialog[Open Resume Selection Dialog]
    
    OpenDialog --> SelectOption{Choose Option}
    
    SelectOption -->|Profile Resume| UseProfile[Use Existing Profile Resume]
    SelectOption -->|New Upload| UploadNew[Upload Drive-Specific Resume]
    SelectOption -->|Existing| UseExisting[Use Existing Drive Resume]
    
    UploadNew --> ValidateFile{Validate File}
    ValidateFile -->|Invalid| ShowError[Show Error Message]
    ValidateFile -->|Valid| ProcessUpload[Process Upload]
    ShowError --> UploadNew
    
    UseProfile --> PrepareData[Prepare Resume Data]
    ProcessUpload --> PrepareData
    UseExisting --> PrepareData
    
    PrepareData --> SubmitApp[Submit Application with Resume]
    DirectApply --> SubmitApp
    
    SubmitApp --> SaveToDB[(Save to Database)]
    SaveToDB --> SendNotif[Send Confirmation Notification]
    SendNotif --> AppCreated([Application Created])
    
    AppCreated --> ViewApp[Student Views Application]
    ViewApp --> CheckStatus{Check Application Status}
    
    CheckStatus -->|Applied/Shortlisted| ShowUpdate[Show Update Button]
    CheckStatus -->|Interview/Selected/Rejected| LockResume[Lock Resume - No Updates]
    
    ShowUpdate --> ClickUpdate{Student Clicks Update?}
    ClickUpdate -->|No| ViewOnly[View Current Resume]
    ClickUpdate -->|Yes| OpenUpdateDialog[Open Resume Update Dialog]
    
    OpenUpdateDialog --> SelectNewOption{Choose Option}
    
    SelectNewOption -->|Keep Current| CancelUpdate[Cancel Update]
    SelectNewOption -->|Profile| UpdateToProfile[Switch to Profile Resume]
    SelectNewOption -->|Upload New| UploadNewVersion[Upload New Version]
    
    UpdateToProfile --> SaveHistory[Save Current to History]
    UploadNewVersion --> ValidateNewFile{Validate File}
    
    ValidateNewFile -->|Invalid| ShowUpdateError[Show Error]
    ValidateNewFile -->|Valid| SaveHistory
    ShowUpdateError --> UploadNewVersion
    
    SaveHistory --> UpdateDB[(Update Application)]
    UpdateDB --> NotifyUpdate[Send Update Notification]
    NotifyUpdate --> ShowSuccess[Show Success Message]
    ShowSuccess --> RefreshView[Refresh Application View]
    
    RefreshView --> ViewApp
    CancelUpdate --> ViewOnly
    LockResume --> ViewOnly
    
    ViewOnly --> ViewHistory{View History?}
    ViewHistory -->|Yes| ShowVersions[Display Resume Versions]
    ViewHistory -->|No| End([End])
    ShowVersions --> End
    
    style Start fill:#4CAF50,color:#fff
    style AppCreated fill:#2196F3,color:#fff
    style End fill:#FF9800,color:#fff
    style SaveToDB fill:#9C27B0,color:#fff
    style UpdateDB fill:#9C27B0,color:#fff
    style LockResume fill:#f44336,color:#fff
    style ShowSuccess fill:#4CAF50,color:#fff
```

## Resume Management State Diagram

```mermaid
stateDiagram-v2
    [*] --> NoResume: Application Created
    
    NoResume --> ProfileResume: Use Profile Resume
    NoResume --> DriveResume: Upload Drive-Specific
    
    ProfileResume --> DriveResume: Update to Drive-Specific
    DriveResume --> ProfileResume: Revert to Profile
    DriveResume --> DriveResume_v2: Update Version
    
    ProfileResume --> Locked: Status → Interview
    DriveResume --> Locked: Status → Interview
    DriveResume_v2 --> Locked: Status → Interview
    
    Locked --> Selected: Final Status
    Locked --> Rejected: Final Status
    
    Selected --> [*]
    Rejected --> [*]
    
    note right of NoResume
        Initial state after
        application creation
    end note
    
    note right of Locked
        No updates allowed
        - Interview stage
        - Selected
        - Rejected
    end note
    
    note left of DriveResume_v2
        History maintained
        Previous versions
        accessible
    end note
```

## Component Interaction Diagram

```mermaid
graph TB
    subgraph "Frontend Components"
        ApplyModal[ApplyModal]
        ResumeDialog[ResumeUploadDialog]
        ResumeManager[ApplicationResumeManager]
        AppDetail[ApplicationDetail Page]
    end
    
    subgraph "Services Layer"
        DriveService[driveService]
        AppService[applicationService]
        DocService[documentService]
    end
    
    subgraph "Backend API"
        DriveAPI[/drives/:id/apply]
        AppAPI[/applications/:id/resume]
        HistoryAPI[/applications/:id/resume/history]
    end
    
    subgraph "Database"
        AppDB[(Applications)]
        DocDB[(Documents)]
        DriveDB[(Drives)]
    end
    
    ApplyModal -->|Select Resume| ResumeDialog
    ResumeDialog -->|Resume Data| ApplyModal
    ApplyModal -->|Submit Application| DriveService
    
    AppDetail -->|Display & Update| ResumeManager
    ResumeManager -->|Update Request| ResumeDialog
    ResumeManager -->|Fetch History| AppService
    
    DriveService -->|POST| DriveAPI
    AppService -->|POST| AppAPI
    AppService -->|GET| HistoryAPI
    
    ResumeDialog -->|Upload File| DocService
    
    DriveAPI -->|Create Application| AppDB
    AppAPI -->|Update Resume| AppDB
    HistoryAPI -->|Fetch History| AppDB
    
    AppDB -->|References| DocDB
    AppDB -->|Linked to| DriveDB
    
    style ApplyModal fill:#e3f2fd
    style ResumeDialog fill:#e3f2fd
    style ResumeManager fill:#e3f2fd
    style AppDetail fill:#e3f2fd
    
    style DriveService fill:#fff3e0
    style AppService fill:#fff3e0
    style DocService fill:#fff3e0
    
    style DriveAPI fill:#f3e5f5
    style AppAPI fill:#f3e5f5
    style HistoryAPI fill:#f3e5f5
    
    style AppDB fill:#e8f5e9
    style DocDB fill:#e8f5e9
    style DriveDB fill:#e8f5e9
```

## Data Flow Sequence

```mermaid
sequenceDiagram
    actor Student
    participant Modal as ApplyModal
    participant Dialog as ResumeUploadDialog
    participant Service as applicationService
    participant API as Backend API
    participant DB as Database
    participant Notify as Notification System
    
    Student->>Modal: Click "Apply to Drive"
    activate Modal
    Modal->>Dialog: Open Resume Selection
    activate Dialog
    
    Student->>Dialog: Choose Resume Option
    alt Upload New File
        Dialog->>Dialog: Validate File
        Dialog-->>Student: Show Upload Progress
        Dialog->>Service: Upload Resume
        Service->>API: POST /documents
        API->>DB: Store Document
        DB-->>API: Return Document ID
        API-->>Service: Document Created
    else Use Profile Resume
        Dialog->>Service: Fetch Profile Resume
        Service-->>Dialog: Resume Data
    end
    
    Dialog-->>Modal: Resume Selected
    deactivate Dialog
    
    Student->>Modal: Confirm Application
    Modal->>Service: Submit Application
    activate Service
    Service->>API: POST /drives/:id/apply
    activate API
    API->>DB: Create Application
    DB->>DB: Store Resume Reference
    DB->>DB: Initialize History Array
    DB-->>API: Application Created
    API->>Notify: Send Notification
    Notify-->>Student: Email/SMS Confirmation
    API-->>Service: Success
    deactivate API
    Service-->>Modal: Application Submitted
    deactivate Service
    Modal-->>Student: Show Success & Redirect
    deactivate Modal
    
    Note over Student,DB: --- Later: Student Updates Resume ---
    
    Student->>Service: View Application
    Service->>API: GET /applications/:id
    API->>DB: Fetch Application
    DB-->>API: Application Data
    API-->>Service: Application Details
    Service-->>Student: Display Application
    
    Student->>Service: Click Update Resume
    Service->>Dialog: Open Update Dialog
    activate Dialog
    
    Student->>Dialog: Select New Resume
    Dialog->>Service: Submit Update
    activate Service
    Service->>API: POST /applications/:id/resume
    activate API
    
    API->>DB: Get Current Resume
    DB-->>API: Current Resume Data
    API->>DB: Save to History
    API->>DB: Update with New Resume
    API->>DB: Update lastResumeUpdate
    DB-->>API: Update Successful
    
    API->>Notify: Send Update Notification
    Notify-->>Student: Email Confirmation
    
    API-->>Service: Resume Updated
    deactivate API
    Service-->>Dialog: Success
    deactivate Service
    Dialog-->>Student: Show Success Message
    deactivate Dialog
```

## Resume Update Rules

```mermaid
graph LR
    subgraph "Application Lifecycle"
        A[Applied] -->|Allowed ✅| B[Shortlisted]
        B -->|Allowed ✅| C{Update Deadline?}
        C -->|Before Deadline| D[Interview]
        C -->|After Deadline| D
        D -->|Locked 🔒| E[Selected/Rejected]
    end
    
    subgraph "Resume Update Permissions"
        P1[Profile Resume Switch] -->|Always Available| A
        P1 -->|Always Available| B
        P1 -->|Not Allowed| D
        P1 -->|Not Allowed| E
        
        P2[New Upload] -->|Allowed if drive permits| A
        P2 -->|Allowed if drive permits| B
        P2 -->|Not Allowed| D
        P2 -->|Not Allowed| E
    end
    
    style A fill:#4CAF50,color:#fff
    style B fill:#4CAF50,color:#fff
    style D fill:#f44336,color:#fff
    style E fill:#9E9E9E,color:#fff
```
