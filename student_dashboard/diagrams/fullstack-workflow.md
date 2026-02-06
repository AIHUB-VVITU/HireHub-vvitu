# Full-Stack Workflow - Frontend + Backend Integration

```mermaid
flowchart TD
    Start(("Student Starts<br/>Application"))
    
    %% LOGIN FLOW
    Start --> LoginPage["FRONTEND: Login Page<br/>- Enter credentials<br/>- Click Login button"]
    
    LoginPage --> LoginRequest["HTTP POST<br/>/auth/login<br/>{ email, password }"]
    
    LoginRequest --> BackendAuth["BACKEND: Auth Handler<br/>- Find user in DB<br/>- Verify password hash"]
    
    BackendAuth --> AuthValid{"Valid<br/>Credentials?"}
    AuthValid -->|No| AuthError["BACKEND: Return 401<br/>Invalid credentials"]
    AuthError --> LoginErrorUI["FRONTEND: Show Error<br/>- Display toast<br/>- Stay on login"]
    LoginErrorUI --> LoginPage
    
    AuthValid -->|Yes| GenerateJWT["BACKEND: Generate JWT<br/>- Sign token<br/>- Add user data"]
    GenerateJWT --> LoginResponse["BACKEND: Return 200<br/>{ token, user }"]
    
    LoginResponse --> SaveToken["FRONTEND: Save Token<br/>- localStorage<br/>- Auth context"]
    SaveToken --> Dashboard["FRONTEND: Dashboard<br/>- Show metrics<br/>- Quick actions<br/>- Upcoming events<br/>- Profile photo in navbar"]
    
    %% MAIN NAVIGATION
    Dashboard --> NavChoice{"Student<br/>Action?"}
    
    %% DRIVES FLOW
    NavChoice -->|View Drives| DrivesPageUI["FRONTEND: Drives Page<br/>- Show loading state"]
    
    DrivesPageUI --> GetDrivesReq["HTTP GET<br/>/drives/active<br/>Authorization: Bearer token"]
    
    GetDrivesReq --> BackendAuthCheck["BACKEND: Auth Middleware<br/>- Verify JWT token<br/>- Extract user info"]
    
    BackendAuthCheck --> TokenOK{"Token<br/>Valid?"}
    TokenOK -->|No| Unauthorized["BACKEND: Return 401<br/>Unauthorized"]
    Unauthorized --> LogoutUI["FRONTEND: Logout<br/>- Clear token<br/>- Redirect to login"]
    
    TokenOK -->|Yes| QueryDrives["BACKEND: Query Drives<br/>- drives collection<br/>- Filter active<br/>- Sort by date"]
    QueryDrives --> DrivesData["BACKEND: Return 200<br/>{ drives array }"]
    
    DrivesData --> DisplayDrives["FRONTEND: Display Drives<br/>- Render cards<br/>- Show filters<br/>- Search enabled"]
    
    DisplayDrives --> DriveAction{"Student<br/>Action?"}
    DriveAction -->|View Details| DriveDetailReq["HTTP GET<br/>/drives/:id"]
    
    DriveDetailReq --> BackendGetDrive["BACKEND: Get Drive<br/>- Find by ID<br/>- Return details"]
    BackendGetDrive --> DriveDetailUI["FRONTEND: Drive Detail<br/>- Show full info<br/>- Requirements<br/>- Apply button"]
    
    DriveDetailUI --> ApplyChoice{"Apply to<br/>Drive?"}
    ApplyChoice -->|No| DisplayDrives
    
    ApplyChoice -->|Yes| ApplyConfirmModalUI["FRONTEND: Apply Confirmation Modal<br/>- Show drive summary<br/>- Company, Role, CTC<br/>- Deadline urgency<br/>- 3 actions: Cancel/Details/Apply"]
    
    ApplyConfirmModalUI --> ConfirmAction{"User<br/>Choice?"}
    ConfirmAction -->|Cancel| DriveDetailUI
    ConfirmAction -->|View Details| DriveDetailUI
    ConfirmAction -->|Apply Now| ApplyModalUI["FRONTEND: Apply Modal<br/>- Fill form<br/>- Select documents<br/>- Submit"]
    
    ApplyModalUI --> ApplyRequest["HTTP POST<br/>/drives/:id/apply<br/>{ application data }"]
    
    ApplyRequest --> BackendApply["BACKEND: Process Apply<br/>- Check eligibility<br/>- Verify no duplicate"]
    
    BackendApply --> CanApply{"Eligible &<br/>Not Applied?"}
    CanApply -->|No| ApplyError["BACKEND: Return 400<br/>Error message"]
    ApplyError --> ApplyErrorUI["FRONTEND: Show Error<br/>- Toast notification<br/>- Keep modal open"]
    ApplyErrorUI --> ApplyModalUI
    
    CanApply -->|Yes| CreateApp["BACKEND: Create App<br/>- applications collection<br/>- Create notification<br/>- Set status: pending"]
    CreateApp --> ApplySuccess["BACKEND: Return 201<br/>{ application created }"]
    
    ApplySuccess --> ApplySuccessUI["FRONTEND: Success<br/>- Close modal<br/>- Show success toast<br/>- Update UI"]
    ApplySuccessUI --> DisplayDrives
    
    DriveAction -->|Back| NavChoice
    
    %% APPLICATIONS FLOW
    NavChoice -->|View Applications| AppsPageUI["FRONTEND: Applications Page<br/>- Show loading"]
    
    AppsPageUI --> GetAppsReq["HTTP GET<br/>/applications/me<br/>Authorization: Bearer token"]
    
    GetAppsReq --> BackendAuthCheck2["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck2 --> GetAppsDB["BACKEND: Query Apps<br/>- Filter by user email<br/>- Join with drives<br/>- Sort by date"]
    
    GetAppsDB --> AppsData["BACKEND: Return 200<br/>{ applications array }"]
    
    AppsData --> DisplayApps["FRONTEND: Display Apps<br/>- Show status badges<br/>- Filter options<br/>- Timeline view"]
    
    DisplayApps --> AppAction{"Student<br/>Action?"}
    AppAction -->|View Details| AppDetailReq["HTTP GET<br/>/applications/:id"]
    
    AppDetailReq --> BackendGetApp["BACKEND: Get App<br/>- Check ownership<br/>- Return details"]
    BackendGetApp --> AppDetailUI["FRONTEND: App Detail<br/>- Status timeline<br/>- Feedback<br/>- Withdraw option"]
    
    AppDetailUI --> DisplayApps
    AppAction -->|Back| NavChoice
    
    %% PROFILE FLOW
    NavChoice -->|View Profile| ProfilePageUI["FRONTEND: Profile Page<br/>- Show loading"]
    
    ProfilePageUI --> GetProfileReq["HTTP GET<br/>/profiles/me<br/>Authorization: Bearer token"]
    
    GetProfileReq --> BackendAuthCheck3["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck3 --> GetProfileDB["BACKEND: Query Profile<br/>- profiles collection<br/>- Find by email"]
    
    GetProfileDB --> ProfileData["BACKEND: Return 200<br/>{ profile data }"]
    
    ProfileData --> DisplayProfile["FRONTEND: Display Profile<br/>- Personal info<br/>- Academic details<br/>- Profile photo<br/>- Edit button"]
    
    DisplayProfile --> ProfileAction{"Student<br/>Action?"}
    ProfileAction -->|Edit| EditProfileUI["FRONTEND: Edit Mode<br/>- Enable form fields<br/>- Upload profile photo<br/>- Upload resume<br/>- Add projects/experience<br/>- Validation"]
    
    EditProfileUI --> ProfileChangeType{"What to<br/>Update?"}
    
    ProfileChangeType -->|Profile Data| SaveProfile["FRONTEND: Save Button<br/>- Validate locally<br/>- Submit"]
    
    SaveProfile --> UpdateProfileReq["HTTP PUT<br/>/profiles/me<br/>{ updated profile }"]
    
    UpdateProfileReq --> BackendAuthCheck4["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck4 --> ValidateProfile["BACKEND: Validate Data<br/>- Check CGPA range<br/>- Validate phone<br/>- Check required fields"]
    
    ValidateProfile --> ProfileValid{"Data<br/>Valid?"}
    ProfileValid -->|No| ProfileError["BACKEND: Return 422<br/>Validation errors"]
    ProfileError --> ProfileErrorUI["FRONTEND: Show Errors<br/>- Highlight fields<br/>- Error messages"]
    ProfileErrorUI --> EditProfileUI
    
    ProfileValid -->|Yes| UpdateProfileDB["BACKEND: Update DB<br/>- profiles collection<br/>- Save changes"]
    UpdateProfileDB --> ProfileUpdateResp["BACKEND: Return 200<br/>{ updated profile }"]
    
    ProfileUpdateResp --> ProfileSuccessUI["FRONTEND: Success<br/>- Exit edit mode<br/>- Show toast<br/>- Update display"]
    ProfileSuccessUI --> DisplayProfile
    
    ProfileChangeType -->|Upload Photo| UploadPhotoUI["FRONTEND: Photo Upload<br/>- Select image<br/>- Preview<br/>- Crop/resize"]
    
    UploadPhotoUI --> UploadPhotoReq["HTTP POST<br/>/profiles/photo<br/>FormData: image"]
    
    UploadPhotoReq --> BackendAuthCheckPhoto["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheckPhoto --> ValidatePhoto["BACKEND: Validate Photo<br/>- Check type (jpg/png)<br/>- Check size<br/>- Check dimensions"]
    
    ValidatePhoto --> PhotoValid{"Photo<br/>Valid?"}
    PhotoValid -->|No| PhotoError["BACKEND: Return 400<br/>Invalid photo"]
    PhotoError --> PhotoErrorUI["FRONTEND: Show Error<br/>- Error toast"]
    PhotoErrorUI --> UploadPhotoUI
    
    PhotoValid -->|Yes| SavePhotoGridFS["BACKEND: Save to GridFS<br/>- Store image<br/>- Get photo URL"]
    SavePhotoGridFS --> UpdateProfilePhoto["BACKEND: Update Profile<br/>- Set photo URL"]
    UpdateProfilePhoto --> PhotoSuccessResp["BACKEND: Return 200<br/>{ photoUrl }"]
    
    PhotoSuccessResp --> PhotoSuccessUI["FRONTEND: Success<br/>- Update navbar photo<br/>- Update profile photo<br/>- Show toast"]
    PhotoSuccessUI --> DisplayProfile
    
    ProfileChangeType -->|Add Project| AddProjectUI["FRONTEND: Add Project<br/>- Fill project form<br/>- Tech stack, links"]
    
    AddProjectUI --> AddProjectReq["HTTP POST<br/>/profiles/projects<br/>{ project data }"]
    
    AddProjectReq --> BackendSaveProject["BACKEND: Validate & Save<br/>- Add to projects array"]
    BackendSaveProject --> ProjectSuccessResp["BACKEND: Return 201<br/>{ updated profile }"]
    ProjectSuccessResp --> ProjectSuccessUI["FRONTEND: Success<br/>- Refresh projects list<br/>- Show toast"]
    ProjectSuccessUI --> DisplayProfile
    
    ProfileChangeType -->|Add Experience| AddExperienceUI["FRONTEND: Add Experience<br/>- Fill experience form<br/>- Company, role, duration"]
    
    AddExperienceUI --> AddExperienceReq["HTTP POST<br/>/profiles/experience<br/>{ experience data }"]
    
    AddExperienceReq --> BackendSaveExperience["BACKEND: Validate & Save<br/>- Add to experience array"]
    BackendSaveExperience --> ExperienceSuccessResp["BACKEND: Return 201<br/>{ updated profile }"]
    ExperienceSuccessResp --> ExperienceSuccessUI["FRONTEND: Success<br/>- Refresh experience list<br/>- Show toast"]
    ExperienceSuccessUI --> DisplayProfile
    
    ProfileAction -->|Back| NavChoice
    
    %% DOCUMENTS FLOW
    NavChoice -->|View Documents| DocsPageUI["FRONTEND: Documents Page<br/>- Show loading"]
    
    DocsPageUI --> GetDocsReq["HTTP GET<br/>/documents<br/>Authorization: Bearer token"]
    
    GetDocsReq --> BackendAuthCheck5["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck5 --> GetDocsDB["BACKEND: Query Docs<br/>- documents collection<br/>- Filter by user"]
    
    GetDocsDB --> DocsData["BACKEND: Return 200<br/>{ documents array }"]
    
    DocsData --> DisplayDocs["FRONTEND: Display Docs<br/>- Document cards<br/>- Upload button<br/>- Download/Delete"]
    
    DisplayDocs --> DocAction{"Student<br/>Action?"}
    
    DocAction -->|Upload| UploadUI["FRONTEND: Upload Modal<br/>- Select file<br/>- Add title/type<br/>- Validate size"]
    
    UploadUI --> UploadReq["HTTP POST<br/>/documents<br/>FormData: file + metadata"]
    
    UploadReq --> BackendAuthCheck6["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck6 --> ValidateFile["BACKEND: Validate File<br/>- Check type<br/>- Check size<br/>- Virus scan"]
    
    ValidateFile --> FileOK{"File<br/>Valid?"}
    FileOK -->|No| FileError["BACKEND: Return 400<br/>Invalid file"]
    FileError --> FileErrorUI["FRONTEND: Show Error<br/>- Error toast<br/>- Keep modal"]
    FileErrorUI --> UploadUI
    
    FileOK -->|Yes| SaveGridFS["BACKEND: Save to GridFS<br/>- Store binary<br/>- Get file_id"]
    SaveGridFS --> CreateDocRecord["BACKEND: Create Record<br/>- documents collection<br/>- Link file_id"]
    CreateDocRecord --> UploadSuccessResp["BACKEND: Return 201<br/>{ document created }"]
    
    UploadSuccessResp --> UploadSuccessUI["FRONTEND: Success<br/>- Close modal<br/>- Refresh list<br/>- Show toast"]
    UploadSuccessUI --> DisplayDocs
    
    DocAction -->|Download| DownloadReq["HTTP GET<br/>/documents/:id/download"]
    
    DownloadReq --> BackendAuthCheck7["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck7 --> GetFileGridFS["BACKEND: Get from GridFS<br/>- Retrieve binary<br/>- Set headers"]
    GetFileGridFS --> StreamFile["BACKEND: Stream File<br/>- Content-Type<br/>- Content-Disposition"]
    
    StreamFile --> DownloadUI["FRONTEND: Download<br/>- Browser download<br/>- File saved"]
    DownloadUI --> DisplayDocs
    
    DocAction -->|Back| NavChoice
    
    %% CALENDAR FLOW
    NavChoice -->|View Calendar| CalendarPageUI["FRONTEND: Calendar Page<br/>- Show loading"]
    
    CalendarPageUI --> GetEventsReq["HTTP GET<br/>/calendar/events<br/>?start=&end="]
    
    GetEventsReq --> BackendAuthCheck8["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck8 --> GetEventsDB["BACKEND: Query Events<br/>- calendar_events<br/>- Filter by date range<br/>- Sort by start"]
    
    GetEventsDB --> EventsData["BACKEND: Return 200<br/>{ events array }"]
    
    EventsData --> DisplayCalendar["FRONTEND: Display Calendar<br/>- Render events<br/>- Month/Week/Day view<br/>- Event colors"]
    
    DisplayCalendar --> CalAction{"Student<br/>Action?"}
    CalAction -->|View Event| EventDetailUI["FRONTEND: Event Modal<br/>- Show details<br/>- RSVP button"]
    
    EventDetailUI --> RSVPClick["FRONTEND: RSVP Click"]
    RSVPClick --> RSVPReq["HTTP POST<br/>/calendar/events/:id/rsvp"]
    
    RSVPReq --> BackendAuthCheck9["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck9 --> UpdateRSVP["BACKEND: Update Event<br/>- Add user to attendees<br/>- Send notification"]
    UpdateRSVP --> RSVPResp["BACKEND: Return 200<br/>{ updated event }"]
    
    RSVPResp --> RSVPSuccessUI["FRONTEND: Success<br/>- Update event display<br/>- Show confirmation"]
    RSVPSuccessUI --> DisplayCalendar
    
    CalAction -->|Back| NavChoice
    
    %% ANALYTICS FLOW
    NavChoice -->|View Analytics| AnalyticsPageUI["FRONTEND: Analytics Page<br/>- Show loading"]
    
    AnalyticsPageUI --> GetAnalyticsReq["HTTP GET<br/>/analytics/personal<br/>/analytics/branch<br/>/analytics/companies"]
    
    GetAnalyticsReq --> BackendAuthCheck10["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck10 --> GetAnalyticsDB["BACKEND: Aggregate Data<br/>- Personal stats<br/>- Branch stats<br/>- Company stats"]
    
    GetAnalyticsDB --> AnalyticsData["BACKEND: Return 200<br/>{ analytics data }"]
    
    AnalyticsData --> DisplayAnalytics["FRONTEND: Display Analytics<br/>- Charts & graphs<br/>- Personal insights<br/>- Branch comparison<br/>- Company trends"]
    
    DisplayAnalytics --> AnalyticsAction{"Student<br/>Action?"}
    AnalyticsAction -->|View Skills| SkillsAnalyticsReq["HTTP GET<br/>/analytics/skills"]
    
    SkillsAnalyticsReq --> BackendSkills["BACKEND: Get Skills Data<br/>- Aggregate skills<br/>- Calculate demand"]
    BackendSkills --> SkillsData["BACKEND: Return 200<br/>{ skills analytics }"]
    SkillsData --> DisplaySkills["FRONTEND: Display Skills<br/>- In-demand skills<br/>- Skill trends"]
    DisplaySkills --> DisplayAnalytics
    
    AnalyticsAction -->|View CGPA| CGPAAnalyticsReq["HTTP GET<br/>/analytics/cgpa-distribution"]
    CGPAAnalyticsReq --> BackendCGPA["BACKEND: Get CGPA Data<br/>- Aggregate by range<br/>- Calculate placements"]
    BackendCGPA --> CGPAData["BACKEND: Return 200<br/>{ cgpa distribution }"]
    CGPAData --> DisplayCGPA["FRONTEND: Display CGPA<br/>- Distribution chart<br/>- Placement correlation"]
    DisplayCGPA --> DisplayAnalytics
    
    AnalyticsAction -->|Back| NavChoice
    
    %% SUPPORT DIRECTORY FLOW
    NavChoice -->|View Support| SupportPageUI["FRONTEND: Support Directory<br/>- Show loading"]
    
    SupportPageUI --> GetSupportReq["HTTP GET<br/>/support/contacts<br/>/support/hierarchy"]
    
    GetSupportReq --> BackendAuthCheck11["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck11 --> GetSupportDB["BACKEND: Query Contacts<br/>- placement_contacts<br/>- Organize hierarchy"]
    
    GetSupportDB --> SupportData["BACKEND: Return 200<br/>{ contacts, hierarchy }"]
    
    SupportData --> DisplaySupport["FRONTEND: Display Support<br/>- Placement team directory<br/>- Contact cards<br/>- Hierarchy view<br/>- Filter by role"]
    
    DisplaySupport --> SupportAction{"Student<br/>Action?"}
    SupportAction -->|Filter by Role| FilterRoleReq["HTTP GET<br/>/support/contacts/role/:role"]
    
    FilterRoleReq --> BackendFilterRole["BACKEND: Filter Contacts<br/>- Query by role"]
    BackendFilterRole --> FilteredData["BACKEND: Return 200<br/>{ filtered contacts }"]
    FilteredData --> DisplaySupport
    
    SupportAction -->|Back| NavChoice
    
    %% ANNOUNCEMENTS FLOW
    NavChoice -->|View Announcements| AnnouncementsPageUI["FRONTEND: Announcements Page<br/>- Show loading"]
    
    AnnouncementsPageUI --> GetAnnouncementsReq["HTTP GET<br/>/announcements<br/>?type=&search="]
    
    GetAnnouncementsReq --> BackendAuthCheck10["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck10 --> GetAnnouncementsDB["BACKEND: Query Announcements<br/>- announcements collection<br/>- Apply filters<br/>- Sort by date"]
    
    GetAnnouncementsDB --> AnnouncementsData["BACKEND: Return 200<br/>{ announcements array }"]
    
    AnnouncementsData --> DisplayAnnouncements["FRONTEND: Display<br/>- Announcement cards<br/>- Filter options<br/>- Search bar"]
    
    DisplayAnnouncements --> AnnAction{"Student<br/>Action?"}
    AnnAction -->|Read More| AnnDetailReq["HTTP GET<br/>/announcements/:id"]
    
    AnnDetailReq --> BackendAuthCheck11["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck11 --> GetAnnDB["BACKEND: Get Announcement<br/>- Increment views<br/>- Return details"]
    GetAnnDB --> AnnDetailResp["BACKEND: Return 200<br/>{ announcement }"]
    
    AnnDetailResp --> AnnDetailUI["FRONTEND: Show Detail<br/>- Full content<br/>- Attachments<br/>- Mark read option"]
    
    AnnDetailUI --> MarkReadReq["HTTP POST<br/>/announcements/:id/read"]
    MarkReadReq --> BackendMarkRead["BACKEND: Update<br/>- Add to readBy array"]
    BackendMarkRead --> DisplayAnnouncements
    
    AnnAction -->|Back| NavChoice
    
    %% NOTIFICATIONS FLOW
    NavChoice -->|View Notifications| NotificationsPageUI["FRONTEND: Notifications Center<br/>- Show loading"]
    
    NotificationsPageUI --> GetNotifsReq["HTTP GET<br/>/notifications<br/>Authorization: Bearer token"]
    
    GetNotifsReq --> BackendAuthCheck12["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck12 --> GetNotifsDB["BACKEND: Query Notifications<br/>- Filter by user<br/>- Sort by date DESC<br/>- Mark unread"]
    
    GetNotifsDB --> NotifsData["BACKEND: Return 200<br/>{ notifications array }"]
    
    NotifsData --> DisplayNotifs["FRONTEND: Display Notifs<br/>- List with badges<br/>- Read/Unread<br/>- Click to navigate"]
    
    DisplayNotifs --> NotifAction{"Student<br/>Action?"}
    NotifAction -->|Mark Read| MarkNotifReq["HTTP POST<br/>/notifications/:id/read"]
    
    MarkNotifReq --> BackendAuthCheck13["BACKEND: Auth Middleware<br/>- Verify token"]
    BackendAuthCheck13 --> UpdateNotifDB["BACKEND: Update Notif<br/>- Set isRead: true"]
    UpdateNotifDB --> NotifReadResp["BACKEND: Return 200<br/>{ updated }"]
    
    NotifReadResp --> UpdateNotifUI["FRONTEND: Update UI<br/>- Remove badge<br/>- Update count"]
    UpdateNotifUI --> DisplayNotifs
    
    NotifAction -->|Back| NavChoice
    
    %% GLOBAL FEATURES
    NavChoice -->|Global Search| SearchUI["FRONTEND: Search Bar<br/>- Enter query<br/>- Live search"]
    
    SearchUI --> SearchReqs["HTTP GET (Multiple)<br/>/drives?search=<br/>/applications?search=<br/>/documents?search="]
    
    SearchReqs --> BackendSearch["BACKEND: Search All<br/>- Query multiple collections<br/>- Text search<br/>- Aggregate results"]
    
    BackendSearch --> SearchResults["BACKEND: Return 200<br/>{ combined results }"]
    
    SearchResults --> DisplaySearchUI["FRONTEND: Search Results<br/>- Categorized results<br/>- Click to navigate"]
    DisplaySearchUI --> NavChoice
    
    %% LOGOUT
    NavChoice -->|Logout| LogoutConfirm["FRONTEND: Confirm Logout<br/>- Show dialog"]
    
    LogoutConfirm --> LogoutYes{"Confirm?"}
    LogoutYes -->|No| NavChoice
    LogoutYes -->|Yes| ClearAuth["FRONTEND: Clear Auth<br/>- Remove token<br/>- Clear context<br/>- Clear cache"]
    
    ClearAuth --> RedirectLogin["FRONTEND: Redirect<br/>- Navigate to /login"]
    RedirectLogin --> End(("Session Ends"))
    
    %% STYLING
    style Start fill:#4CAF50,stroke:#2E7D32,stroke-width:3px,color:#fff
    style End fill:#f44336,stroke:#c62828,stroke-width:3px,color:#fff
    
    %% Frontend nodes - Light blue
    style LoginPage fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style Dashboard fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DrivesPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayDrives fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DriveDetailUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style ApplyConfirmModalUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style ApplyModalUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style AppsPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayApps fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style AppDetailUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style ProfilePageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayProfile fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style EditProfileUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style UploadPhotoUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style AddProjectUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style AddExperienceUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DocsPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayDocs fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style UploadUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style CalendarPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayCalendar fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style AnalyticsPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayAnalytics fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplaySkills fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayCGPA fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style SupportPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplaySupport fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style AnnouncementsPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayAnnouncements fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style NotificationsPageUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style DisplayNotifs fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    style SearchUI fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    
    %% HTTP Requests - Purple
    style LoginRequest fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetDrivesReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style DriveDetailReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style ApplyRequest fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetAppsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style AppDetailReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetProfileReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style UpdateProfileReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style UploadPhotoReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style AddProjectReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style AddExperienceReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetDocsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style UploadReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style DownloadReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetEventsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style RSVPReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetAnalyticsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style SkillsAnalyticsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style CGPAAnalyticsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetSupportReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style FilterRoleReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetAnnouncementsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style AnnDetailReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style GetNotifsReq fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    style SearchReqs fill:#F3E5F5,stroke:#7B1FA2,stroke-width:2px,stroke-dasharray: 5 5
    
    %% Backend processing - Orange
    style BackendAuth fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GenerateJWT fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style QueryDrives fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendGetDrive fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendApply fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style CreateApp fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck2 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetAppsDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendGetApp fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck3 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetProfileDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck4 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style ValidateProfile fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style UpdateProfileDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheckPhoto fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style ValidatePhoto fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style SavePhotoGridFS fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style UpdateProfilePhoto fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendSaveProject fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendSaveExperience fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck5 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetDocsDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck6 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style ValidateFile fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style SaveGridFS fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style CreateDocRecord fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck7 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetFileGridFS fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style StreamFile fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck8 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetEventsDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck9 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style UpdateRSVP fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck10 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetAnalyticsDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendSkills fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendCGPA fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck11 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetSupportDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendFilterRole fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck12 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetAnnouncementsDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck13 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetAnnDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendMarkRead fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck14 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style GetNotifsDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendAuthCheck15 fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style UpdateNotifDB fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    style BackendSearch fill:#FFF3E0,stroke:#EF6C00,stroke-width:2px
    
    %% Responses - Green/Red
    style LoginResponse fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style DrivesData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style ApplySuccess fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style AppsData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style ProfileData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style ProfileUpdateResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style PhotoSuccessResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style ProjectSuccessResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style ExperienceSuccessResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style DocsData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style UploadSuccessResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style EventsData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style RSVPResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style AnalyticsData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style SkillsData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style CGPAData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style SupportData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style FilteredData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style AnnouncementsData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style AnnDetailResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style NotifsData fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style NotifReadResp fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    style SearchResults fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    
    style AuthError fill:#FFCDD2,stroke:#C62828,stroke-width:2px
    style Unauthorized fill:#FFCDD2,stroke:#C62828,stroke-width:2px
    style ApplyError fill:#FFCDD2,stroke:#C62828,stroke-width:2px
    style ProfileError fill:#FFCDD2,stroke:#C62828,stroke-width:2px
    style PhotoError fill:#FFCDD2,stroke:#C62828,stroke-width:2px
    style FileError fill:#FFCDD2,stroke:#C62828,stroke-width:2px
    
    %% Decisions - Yellow
    classDef decisionStyle fill:#FFF9C4,stroke:#F57F17,stroke-width:2px,color:#000
    class AuthValid,TokenOK,ApplyChoice,ConfirmAction,CanApply,ProfileValid,PhotoValid,FileOK,NavChoice,DriveAction,AppAction,ProfileAction,ProfileChangeType,DocAction,CalAction,AnalyticsAction,SupportAction,AnnAction,NotifAction,LogoutYes decisionStyle
```

## Full-Stack Integration Overview

### **Complete Request-Response Cycle**

#### 🔵 **FRONTEND Layer** (Light Blue)
- User interface components
- Forms, modals, pages
- State management
- Local validation
- Loading states
- Error/Success UI

#### 🟣 **HTTP Requests** (Purple Dashed)
- RESTful API calls
- Authorization headers (Bearer token)
- Request payloads
- Query parameters
- FormData for file uploads

#### 🟠 **BACKEND Layer** (Orange)
- Auth middleware (JWT verification)
- Database queries (MongoDB)
- Business logic
- Validation
- File processing (GridFS)
- Notification creation

#### 🟢 **Success Responses** (Green)
- HTTP 200/201 status
- JSON data payloads
- Updated resources

#### 🔴 **Error Responses** (Red)
- HTTP 400/401/403/404/422
- Error messages
- Validation errors

---

### **Key Integration Flows**

#### 1. **Authentication Flow**
```
Login Page → POST /auth/login → Verify Credentials → Generate JWT → Save Token → Dashboard
```

#### 2. **Drive Application Flow**
```
View Drives → GET /drives/active → Display Cards → View Details → Apply Modal
→ POST /drives/:id/apply → Check Eligibility → Create Application → Show Success
```

#### 3. **Profile Update Flow**
```
Profile Page → GET /profiles/me → Display Data → Edit Mode → Save Changes
→ PUT /profiles/me → Validate → Update DB → Show Success
```

#### 4. **Document Upload Flow**
```
Documents Page → Upload Modal → Select File → POST /documents
→ Validate → Save to GridFS → Create Record → Refresh List
```

#### 5. **Real-time Features**
- **Token Expiry**: Auto-logout on 401 responses
- **Notifications**: Backend creates, frontend displays
- **Search**: Multiple API calls aggregated
- **RSVP**: Instant UI update after confirmation

---

### **Security Integration**

1. **JWT Token Flow**
   - Generated on login
   - Stored in localStorage
   - Sent with every protected request
   - Verified by middleware
   - Expired tokens trigger logout

2. **Authorization Checks**
   - Ownership verification (applications, documents)
   - Role-based access
   - Resource permission checks

3. **Data Validation**
   - Frontend: Immediate user feedback
   - Backend: Server-side validation
   - Database: Schema constraints

---

### **Database Integration**

**MongoDB Collections:**
- `users` - Authentication data
- `profiles` - Student profiles
- `drives` - Placement drives
- `applications` - Student applications
- `documents` - Document metadata
- `calendar_events` - Events & deadlines
- `announcements` - Announcements
- `notifications` - User notifications

**GridFS:**
- Binary file storage
- Resume, certificates, documents

---

### **Error Handling Integration**

**Frontend → Backend → Frontend:**
1. Network errors caught
2. Backend returns error code + message
3. Frontend displays appropriate UI
4. User can retry or correct input

---

### **Performance Optimization**

- **Loading States**: Show while API calls pending
- **Pagination**: Limit data transfer
- **Caching**: Token in localStorage
- **Lazy Loading**: Load data on-demand
- **File Streaming**: Efficient document downloads

---

## Complete User Journey with Full-Stack Integration

**Login → Dashboard → Browse Drives → Apply → Track Applications → Update Profile → Upload Documents → View Calendar → Read Announcements → Check Notifications → Search → Logout**

Every action triggers the complete cycle: **Frontend UI → HTTP Request → Backend Processing → Database Operation → HTTP Response → Frontend Update**
