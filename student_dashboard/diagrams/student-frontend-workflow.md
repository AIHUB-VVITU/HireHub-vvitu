# Student Frontend Workflow - Complete Journey

```mermaid
flowchart TD
    Start(("Student Starts"))
    
    Start --> Login["Login Page<br/>- Enter credentials<br/>- Click Login"]
    
    Login --> AuthCheck{"Authentication<br/>Successful?"}
    
    AuthCheck -->|No| LoginError["Show Error<br/>Message"]
    LoginError --> Login
    
    AuthCheck -->|Yes| Dashboard["Dashboard Home<br/>- View stats & metrics<br/>- See upcoming events<br/>- Quick actions<br/>- Profile photo in navbar"]
    
    Dashboard --> MainNav{"Choose Navigation"}
    
    MainNav -->|View Drives| DrivesPage["Active Drives Page<br/>- Browse all drives<br/>- Filter/search drives<br/>- View company details"]
    
    DrivesPage --> DriveAction{"Action on Drive?"}
    DriveAction -->|View Details| DriveDetail["Drive Detail Page<br/>- View full description<br/>- Check requirements<br/>- See deadlines"]
    
    DriveDetail --> ApplyDecision{"Apply to Drive?"}
    ApplyDecision -->|Yes| ApplyConfirmModal["Apply Confirmation Modal<br/>- Show drive summary<br/>- Company, Role, CTC<br/>- Deadline & urgency<br/>- 3 options: Cancel/Details/Apply"]
    ApplyConfirmModal --> ModalAction{"User Choice?"}
    ModalAction -->|Cancel| DriveDetail
    ModalAction -->|View Details| DriveDetail
    ModalAction -->|Apply Now| ApplyModal["Apply Modal<br/>- Fill application form<br/>- Upload documents<br/>- Submit application"]
    ApplyModal --> ApplicationSubmitted["Application Submitted<br/>- Confirmation message"]
    ApplicationSubmitted --> DrivesPage
    
    ApplyDecision -->|No| DrivesPage
    DriveAction -->|Back to List| DrivesPage
    DrivesPage --> MainNav
    
    MainNav -->|View Applications| ApplicationsPage["My Applications Page<br/>- View all applications<br/>- Filter by status<br/>- Track progress"]
    
    ApplicationsPage --> AppAction{"Action?"}
    AppAction -->|View Details| ApplicationDetail["Application Detail Page<br/>- View application status<br/>- See timeline<br/>- Check feedback"]
    ApplicationDetail --> ApplicationsPage
    AppAction -->|Back| MainNav
    
    MainNav -->|View Profile| ProfilePage["Profile Page<br/>- View personal info<br/>- See academic details<br/>- Check documents<br/>- Profile photo display"]
    
    ProfilePage --> ProfileAction{"Action?"}
    ProfileAction -->|Edit Profile| ProfileEdit["Edit Profile<br/>- Update information<br/>- Upload resume<br/>- Upload profile photo<br/>- Save changes"]
    ProfileEdit --> ProfileSaved["Profile Updated<br/>- Success message"]
    ProfileSaved --> ProfilePage
    ProfileAction -->|View Only| MainNav
    
    MainNav -->|View Documents| DocumentsPage["Document Library<br/>- Browse documents<br/>- Search files<br/>- Download/upload"]
    
    DocumentsPage --> DocAction{"Action?"}
    DocAction -->|Upload| UploadDoc["Upload Document<br/>- Select file<br/>- Add details<br/>- Upload"]
    UploadDoc --> DocUploaded["Document Uploaded<br/>- Success message"]
    DocUploaded --> DocumentsPage
    DocAction -->|Download| DownloadDoc["Download Document<br/>- File downloaded"]
    DownloadDoc --> DocumentsPage
    DocAction -->|Back| MainNav
    
    MainNav -->|View Analytics| AnalyticsPage["Analytics Dashboard<br/>- Personal analytics<br/>- Branch comparison<br/>- Company trends"]
    
    AnalyticsPage --> AnalyticsAction{"Action?"}
    AnalyticsAction -->|View Skills| SkillsAnalytics["Skills Analytics<br/>- In-demand skills<br/>- Skill distribution<br/>- Industry trends"]
    SkillsAnalytics --> AnalyticsPage
    AnalyticsAction -->|View CGPA| CGPAAnalytics["CGPA Distribution<br/>- Placement correlation<br/>- Range analysis"]
    CGPAAnalytics --> AnalyticsPage
    AnalyticsAction -->|View Companies| CompanyAnalytics["Company Analytics<br/>- Hiring trends<br/>- Package analysis"]
    CompanyAnalytics --> AnalyticsPage
    AnalyticsAction -->|Back| MainNav
    
    MainNav -->|View Support| SupportDirectory["Support Directory<br/>- Placement team contacts<br/>- Department hierarchy<br/>- Filter by role"]
    
    SupportDirectory --> SupportAction{"Action?"}
    SupportAction -->|Filter Role| FilterRole["Filter by Role<br/>- TPO/Coordinator/Admin"]
    FilterRole --> SupportDirectory
    SupportAction -->|View Contact| ContactDetail["View Contact Details<br/>- Name, email, phone<br/>- Office hours<br/>- Responsibilities"]
    ContactDetail --> SupportDirectory
    SupportAction -->|Back| MainNav
    
    MainNav -->|View Calendar| CalendarPage["Calendar View<br/>- See all events<br/>- View deadlines<br/>- Check interviews"]
    
    CalendarPage --> CalAction{"Action?"}
    CalAction -->|View Event| EventDetail["Event Detail Modal<br/>- View event info<br/>- See time/location<br/>- Add to calendar"]
    EventDetail --> CalendarPage
    CalAction -->|Change View| CalendarView["Switch Calendar View<br/>- Month/Week/Day"]
    CalendarView --> CalendarPage
    CalAction -->|Back| MainNav
    
    MainNav -->|View Announcements| AnnouncementsPage["Announcements List<br/>- View all announcements<br/>- Filter by type<br/>- Search announcements"]
    
    AnnouncementsPage --> AnnAction{"Action?"}
    AnnAction -->|Read More| AnnouncementDetail["Announcement Detail<br/>- Read full content<br/>- See attachments<br/>- View metadata"]
    AnnouncementDetail --> AnnouncementsPage
    AnnAction -->|Filter| FilterAnn["Apply Filters<br/>- Select type/date<br/>- View filtered"]
    FilterAnn --> AnnouncementsPage
    AnnAction -->|Back| MainNav
    
    MainNav -->|View Notifications| NotificationsPage["Notification Center<br/>- View all notifications<br/>- Mark as read<br/>- Clear notifications"]
    
    NotificationsPage --> NotifAction{"Action?"}
    NotifAction -->|Click Notification| NotifNav["Navigate to<br/>Related Content"]
    NotifNav --> MainNav
    NotifAction -->|Mark Read| MarkRead["Mark as Read<br/>- Update status"]
    MarkRead --> NotificationsPage
    NotifAction -->|Clear All| ClearNotif["Clear Notifications<br/>- All cleared"]
    ClearNotif --> NotificationsPage
    NotifAction -->|Back| MainNav
    
    MainNav -->|Global Search| SearchGlobal["Global Search<br/>- Enter query<br/>- Search across all"]
    
    SearchGlobal --> SearchResults["View Search Results<br/>- Drives/Apps/Docs<br/>- Click to navigate"]
    SearchResults --> MainNav
    
    MainNav -->|Notification Bell| NotifDropdown["Notification Dropdown<br/>- Quick view<br/>- Mark read<br/>- Go to center"]
    NotifDropdown --> MainNav
    
    MainNav -->|User Menu| UserMenu["User Menu<br/>- Profile option<br/>- Settings<br/>- Logout"]
    
    UserMenu --> MenuAction{"Select Action?"}
    MenuAction -->|Profile| ProfilePage
    MenuAction -->|Logout| LogoutConfirm["Confirm Logout"]
    
    LogoutConfirm --> LogoutYes{"Confirm?"}
    LogoutYes -->|Yes| Logout["Logout<br/>- Clear session<br/>- Redirect to login"]
    LogoutYes -->|No| MainNav
    
    Logout --> End(("Journey Ends"))
    
    style Start fill:#4CAF50,stroke:#2E7D32,stroke-width:3px,color:#fff
    style End fill:#f44336,stroke:#c62828,stroke-width:3px,color:#fff
    style Login fill:#2196F3,stroke:#1565C0,color:#fff
    style Dashboard fill:#FF9800,stroke:#E65100,color:#fff
    style DrivesPage fill:#9C27B0,stroke:#6A1B9A,color:#fff
    style ApplicationsPage fill:#009688,stroke:#00695C,color:#fff
    style ProfilePage fill:#3F51B5,stroke:#283593,color:#fff
    style DocumentsPage fill:#795548,stroke:#4E342E,color:#fff
    style AnalyticsPage fill:#00BCD4,stroke:#00838F,color:#fff
    style SupportDirectory fill:#8BC34A,stroke:#558B2F,color:#fff
    style CalendarPage fill:#E91E63,stroke:#AD1457,color:#fff
    style AnnouncementsPage fill:#FF5722,stroke:#D84315,color:#fff
    style NotificationsPage fill:#607D8B,stroke:#37474F,color:#fff
    style Logout fill:#f44336,stroke:#c62828,color:#fff
    
    classDef decisionStyle fill:#FFC107,stroke:#F57C00,stroke-width:2px,color:#000
    class AuthCheck,MainNav,DriveAction,ApplyDecision,ModalAction,AppAction,ProfileAction,DocAction,AnalyticsAction,SupportAction,CalAction,AnnAction,NotifAction,MenuAction,LogoutYes decisionStyle
    
    classDef actionStyle fill:#E3F2FD,stroke:#1976D2,stroke-width:2px
    class ApplyConfirmModal,ApplyModal,ProfileEdit,UploadDoc,DownloadDoc,SkillsAnalytics,CGPAAnalytics,CompanyAnalytics,FilterRole,ContactDetail,EventDetail,FilterAnn,SearchGlobal,SearchResults,NotifDropdown,UserMenu actionStyle
    
    classDef successStyle fill:#C8E6C9,stroke:#388E3C,stroke-width:2px
    class ApplicationSubmitted,ProfileSaved,DocUploaded,MarkRead,ClearNotif successStyle
```

## Workflow Explanation

### 1. **Login Phase**
- Student starts journey at login page
- Enters credentials and authenticates
- On success, redirected to dashboard

### 2. **Dashboard (Central Hub)**
- Landing page after login
- Shows key metrics, stats, and upcoming events
- Provides quick actions for common tasks
- Gateway to all other pages

### 3. **Active Drives**
- Browse all available placement drives
- Filter and search for specific companies
- View drive details including requirements
- Apply to drives through modal form
- Track application submission

### 4. **My Applications**
- View all submitted applications
- Filter by status (pending, shortlisted, rejected)
- Track application progress
- View detailed status and feedback

### 5. **Profile Management**
- View personal and academic information
- Edit profile details
- Upload/update resume and documents
- Save changes with confirmation

### 6. **Document Library**
- Browse all uploaded documents
- Upload new documents (resume, certificates)
- Download existing files
- Organize placement-related documents

### 7. **Calendar**
- View all placement events and deadlines
- See interview schedules
- Switch between month/week/day views
- View event details in modal
- Track important dates

### 8. **Announcements**
- Read all placement announcements
- Filter by type/category
- View full announcement details
- Stay updated with placement news

### 9. **Notifications**
- Central notification center
- View all system notifications
- Mark notifications as read
- Click to navigate to related content
- Clear notifications

### 10. **Global Features**
- **Global Search**: Search across drives, applications, documents
- **Notification Bell**: Quick notification dropdown in navbar
- **User Menu**: Access to profile and logout

### 11. **Logout**
- Confirm logout action
- Clear session
- Redirect to login page

---

## Navigation Flow
- **All pages** connect back to the main navigation (dashboard)
- **Circular flow** allows students to move between pages freely
- **Decision points** at various stages for user actions
- **Success confirmations** for completed actions
