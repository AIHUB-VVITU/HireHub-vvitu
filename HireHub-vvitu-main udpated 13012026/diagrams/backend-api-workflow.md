# Backend API Workflow - Complete System Flow

```mermaid
flowchart TD
    Start(("Client Request<br/>Arrives"))
    
    Start --> RequestType{"Request<br/>Type?"}
    
    %% AUTH FLOW
    RequestType -->|POST /auth/signup| SignupReq["Signup Request<br/>- Validate data<br/>- Check existing user"]
    
    SignupReq --> SignupCheck{"User<br/>Exists?"}
    SignupCheck -->|Yes| SignupError["Return 400<br/>User already exists"]
    SignupCheck -->|No| HashPassword["Hash Password<br/>- bcrypt hashing"]
    HashPassword --> CreateUser["Create User in DB<br/>- users collection<br/>- profiles collection"]
    CreateUser --> SignupSuccess["Return 201<br/>User created"]
    
    RequestType -->|POST /auth/login| LoginReq["Login Request<br/>- Validate credentials"]
    
    LoginReq --> FindUser["Find User in DB<br/>- Query users collection"]
    FindUser --> UserExists{"User<br/>Found?"}
    UserExists -->|No| LoginError["Return 401<br/>Invalid credentials"]
    UserExists -->|Yes| VerifyPassword["Verify Password<br/>- Compare hashed"]
    
    VerifyPassword --> PasswordMatch{"Password<br/>Matches?"}
    PasswordMatch -->|No| LoginError
    PasswordMatch -->|Yes| GenerateToken["Generate JWT Token<br/>- Sign with secret<br/>- Add user data"]
    GenerateToken --> LoginSuccess["Return 200<br/>Token + User data"]
    
    %% PROTECTED ROUTES
    RequestType -->|Protected Route| AuthMiddleware["Auth Middleware<br/>- Extract token<br/>- Verify JWT"]
    
    AuthMiddleware --> TokenValid{"Token<br/>Valid?"}
    TokenValid -->|No| AuthError["Return 401<br/>Unauthorized"]
    TokenValid -->|Yes| ExtractUser["Extract User Info<br/>- Email, role, rollNumber"]
    
    ExtractUser --> RouteType{"Which<br/>Route?"}
    
    %% DRIVES FLOW
    RouteType -->|GET /drives| GetDrives["Get All Drives<br/>- Query drives collection<br/>- Apply filters<br/>- Calculate transparency metrics"]
    GetDrives --> DrivesPaginate["Paginate Results<br/>- Sort by date"]
    DrivesPaginate --> DrivesResponse["Return 200<br/>Drives list"]
    
    RouteType -->|GET /drives/active| GetActiveDrives["Get Active Drives<br/>- Filter by status<br/>- Check deadlines"]
    GetActiveDrives --> ActiveDrivesDB["Query Database<br/>- status: 'active'<br/>- deadline >= today"]
    ActiveDrivesDB --> ActiveDrivesResponse["Return 200<br/>Active drives"]
    
    RouteType -->|GET /drives/:id| GetDriveDetail["Get Drive Details<br/>- Find by ID<br/>- Increment view count<br/>- Include transparency metrics"]
    GetDriveDetail --> DriveExists{"Drive<br/>Exists?"}
    DriveExists -->|No| NotFoundError["Return 404<br/>Drive not found"]
    DriveExists -->|Yes| CalculateMetrics["Calculate Metrics<br/>- Eligible students count<br/>- Applied count<br/>- View count"]
    CalculateMetrics --> DriveDetailResponse["Return 200<br/>Drive details + metrics"]
    
    RouteType -->|GET /drives/:id/stats| GetDriveStats["Get Drive Statistics<br/>- Eligible count<br/>- Applied count<br/>- Shortlisted/Selected counts"]
    GetDriveStats --> StatsCalculation["Calculate Stats<br/>- Valid student profiles<br/>- Application breakdown<br/>- Rates calculation"]
    StatsCalculation --> DriveStatsResponse["Return 200<br/>Drive statistics"]
    
    RouteType -->|POST /drives/:id/apply| ApplyDrive["Apply to Drive<br/>- Validate application"]
    ApplyDrive --> CheckEligibility["Check Eligibility<br/>- CGPA, year, etc."]
    
    CheckEligibility --> IsEligible{"Is<br/>Eligible?"}
    IsEligible -->|No| EligibilityError["Return 400<br/>Not eligible"]
    IsEligible -->|Yes| CheckExisting["Check Existing<br/>Application"]
    
    CheckExisting --> AlreadyApplied{"Already<br/>Applied?"}
    AlreadyApplied -->|Yes| DuplicateError["Return 400<br/>Already applied"]
    AlreadyApplied -->|No| CreateApplication["Create Application<br/>- applications collection<br/>- Set status: pending"]
    CreateApplication --> SendNotification["Create Notification<br/>- Application received"]
    SendNotification --> ApplySuccess["Return 201<br/>Application created"]
    
    %% APPLICATIONS FLOW
    RouteType -->|GET /applications/me| GetMyApps["Get My Applications<br/>- Filter by user email"]
    GetMyApps --> QueryApps["Query Database<br/>- applications collection<br/>- Join with drives"]
    QueryApps --> AppsResponse["Return 200<br/>Applications list"]
    
    RouteType -->|GET /applications/stats| GetStats["Get Application Stats<br/>- Aggregate data"]
    GetStats --> AggregateStats["Aggregate Pipeline<br/>- Count by status<br/>- Calculate metrics"]
    AggregateStats --> StatsResponse["Return 200<br/>Statistics data"]
    
    RouteType -->|GET /applications/:id| GetAppDetail["Get Application Detail<br/>- Find by ID"]
    GetAppDetail --> AppExists{"Application<br/>Exists?"}
    AppExists -->|No| NotFoundError
    AppExists -->|Yes| OwnerCheck{"Is<br/>Owner?"}
    OwnerCheck -->|No| ForbiddenError["Return 403<br/>Forbidden"]
    OwnerCheck -->|Yes| AppDetailResponse["Return 200<br/>Application details"]
    
    RouteType -->|POST /applications/:id/withdraw| WithdrawApp["Withdraw Application<br/>- Validate request"]
    WithdrawApp --> CanWithdraw{"Can<br/>Withdraw?"}
    CanWithdraw -->|No| WithdrawError["Return 400<br/>Cannot withdraw"]
    CanWithdraw -->|Yes| UpdateStatus["Update Status<br/>- Set withdrawn"]
    UpdateStatus --> WithdrawNotif["Create Notification<br/>- Withdrawal confirmed"]
    WithdrawNotif --> WithdrawSuccess["Return 200<br/>Withdrawn successfully"]
    
    %% PROFILE FLOW
    RouteType -->|GET /profiles/me| GetProfile["Get My Profile<br/>- Find by email"]
    GetProfile --> ProfileDB["Query Database<br/>- profiles collection"]
    ProfileDB --> ProfileResponse["Return 200<br/>Profile data"]
    
    RouteType -->|PUT /profiles/me| UpdateProfile["Update Profile<br/>- Validate data"]
    UpdateProfile --> ValidateProfile["Validate Fields<br/>- CGPA, phone, etc."]
    ValidateProfile --> ProfileValid{"Data<br/>Valid?"}
    ProfileValid -->|No| ValidationError["Return 422<br/>Validation error"]
    ProfileValid -->|Yes| SaveProfile["Update Database<br/>- profiles collection"]
    SaveProfile --> ProfileUpdateSuccess["Return 200<br/>Profile updated"]
    
    %% DOCUMENTS FLOW
    RouteType -->|GET /documents| GetDocuments["Get My Documents<br/>- Filter by user"]
    GetDocuments --> DocsDB["Query Database<br/>- documents collection"]
    DocsDB --> DocsResponse["Return 200<br/>Documents list"]
    
    RouteType -->|POST /documents| UploadDocument["Upload Document<br/>- Validate file"]
    UploadDocument --> ValidateFile["Validate File<br/>- Type, size, name"]
    ValidateFile --> FileValid{"File<br/>Valid?"}
    FileValid -->|No| FileError["Return 400<br/>Invalid file"]
    FileValid -->|Yes| SaveToGridFS["Save to GridFS<br/>- Store file binary"]
    SaveToGridFS --> CreateDocRecord["Create Document Record<br/>- documents collection<br/>- Save file_id"]
    CreateDocRecord --> UploadSuccess["Return 201<br/>Document uploaded"]
    
    RouteType -->|GET /documents/:id/download| DownloadDoc["Download Document<br/>- Find by ID"]
    DownloadDoc --> DocExists{"Document<br/>Exists?"}
    DocExists -->|No| NotFoundError
    DocExists -->|Yes| RetrieveFile["Retrieve from GridFS<br/>- Get file binary"]
    RetrieveFile --> StreamFile["Stream File<br/>- Set headers"]
    StreamFile --> FileResponse["Return 200<br/>File stream"]
    
    RouteType -->|DELETE /documents/:id| DeleteDoc["Delete Document<br/>- Validate ownership"]
    DeleteDoc --> DocOwner{"Is<br/>Owner?"}
    DocOwner -->|No| ForbiddenError
    DocOwner -->|Yes| DeleteGridFS["Delete from GridFS<br/>- Remove binary"]
    DeleteGridFS --> DeleteRecord["Delete Record<br/>- documents collection"]
    DeleteRecord --> DeleteSuccess["Return 200<br/>Document deleted"]
    
    %% CALENDAR FLOW
    RouteType -->|GET /calendar/events| GetEvents["Get Calendar Events<br/>- Apply filters"]
    GetEvents --> FilterEvents["Filter Events<br/>- By date range<br/>- By type"]
    FilterEvents --> EventsDB["Query Database<br/>- calendar_events collection"]
    EventsDB --> EventsResponse["Return 200<br/>Events list"]
    
    RouteType -->|POST /calendar/events/:id/rsvp| RSVPEvent["RSVP to Event<br/>- Update attendance"]
    RSVPEvent --> EventExistsCheck{"Event<br/>Exists?"}
    EventExistsCheck -->|No| NotFoundError
    EventExistsCheck -->|Yes| UpdateRSVP["Update RSVP<br/>- Add user to attendees"]
    UpdateRSVP --> RSVPSuccess["Return 200<br/>RSVP confirmed"]
    
    %% ANNOUNCEMENTS FLOW
    RouteType -->|GET /announcements| GetAnnouncements["Get Announcements<br/>- Apply filters"]
    GetAnnouncements --> FilterAnnouncements["Filter Announcements<br/>- By type, date"]
    FilterAnnouncements --> AnnouncementsDB["Query Database<br/>- announcements collection"]
    AnnouncementsDB --> AnnouncementsResponse["Return 200<br/>Announcements list"]
    
    RouteType -->|GET /announcements/:id| GetAnnouncementDetail["Get Announcement Detail<br/>- Find by ID"]
    GetAnnouncementDetail --> AnnExists{"Announcement<br/>Exists?"}
    AnnExists -->|No| NotFoundError
    AnnExists -->|Yes| IncrementViews["Increment Views<br/>- Update view count"]
    IncrementViews --> AnnDetailResponse["Return 200<br/>Announcement details"]
    
    RouteType -->|POST /announcements/:id/read| MarkRead["Mark as Read<br/>- Update read status"]
    MarkRead --> UpdateReadBy["Update readBy Array<br/>- Add user email"]
    UpdateReadBy --> MarkReadSuccess["Return 200<br/>Marked as read"]
    
    %% NOTIFICATIONS FLOW
    RouteType -->|GET /notifications| GetNotifications["Get Notifications<br/>- Filter by user"]
    GetNotifications --> NotifDB["Query Database<br/>- notifications collection<br/>- Sort by date"]
    NotifDB --> NotifResponse["Return 200<br/>Notifications list"]
    
    RouteType -->|GET /notifications/unread/count| GetUnreadCount["Get Unread Count<br/>- Count unread notifications"]
    GetUnreadCount --> UnreadCountDB["Query Database<br/>- Filter by isRead: false"]
    UnreadCountDB --> UnreadCountResponse["Return 200<br/>Unread count"]
    
    RouteType -->|POST /notifications/:id/read| MarkNotifRead["Mark Notification Read<br/>- Update isRead"]
    MarkNotifRead --> UpdateNotif["Update Database<br/>- Set isRead: true"]
    UpdateNotif --> NotifReadSuccess["Return 200<br/>Notification read"]
    
    RouteType -->|POST /notifications/read-all| MarkAllRead["Mark All Read<br/>- Update all user notifications"]
    MarkAllRead --> UpdateAllNotif["Update Database<br/>- Set all isRead: true"]
    UpdateAllNotif --> AllReadSuccess["Return 200<br/>All marked read"]
    
    RouteType -->|DELETE /notifications/:id| DeleteNotif["Delete Notification<br/>- Remove notification"]
    DeleteNotif --> DeleteNotifDB["Delete from Database<br/>- notifications collection"]
    DeleteNotifDB --> DeleteNotifSuccess["Return 200<br/>Notification deleted"]
    
    %% ANALYTICS FLOW
    RouteType -->|GET /analytics/personal| GetPersonalAnalytics["Get Personal Analytics<br/>- User specific data"]
    GetPersonalAnalytics --> PersonalAnalyticsDB["Query Database<br/>- Applications, profile stats"]
    PersonalAnalyticsDB --> PersonalAnalyticsResponse["Return 200<br/>Personal analytics"]
    
    RouteType -->|GET /analytics/branch| GetBranchAnalytics["Get Branch Analytics<br/>- Department wise stats"]
    GetBranchAnalytics --> BranchAnalyticsDB["Aggregate Database<br/>- Placements by branch"]
    BranchAnalyticsDB --> BranchAnalyticsResponse["Return 200<br/>Branch analytics"]
    
    RouteType -->|GET /analytics/companies| GetCompanyAnalytics["Get Company Analytics<br/>- Company wise data"]
    GetCompanyAnalytics --> CompanyAnalyticsDB["Aggregate Database<br/>- Applications by company"]
    CompanyAnalyticsDB --> CompanyAnalyticsResponse["Return 200<br/>Company analytics"]
    
    RouteType -->|GET /analytics/skills| GetSkillsAnalytics["Get Skills Analytics<br/>- In-demand skills"]
    GetSkillsAnalytics --> SkillsAnalyticsDB["Aggregate Database<br/>- Skills from placements"]
    SkillsAnalyticsDB --> SkillsAnalyticsResponse["Return 200<br/>Skills analytics"]
    
    RouteType -->|GET /analytics/cgpa-distribution| GetCGPADistribution["Get CGPA Distribution<br/>- Placement by CGPA"]
    GetCGPADistribution --> CGPADistributionDB["Aggregate Database<br/>- CGPA ranges analysis"]
    CGPADistributionDB --> CGPADistributionResponse["Return 200<br/>CGPA distribution"]
    
    %% SUPPORT FLOW
    RouteType -->|GET /support/contacts| GetSupportContacts["Get Support Contacts<br/>- Placement team directory"]
    GetSupportContacts --> SupportContactsDB["Query Database<br/>- placement_contacts collection"]
    SupportContactsDB --> SupportContactsResponse["Return 200<br/>Contacts list"]
    
    RouteType -->|GET /support/contacts/role/:role| GetContactsByRole["Get Contacts by Role<br/>- Filter by role"]
    GetContactsByRole --> ContactsByRoleDB["Query Database<br/>- Filter by role"]
    ContactsByRoleDB --> ContactsByRoleResponse["Return 200<br/>Filtered contacts"]
    
    RouteType -->|GET /support/hierarchy| GetSupportHierarchy["Get Support Hierarchy<br/>- Organized structure"]
    GetSupportHierarchy --> SupportHierarchyDB["Query & Organize<br/>- Group by department"]
    SupportHierarchyDB --> SupportHierarchyResponse["Return 200<br/>Hierarchy structure"]
    
    %% CALENDAR EXTENDED FLOW
    RouteType -->|POST /calendar/events/:id/toggle-important| ToggleImportant["Toggle Important Event<br/>- Mark/unmark important"]
    ToggleImportant --> ToggleImportantDB["Update Database<br/>- Toggle important flag"]
    ToggleImportantDB --> ToggleImportantSuccess["Return 200<br/>Event updated"]
    
    RouteType -->|GET /calendar/events/:id/export| ExportEvent["Export Event to ICS<br/>- Generate calendar file"]
    ExportEvent --> GenerateICS["Generate ICS File<br/>- Create calendar format"]
    GenerateICS --> ICSResponse["Return ICS File<br/>- Download ready"]
    
    %% PROFILE EXTENDED FLOW
    RouteType -->|POST /profiles/photo| UploadProfilePhoto["Upload Profile Photo<br/>- Validate image"]
    UploadProfilePhoto --> ValidatePhoto["Validate Image<br/>- Type, size, dimensions"]
    ValidatePhoto --> PhotoValid{"Photo<br/>Valid?"}
    PhotoValid -->|No| PhotoError["Return 400<br/>Invalid photo"]
    PhotoValid -->|Yes| SavePhotoGridFS["Save to GridFS<br/>- Store image binary"]
    SavePhotoGridFS --> UpdateProfilePhoto["Update Profile<br/>- Set photo URL"]
    UpdateProfilePhoto --> PhotoUploadSuccess["Return 200<br/>Photo uploaded"]
    
    RouteType -->|POST /profiles/projects| AddProject["Add Project<br/>- Validate project data"]
    AddProject --> SaveProject["Save to Database<br/>- Add to projects array"]
    SaveProject --> ProjectAddSuccess["Return 201<br/>Project added"]
    
    RouteType -->|PUT /profiles/projects/:id| UpdateProject["Update Project<br/>- Modify project data"]
    UpdateProject --> UpdateProjectDB["Update Database<br/>- Modify projects array"]
    UpdateProjectDB --> ProjectUpdateSuccess["Return 200<br/>Project updated"]
    
    RouteType -->|DELETE /profiles/projects/:id| DeleteProject["Delete Project<br/>- Remove from profile"]
    DeleteProject --> DeleteProjectDB["Update Database<br/>- Remove from array"]
    DeleteProjectDB --> ProjectDeleteSuccess["Return 200<br/>Project deleted"]
    
    RouteType -->|POST /profiles/experience| AddExperience["Add Experience<br/>- Validate experience data"]
    AddExperience --> SaveExperience["Save to Database<br/>- Add to experience array"]
    SaveExperience --> ExperienceAddSuccess["Return 201<br/>Experience added"]
    
    RouteType -->|PUT /profiles/experience/:id| UpdateExperience["Update Experience<br/>- Modify experience data"]
    UpdateExperience --> UpdateExperienceDB["Update Database<br/>- Modify experience array"]
    UpdateExperienceDB --> ExperienceUpdateSuccess["Return 200<br/>Experience updated"]
    
    RouteType -->|DELETE /profiles/experience/:id| DeleteExperience["Delete Experience<br/>- Remove from profile"]
    DeleteExperience --> DeleteExperienceDB["Update Database<br/>- Remove from array"]
    DeleteExperienceDB --> ExperienceDeleteSuccess["Return 200<br/>Experience deleted"]
    
    RouteType -->|POST /profiles/achievements| AddAchievement["Add Achievement<br/>- Validate achievement data"]
    AddAchievement --> SaveAchievement["Save to Database<br/>- Add to achievements array"]
    SaveAchievement --> AchievementAddSuccess["Return 201<br/>Achievement added"]
    
    RouteType -->|DELETE /profiles/achievements/:id| DeleteAchievement["Delete Achievement<br/>- Remove from profile"]
    DeleteAchievement --> DeleteAchievementDB["Update Database<br/>- Remove from array"]
    DeleteAchievementDB --> AchievementDeleteSuccess["Return 200<br/>Achievement deleted"]
    
    RouteType -->|POST /profiles/certifications| AddCertification["Add Certification<br/>- Validate certification data"]
    AddCertification --> SaveCertification["Save to Database<br/>- Add to certifications array"]
    SaveCertification --> CertificationAddSuccess["Return 201<br/>Certification added"]
    
    RouteType -->|DELETE /profiles/certifications/:id| DeleteCertification["Delete Certification<br/>- Remove from profile"]
    DeleteCertification --> DeleteCertificationDB["Update Database<br/>- Remove from array"]
    DeleteCertificationDB --> CertificationDeleteSuccess["Return 200<br/>Certification deleted"]
    
    %% DRIVE EXTENDED FLOW
    RouteType -->|GET /drives/:id/eligible-students| GetEligibleStudents["Get Eligible Students<br/>- Calculate eligibility"]
    GetEligibleStudents --> CalculateEligibility["Calculate Eligibility<br/>- Match criteria with profiles"]
    CalculateEligibility --> EligibleStudentsResponse["Return 200<br/>Eligible students list"]
    
    RouteType -->|POST /drives/:id/updates| PostDriveUpdate["Post Drive Update<br/>- Admin announces update"]
    PostDriveUpdate --> CreateDriveUpdate["Create Update Record<br/>- drive_updates collection"]
    CreateDriveUpdate --> DriveUpdateSuccess["Return 201<br/>Update posted"]
    
    RouteType -->|GET /drives/:id/updates| GetDriveUpdates["Get Drive Updates<br/>- Fetch all updates"]
    GetDriveUpdates --> FetchDriveUpdates["Query Database<br/>- Filter by driveId"]
    FetchDriveUpdates --> DriveUpdatesResponse["Return 200<br/>Updates list"]
    
    %% APPLICATION EXTENDED FLOW
    RouteType -->|POST /applications/:id/status| UpdateAppStatus["Update Application Status<br/>- Admin changes status"]
    UpdateAppStatus --> UpdateStatusDB["Update Database<br/>- Set new status"]
    UpdateStatusDB --> StatusUpdateSuccess["Return 200<br/>Status updated"]
    
    RouteType -->|POST /applications/:id/feedback| AddAppFeedback["Add Application Feedback<br/>- Admin provides feedback"]
    AddAppFeedback --> SaveFeedbackDB["Save to Database<br/>- Add feedback to application"]
    SaveFeedbackDB --> FeedbackSuccess["Return 201<br/>Feedback added"]
    
    %% DOCUMENTS EXTENDED FLOW
    RouteType -->|GET /documents/has-resume| CheckResume["Check Has Resume<br/>- Verify resume exists"]
    CheckResume --> QueryResume["Query Database<br/>- Find resume document"]
    QueryResume --> ResumeStatusResponse["Return 200<br/>{ hasResume: boolean }"]
    
    %% ERROR HANDLING
    SignupError --> ErrorResponse["Error Response<br/>- Status code<br/>- Error message"]
    LoginError --> ErrorResponse
    AuthError --> ErrorResponse
    NotFoundError --> ErrorResponse
    ForbiddenError --> ErrorResponse
    EligibilityError --> ErrorResponse
    DuplicateError --> ErrorResponse
    WithdrawError --> ErrorResponse
    ValidationError --> ErrorResponse
    FileError --> ErrorResponse
    PhotoError --> ErrorResponse
    
    %% SUCCESS RESPONSES
    SignupSuccess --> SuccessResponse["Success Response<br/>- Status code<br/>- Data payload"]
    LoginSuccess --> SuccessResponse
    DrivesResponse --> SuccessResponse
    ActiveDrivesResponse --> SuccessResponse
    DriveDetailResponse --> SuccessResponse
    DriveStatsResponse --> SuccessResponse
    ApplySuccess --> SuccessResponse
    AppsResponse --> SuccessResponse
    StatsResponse --> SuccessResponse
    AppDetailResponse --> SuccessResponse
    WithdrawSuccess --> SuccessResponse
    ProfileResponse --> SuccessResponse
    ProfileUpdateSuccess --> SuccessResponse
    DocsResponse --> SuccessResponse
    UploadSuccess --> SuccessResponse
    FileResponse --> SuccessResponse
    DeleteSuccess --> SuccessResponse
    EventsResponse --> SuccessResponse
    RSVPSuccess --> SuccessResponse
    AnnouncementsResponse --> SuccessResponse
    AnnDetailResponse --> SuccessResponse
    MarkReadSuccess --> SuccessResponse
    NotifResponse --> SuccessResponse
    NotifReadSuccess --> SuccessResponse
    UnreadCountResponse --> SuccessResponse
    AllReadSuccess --> SuccessResponse
    DeleteNotifSuccess --> SuccessResponse
    PersonalAnalyticsResponse --> SuccessResponse
    BranchAnalyticsResponse --> SuccessResponse
    CompanyAnalyticsResponse --> SuccessResponse
    SkillsAnalyticsResponse --> SuccessResponse
    CGPADistributionResponse --> SuccessResponse
    SupportContactsResponse --> SuccessResponse
    ContactsByRoleResponse --> SuccessResponse
    SupportHierarchyResponse --> SuccessResponse
    ToggleImportantSuccess --> SuccessResponse
    ICSResponse --> SuccessResponse
    PhotoUploadSuccess --> SuccessResponse
    ProjectAddSuccess --> SuccessResponse
    ProjectUpdateSuccess --> SuccessResponse
    ProjectDeleteSuccess --> SuccessResponse
    ExperienceAddSuccess --> SuccessResponse
    ExperienceUpdateSuccess --> SuccessResponse
    ExperienceDeleteSuccess --> SuccessResponse
    AchievementAddSuccess --> SuccessResponse
    AchievementDeleteSuccess --> SuccessResponse
    CertificationAddSuccess --> SuccessResponse
    CertificationDeleteSuccess --> SuccessResponse
    EligibleStudentsResponse --> SuccessResponse
    DriveUpdateSuccess --> SuccessResponse
    DriveUpdatesResponse --> SuccessResponse
    StatusUpdateSuccess --> SuccessResponse
    FeedbackSuccess --> SuccessResponse
    ResumeStatusResponse --> SuccessResponse
    AnnouncementsResponse --> SuccessResponse
    AnnDetailResponse --> SuccessResponse
    MarkReadSuccess --> SuccessResponse
    NotifResponse --> SuccessResponse
    NotifReadSuccess --> SuccessResponse
    
    ErrorResponse --> End(("Return to<br/>Client"))
    SuccessResponse --> End
    
    %% STYLING
    style Start fill:#4CAF50,stroke:#2E7D32,stroke-width:3px,color:#fff
    style End fill:#f44336,stroke:#c62828,stroke-width:3px,color:#fff
    
    style SignupReq fill:#2196F3,stroke:#1565C0,color:#fff
    style LoginReq fill:#2196F3,stroke:#1565C0,color:#fff
    style AuthMiddleware fill:#FF9800,stroke:#E65100,color:#fff
    
    style GetDrives fill:#9C27B0,stroke:#6A1B9A,color:#fff
    style ApplyDrive fill:#9C27B0,stroke:#6A1B9A,color:#fff
    
    style GetMyApps fill:#009688,stroke:#00695C,color:#fff
    style GetStats fill:#009688,stroke:#00695C,color:#fff
    
    style GetProfile fill:#3F51B5,stroke:#283593,color:#fff
    style UpdateProfile fill:#3F51B5,stroke:#283593,color:#fff
    
    style GetDocuments fill:#795548,stroke:#4E342E,color:#fff
    style UploadDocument fill:#795548,stroke:#4E342E,color:#fff
    
    style GetEvents fill:#E91E63,stroke:#AD1457,color:#fff
    style RSVPEvent fill:#E91E63,stroke:#AD1457,color:#fff
    
    style GetAnnouncements fill:#FF5722,stroke:#D84315,color:#fff
    style GetNotifications fill:#607D8B,stroke:#37474F,color:#fff
    
    classDef decisionStyle fill:#FFC107,stroke:#F57C00,stroke-width:2px,color:#000
    class SignupCheck,UserExists,PasswordMatch,TokenValid,RouteType,DriveExists,IsEligible,AlreadyApplied,AppExists,OwnerCheck,CanWithdraw,ProfileValid,FileValid,DocExists,DocOwner,EventExistsCheck,AnnExists,RequestType decisionStyle
    
    classDef dbStyle fill:#E1F5FE,stroke:#01579B,stroke-width:2px
    class CreateUser,FindUser,GetDrives,DrivesPaginate,ActiveDrivesDB,CreateApplication,QueryApps,AggregateStats,ProfileDB,SaveProfile,DocsDB,SaveToGridFS,CreateDocRecord,RetrieveFile,EventsDB,UpdateRSVP,AnnouncementsDB,NotifDB,UpdateNotif decisionStyle
    
    classDef errorStyle fill:#FFCDD2,stroke:#C62828,stroke-width:2px
    class SignupError,LoginError,AuthError,NotFoundError,ForbiddenError,EligibilityError,DuplicateError,WithdrawError,ValidationError,FileError,ErrorResponse errorStyle
    
    classDef successStyle fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    class SignupSuccess,LoginSuccess,ApplySuccess,WithdrawSuccess,ProfileUpdateSuccess,UploadSuccess,DeleteSuccess,RSVPSuccess,MarkReadSuccess,NotifReadSuccess,SuccessResponse successStyle
```

## Backend API Workflow Explanation

### 1. **Authentication Flow**
- **Signup**: Validate data → Check existing user → Hash password → Create user & profile in DB → Return success
- **Login**: Validate credentials → Find user → Verify password → Generate JWT token → Return token

### 2. **Request Authentication**
- All protected routes pass through auth middleware
- Extract and verify JWT token
- Decode user information (email, role, rollNumber)
- Return 401 if invalid/expired

### 3. **Drives Management**
- **GET /drives**: Query all drives with filters and pagination
- **GET /drives/active**: Filter active drives by status and deadline
- **GET /drives/:id**: Fetch single drive details
- **POST /drives/:id/apply**: 
  - Check student eligibility (CGPA, year, etc.)
  - Verify no duplicate application
  - Create application record
  - Send notification
  - Return success

### 4. **Applications Management**
- **GET /applications/me**: Fetch user's applications with drive details (join query)
- **GET /applications/stats**: Aggregate statistics (count by status, metrics)
- **GET /applications/:id**: Get single application with ownership check
- **POST /applications/:id/withdraw**: Update status to withdrawn with notification

### 5. **Profile Management**
- **GET /profiles/me**: Fetch user profile from profiles collection
- **PUT /profiles/me**: 
  - Validate fields (CGPA, phone, etc.)
  - Update profile in database
  - Return updated profile

### 6. **Documents Management**
- **GET /documents**: Query user's documents from documents collection
- **POST /documents**: 
  - Validate file (type, size)
  - Save binary to GridFS
  - Create document record with file_id
  - Return success
- **GET /documents/:id/download**: 
  - Retrieve file from GridFS
  - Stream file with proper headers
- **DELETE /documents/:id**: 
  - Check ownership
  - Delete from GridFS
  - Delete document record

### 7. **Calendar Events**
- **GET /calendar/events**: Filter events by date range and type
- **POST /calendar/events/:id/rsvp**: Update event attendees list

### 8. **Announcements**
- **GET /announcements**: Filter and query announcements
- **GET /announcements/:id**: 
  - Fetch announcement details
  - Increment view count
- **POST /announcements/:id/read**: Add user to readBy array

### 9. **Notifications**
- **GET /notifications**: Fetch user notifications sorted by date
- **POST /notifications/:id/read**: Update isRead flag to true

### 10. **Database Operations**
- **MongoDB Collections**: users, profiles, drives, applications, documents, calendar_events, announcements, notifications
- **GridFS**: File storage for documents (resumes, certificates)
- **Aggregation Pipelines**: Used for stats and complex queries
- **Joins**: Lookup operations to combine data from multiple collections

### 11. **Error Handling**
- **400**: Bad request (validation errors, duplicate, ineligible)
- **401**: Unauthorized (invalid token, wrong credentials)
- **403**: Forbidden (not owner, no permission)
- **404**: Not found (resource doesn't exist)
- **422**: Unprocessable entity (validation errors)

### 12. **Response Flow**
- All responses return to client with:
  - HTTP status code
  - Success: Data payload
  - Error: Error message and details

---

## Key Backend Features

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt for secure password storage
- **GridFS Storage**: Binary file storage in MongoDB
- **Middleware**: Request validation and auth checking
- **Aggregation**: Complex data analytics and statistics
- **Notifications**: Automated notification creation for key events
- **Validation**: Input validation at every endpoint
- **Error Handling**: Comprehensive error responses
- **CORS**: Cross-origin resource sharing for frontend
