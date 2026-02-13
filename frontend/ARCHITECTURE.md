# HireHub Unified Frontend - Architecture Documentation

## Overview

The unified frontend merges the CDC Member Dashboard and Student Dashboard into a single application with role-based routing and access control.

## Key Features

1. **Role-Based Routing**: Automatic routing based on user role (Student, CDC, Recruiter, Admin)
2. **Unified Authentication**: Single login system supporting multiple roles
3. **Modular Architecture**: Separate page folders for each role
4. **Shared Components**: Common UI components used across all roles
5. **Centralized State Management**: Using Zustand + React Context + React Query

## Directory Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── auth/                 # Unified auth pages (login, signup)
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── landing/              # Landing/home pages
│   │   │   └── HomePage.jsx
│   │   ├── student/              # Student-specific pages
│   │   │   ├── applications/
│   │   │   ├── calendar/
│   │   │   ├── documents/
│   │   │   ├── notifications/
│   │   │   ├── profile/
│   │   │   └── ...
│   │   ├── cdc/                  # CDC/Admin-specific pages
│   │   │   ├── DashboardHome.jsx
│   │   │   ├── CreateJobNotification.jsx
│   │   │   ├── ViewJobNotifications.jsx
│   │   │   └── JobNotificationDetail.jsx
│   │   ├── recruiter/            # Recruiter-specific pages (future)
│   │   └── NotFound.jsx
│   │
│   ├── components/
│   │   ├── common/               # Shared components
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── RoleBasedRoute.jsx  # NEW: Role-based route protection
│   │   │   ├── StatusBadge.jsx
│   │   │   └── ...
│   │   ├── layout/               # Layout components
│   │   │   ├── MainLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── student/              # Student-specific components
│   │   ├── cdc/                  # CDC-specific components
│   │   └── dashboard/            # Dashboard components
│   │
│   ├── services/
│   │   ├── apiClient.js          # Unified API client
│   │   ├── authService.js        # ENHANCED: Multi-role auth
│   │   ├── studentService.js
│   │   ├── jobNotificationService.js
│   │   ├── dashboardService.js
│   │   └── ...
│   │
│   ├── context/
│   │   ├── AuthContext.jsx       # ENHANCED: Role-aware auth context
│   │   ├── ThemeContext.jsx
│   │   └── UIPreferencesContext.jsx
│   │
│   ├── store/
│   │   └── jobNotificationStore.js
│   │
│   ├── theme/
│   │   ├── darkTheme.js
│   │   ├── lightTheme.js
│   │   └── index.js
│   │
│   ├── App.jsx                   # UNIFIED: Main app with role-based routing
│   ├── main.jsx
│   └── index.css
│
├── public/
├── package.json                  # MERGED: All dependencies
├── vite.config.js
├── eslint.config.js
└── index.html
```

## Role-Based Routing Architecture

### Authentication Flow

```
Login Form (unified)
    │
    ├─► Try Student Endpoint (/api/auth/student/login)
    │       ✓ Success → role: 'student'
    │       ✗ Fail → Try CDC
    │
    ├─► Try CDC Endpoint (/api/auth/cdc/login)
    │       ✓ Success → role: 'cdc' or 'admin'
    │       ✗ Fail → Try Recruiter
    │
    └─► Try Recruiter Endpoint (/api/auth/recruiter/login)
            ✓ Success → role: 'recruiter'
            ✗ Fail → Show error
```

### Route Protection

```
RoleBasedRoute Component
    │
    ├─ Check isAuthenticated
    │   ├─ false → Redirect /auth/login
    │   └─ true → Continue
    │
    └─ Check hasRole(requiredRoles)
        ├─ false → Redirect /unauthorized
        └─ true → Render children
```

## Available Routes

### Public Routes
- `/` - Landing page (redirects based on auth status)
- `/auth/login` - Unified login for all roles
- `/auth/signup` - Sign up page

### Student Routes (Protected)
- `/student/dashboard` - Main student dashboard
- `/student/drives` - Active recruitment drives
- `/student/drives/:id` - Drive details
- `/student/applications` - My applications
- `/student/profile` - Student profile
- `/student/documents` - Document library
- `/student/calendar` - Calendar/timeline
- `/student/notifications` - Notifications
- `/student/analytics` - Analytics
- `/student/support` - Support directory

### CDC/Admin Routes (Protected)
- `/cdc/dashboard` - CDC admin dashboard
- `/cdc/create-job-notification` - Create job notification
- `/cdc/job-notifications` - View all job notifications
- `/cdc/job-notifications/:id` - Job notification details
- `/cdc/edit-job-notification/:id` - Edit job notification

### Recruiter Routes (Protected)
- `/recruiter/dashboard` - Recruiter dashboard (future implementation)

## Context API

### AuthContext (Enhanced)

Provides role-aware authentication:

```javascript
{
  user: {
    loggedIn: boolean,
    email: string,
    role: 'student' | 'cdc' | 'admin' | 'recruiter',
    userId: string,
    name: string
  },
  login: async (email, password) => void,
  signup: async (data) => void,
  logout: () => void,
  isAuthenticated: boolean,
  hasRole: (roles: string | string[]) => boolean,
  role: string
}
```

Usage:
```javascript
const { hasRole, isAuthenticated, role } = useAuth();

if (hasRole('cdc')) {
  // Allow CDC-specific actions
}
```

## Authentication Service (Enhanced)

### Multi-Role Support

```javascript
// Auto-detect role
const result = await authService.login(email, password);

// Specify role
const result = await authService.login(email, password, 'cdc');
```

## Environment Variables

Create a `.env` file with:

```env
VITE_API_URL=http://localhost:5000
```

## Building & Running

### Development
```bash
npm install
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

### Linting
```bash
npm run lint
```

## Dependencies

Core Dependencies:
- `react@^19.2.0` - UI library
- `react-router-dom@^7.11.0` - Routing
- `@mui/material@^7.3.6` - Material Design components
- `@tanstack/react-query@^5.90.12` - Server state management
- `zustand@^5.0.9` - Client state management
- `axios@^1.13.2` - HTTP client
- `react-hook-form@^7.68.0` - Form handling
- `zod@^4.2.1` - Schema validation
- `date-fns@^4.1.0` - Date utilities
- `react-hot-toast@^2.6.0` - Toast notifications
- `mermaid@^11.4.1` - Diagram rendering
- `react-dropzone@^14.3.8` - File upload

## Migration Notes

### From CDC Frontend
- CDC-specific pages moved to `pages/cdc/`
- Services merged into unified `services/` folder
- CDC components use role-based route protection
- Login page removed (using unified login)

### From Student Frontend
- Base structure maintained
- New role-based routing layer added
- Enhanced AuthContext with role support
- Backwards compatible with existing routes

## Performance Considerations

1. **Code Splitting**: Different role pages are split into separate chunks
2. **Lazy Loading**: Routes are optimized for lazy loading
3. **Query Optimization**: React Query caches are role-specific
4. **Theme**: Shared theme context across all roles

## Security

1. **Token Storage**: Using sessionStorage for tokens (more secure than localStorage)
2. **Route Protection**: All role-specific routes are protected
3. **Role Verification**: Backend validates user role for API requests
4. **CORS**: API client includes Authorization header automatically

## Development Workflow

1. Create features in role-specific folders
2. Share common components in `components/common/`
3. Use role-based imports from AuthContext
4. Test across different roles

## Future Enhancements

1. Add Recruiter dashboard implementation
2. Implement role-specific permissions system
3. Add advanced analytics for each role
4. Implement real-time collaboration features
5. Add offline support

## Support

For issues or questions about the architecture, refer to the individual service files and context implementations.
