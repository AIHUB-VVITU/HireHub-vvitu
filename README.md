# HireHub Unified Full-Stack Monorepo

## Project Overview

Complete unified full-stack application merging:
- **Student Backend** + **CDC Member Backend** → Single unified backend
- **Student Frontend** + **CDC Frontend** → Single unified frontend
- Single database, single auth system, role-based access control

## Final Project Structure

```
HireHub-vvitu/HIreHubIUpdatedSeparatedVersions/
│
├── backend/                        ⭐ UNIFIED BACKEND (Port 8000)
│   ├── main.py                     🚀 Main FastAPI application
│   ├── requirements.txt            📦 Merged dependencies
│   │
│   ├── core/
│   │   ├── config.py               ⚙️ Unified configuration
│   │   ├── database.py             🗄️ Single MongoDB connection
│   │   └── __init__.py
│   │
│   ├── auth/                       🔐 AUTHENTICATION (ALL ROLES)
│   │   ├── auth_routes.py          Student login/signup
│   │   ├── admin_routes.py         CDC/Admin/Recruiter login
│   │   ├── auth_middleware.py      Auth verification
│   │   ├── auth_schemas.py
│   │   └── __init__.py
│   │
│   ├── analytics/                  📊 STUDENT ANALYTICS
│   │   ├── analytics_routes.py
│   │   └── __init__.py
│   │
│   ├── applications/               📄 STUDENT APPLICATIONS
│   │   ├── application_routes.py
│   │   ├── application_schemas.py
│   │   └── __init__.py
│   │
│   ├── calendar_api/               📅 STUDENT CALENDAR
│   │   ├── calendar_routes.py
│   │   ├── calendar_schemas.py
│   │   └── __init__.py
│   │
│   ├── documents/                  📁 STUDENT DOCUMENTS
│   │   ├── document_routes.py
│   │   ├── document_schemas.py
│   │   └── __init__.py
│   │
│   ├── drives/                     🚗 STUDENT DRIVES (RECRUITMENT)
│   │   ├── drive_routes.py
│   │   ├── drive_schemas.py
│   │   └── __init__.py
│   │
│   ├── notifications/              🔔 STUDENT NOTIFICATIONS
│   │   ├── notification_routes.py
│   │   ├── notification_schemas.py
│   │   └── __init__.py
│   │
│   ├── profiles/                   👤 STUDENT PROFILES
│   │   ├── profile_routes.py
│   │   ├── profile_schemas.py
│   │   └── __init__.py
│   │
│   ├── support/                    💬 STUDENT SUPPORT
│   │   ├── support_routes.py
│   │   └── __init__.py
│   │
│   ├── models/                     📊 DATA MODELS (MongoDB)
│   │   ├── user.py
│   │   ├── drive.py
│   │   ├── application.py
│   │   └── __init__.py
│   │
│   ├── schemas/                    ✔️ VALIDATION SCHEMAS (Pydantic)
│   │   ├── auth_schema.py
│   │   ├── application_schema.py
│   │   ├── announcement_schema.py
│   │   ├── calendar_schema.py
│   │   ├── document_schema.py
│   │   ├── notification_schema.py
│   │   ├── profile_schema.py
│   │   └── __init__.py
│   │
│   ├── utils/                      🔧 UTILITIES
│   │   ├── security.py             Token & JWT utilities
│   │   ├── calendar_utils.py       Calendar functions
│   │   ├── ics_generator.py        ICS file generation
│   │   ├── profile_utils.py        Profile helpers
│   │   └── __init__.py
│   │
│   ├── scripts/                    🌱 DATABASE SEEDING
│   │   ├── create_indexes.py
│   │   └── seed/
│   │       ├── seed_drives.py
│   │       ├── seed_profiles.py
│   │       ├── seed_applications.py
│   │       ├── seed_drive_updates.py
│   │       ├── seed_support.py
│   │       └── __init__.py
│   │
│   ├── uploads/                    📦 FILE UPLOADS
│   │   └── documents/
│   │
│   ├── controllers/                (CDC controllers - can be refactored)
│   │
│   ├── .env                        🔐 Environment variables
│   ├── .env.example                📋 Example env
│   └── .gitignore
│
├── frontend/                       ⭐ UNIFIED FRONTEND (Port 5173)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── auth/               🔐 Unified login/signup
│   │   │   ├── landing/            🏠 Role-aware landing
│   │   │   ├── student/            👨‍🎓 Student features
│   │   │   ├── cdc/                🏢 CDC/Admin features
│   │   │   ├── recruiter/          💼 Recruiter features (prepared)
│   │   │   └── ...
│   │   │
│   │   ├── components/
│   │   │   ├── common/             ✨ Shared components (20+)
│   │   │   ├── layout/             🎨 Navigation layout
│   │   │   ├── applications/       Application management
│   │   │   ├── calendar/           Calendar components
│   │   │   ├── dashboard/          Dashboard widgets
│   │   │   ├── documents/          Document handling
│   │   │   ├── drives/             Drives components
│   │   │   ├── notifications/      Notification UI
│   │   │   └── profile/            Profile components
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx     🔐 Enhanced role-aware auth
│   │   │   ├── ThemeContext.jsx    🎨 Theme management
│   │   │   └── UIPreferencesContext.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── authService.js      🔐 Multi-role authentication
│   │   │   ├── apiClient.js        📡 Unified HTTP client
│   │   │   ├── studentService.js
│   │   │   ├── jobNotificationService.js
│   │   │   └── ...
│   │   │
│   │   ├── store/                  State management (Zustand)
│   │   ├── theme/                  Theme configuration
│   │   ├── App.jsx                 ⭐ Main routing (role-based)
│   │   ├── main.jsx                Entry point
│   │   └── index.css               Global styles
│   │
│   ├── public/                     Static assets
│   ├── .env                        Environment variables
│   ├── package.json                📦 Merged dependencies
│   ├── vite.config.js              ⚡ Build config
│   ├── eslint.config.js
│   ├── index.html
│   │
│   ├── ARCHITECTURE.md             📖 Architecture guide
│   ├── MERGE_SUMMARY.md            📋 Merge details
│   ├── QUICK_START.md              🚀 Developer guide
│   └── FOLDER_STRUCTURE.txt        📁 Full structure
│
├── cdc_member/                     [DEPRECATED - DO NOT USE]
│   ├── backend/
│   └── frontend/
│
├── student/                        [DEPRECATED - DO NOT USE]
│   ├── backend/
│   └── frontend/
│
├── UNIFIED_FRONTEND_FINAL_STRUCTURE.txt
├── MERGE_EXECUTION_SUMMARY.txt
│
└── README.md                       🚀 MAIN PROJECT README
```

## Running the Unified Application

### 1. Start Unified Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```
Backend runs on: **http://localhost:8000**
API Docs: **http://localhost:8000/docs**

### 2. Start Unified Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: **http://localhost:5173**

## API Endpoints

### Authentication (Unified)
- **POST** `/api/auth/student/login` - Student login
- **POST** `/api/auth/student/signup` - Student signup
- **POST** `/api/auth/cdc/login` - CDC/Admin login
- **POST** `/api/auth/recruiter/login` - Recruiter login

### Student Role (Prefix: `/api/student`)
- `/applications` - View applications
- `/drives` - Browse recruitment drives
- `/profile` - View/edit profile
- `/calendar` - Calendar events
- `/documents` - Manage documents
- `/notifications` - View notifications
- `/analytics` - View analytics
- `/support` - Support directory

### CDC/Admin Role (Prefix: `/api/cdc`)
- `/dashboard` - CDC dashboard
- `/job-notifications` - Manage job notifications
- `/statistics` - View statistics

### System Routes
- **GET** `/` - Health check
- **GET** `/health` - Detailed health check
- **GET** `/api/version` - API version
- **GET** `/api/roles` - Available roles

## Authentication Flow

```
User visits application
    ↓
Landing page checks authentication
    ↓
If authenticated:
    - Redirects based on role (student/cdc/recruiter)
If not:
    - Show login form
    ↓
Login form hits /api/auth/{role}/login
    ↓
Backend validates credentials
    ↓
Returns JWT token + role
    ↓
Frontend stores token in sessionStorage
    ↓
All subsequent requests include Authorization header
    ↓
RoleBasedRoute protects pages based on role
```

## Database

**MongoDB** - Single unified database with role-based collections

Collections:
- `users` - All users (student, cdc, recruiter)
- `drives` - Recruitment drives (shared)
- `applications` - Job applications (student-specific)
- `notifications` - Notifications (role-specific)
- `documents` - Uploaded documents (student-specific)
- `profiles` - Student profiles
- `calendar_events` - Calendar events (student-specific)
- `job_notifications` - Job postings (CDC-specific)
- `support_contacts` - Support directory (shared)

## Unified Configuration

File: `backend/core/config.py`

```python
# Single MongoDB connection
MONGO_URL = "mongodb://localhost:27017"
DB_NAME = "hirehub_unified_db"

# Unified authentication
SECRET_KEY = "SUPER_SECRET_KEY_CHANGE_ME_IN_PRODUCTION"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440

# Frontend URL
FRONTEND_URL = "http://localhost:5173"

# Available roles
AVAILABLE_ROLES = ["student", "cdc", "admin", "recruiter"]
```

## Key Merge Points

### 1. Authentication System
- Unified auth service supporting all roles
- Single JWT secret for all roles
- Role detection during login
- Token stored in sessionStorage

### 2. Routing Architecture
- Single FastAPI app with role-prefixed routes
- `/api/student/*` - Student endpoints
- `/api/cdc/*` - CDC endpoints
- `/api/recruiter/*` - Recruiter endpoints

### 3. Frontend Routing
- Role-based route protection
- Automatic redirect on login
- Access denied for wrong roles

### 4. Database
- Single MongoDB instance
- Collections organized by feature
- Role-based access control in queries

## Migration from Old Structure

### For Development
```bash
# Backend
cd backend
python main.py

# Frontend (in separate terminal)
cd frontend
npm run dev
```

### For Production
```bash
# Backend
pip install -r requirements.txt
export SECRET_KEY="your-production-secret"
export MONGO_URL="mongodb+srv://..."
python main.py

# Frontend
npm run build
# Deploy dist/ folder
```

## Features

### Student Dashboard
- Browse recruitment drives
- Manage job applications
- View profile & analytics
- Document management
- Calendar/timeline view
- Notifications
- Support directory

### CDC/Admin Dashboard
- Create job notifications
- View applications
- Manage recruitment drives
- Statistics & analytics
- Student management

### Recruiter Dashboard (Prepared)
- (To be implemented)

## Technologies

### Backend
- FastAPI (Python web framework)
- MongoDB (NoSQL database)
- PyJWT (Authentication)
- Pydantic (Data validation)
- Uvicorn (ASGI server)

### Frontend
- React 19
- Vite (Build tool)
- React Router v7 (Routing)
- Material-UI (UI components)
- React Query (Data fetching)
- Zustand (State management)
- Axios (HTTP client)

## Merged Dependencies

### Backend (requirements.txt)
- FastAPI, Uvicorn
- PyMongo, Motor
- python-jose, passlib, bcrypt
- Pydantic, pydantic-settings
- slowapi (rate limiting)
- pytest, httpx

### Frontend (package.json)
- react, react-dom
- react-router-dom
- @mui/material, @mui/icons-material
- @tanstack/react-query
- axios, zod
- react-hot-toast
- mermaid, react-dropzone

## Deployment Considerations

1. **Database**: Set up MongoDB Atlas or local MongoDB with authentication
2. **Backend**: Deploy to cloud (AWS, GCP, Heroku)
3. **Frontend**: Deploy to CDN (Vercel, Netlify, AWS S3)
4. **Environment Variables**: Set SECRET_KEY, MONGO_URL, FRONTEND_URL
5. **CORS**: Update allowed origins in production
6. **SSL**: Enable HTTPS in production

## Next Steps

1. ✅ Unified backend created
2. ✅ Unified frontend created
3. ✅ Role-based routing implemented
4. ✅ Authentication system unified
5. ⏳ Add Recruiter dashboard features
6. ⏳ Implement advanced permissions
7. ⏳ Add real-time features (WebSocket)
8. ⏳ Performance optimization
9. ⏳ Production deployment

## Support

See documentation files in `frontend/`:
- `ARCHITECTURE.md` - Detailed architecture
- `MERGE_SUMMARY.md` - Merge information
- `QUICK_START.md` - Getting started
