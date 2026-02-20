# HireHub Frontend

## Overview

Modern React-based frontend for HireHub campus placement management system, supporting both Student and CDC Member portals.

## Technology Stack

- **React 19** - UI library
- **Material-UI (MUI) v7** - Component library
- **React Router v7** - Routing
- **TanStack Query v5** - Server state management
- **Zustand** - Client state management
- **Axios** - HTTP client
- **React Hook Form + Zod** - Form handling and validation
- **Vite/Rolldown** - Build tool

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── pages/
│   ├── students/              # ✅ Student portal pages
│   │   ├── StudentRoutes.jsx
│   │   ├── landing/          # Landing page
│   │   ├── dashboard/        # Student dashboard
│   │   ├── applications/     # Application management
│   │   ├── profile/          # Student profile
│   │   ├── documents/        # Document library
│   │   ├── calendar/         # Calendar view
│   │   └── notifications/    # Notifications
│   │
│   ├── cdc_member/           # ✅ CDC portal pages
│   │   ├── CdcRoutes.jsx
│   │   ├── Login.jsx
│   │   ├── DashboardHome.jsx
│   │   ├── CreateJobNotification.jsx
│   │   └── ViewJobNotifications.jsx
│   │
│   └── auth/                 # Authentication pages
│       ├── Login.jsx
│       └── Signup.jsx
│
├── components/
│   ├── layout/               # Layout components
│   ├── common/               # Shared components
│   └── [feature]/            # Feature-specific components
│
├── context/
│   ├── AuthContext.jsx       # Authentication state
│   ├── ThemeContext.jsx      # Theme management
│   └── UIPreferencesContext.jsx
│
├── services/
│   └── api.js                # API client configuration
│
├── utils/                    # Utility functions
├── theme/                    # MUI theme configuration
└── App.jsx                   # Main app component
```

## User Portals

### Student Portal (`/student/*`)
- **Dashboard:** View active drives and application status
- **Applications:** Track job applications
- **Profile:** Manage student profile and resume
- **Documents:** Access placement resources
- **Calendar:** View placement events
- **Analytics:** Personal placement statistics

### CDC Portal (`/cdc/*`)
- **Dashboard:** Placement overview and statistics
- **Drive Management:** Create and manage placement drives
- **Applications:** Review student applications
- **Notifications:** Send job notifications to students
- **Analytics:** Overall placement metrics

## Routing Structure

```jsx
/                           # Landing page
/login                      # Student/CDC login
/signup                     # Student signup

/student/*                  # Student portal (protected)
  /dashboard               # Student dashboard
  /drives                  # Active drives
  /applications            # My applications
  /profile                 # My profile
  /documents               # Documents
  /calendar                # Calendar
  /notifications           # Notifications
  /analytics               # Analytics

/cdc/*                      # CDC portal (protected)
  /dashboard               # CDC dashboard
  /drives                  # Manage drives
  /applications            # Review applications
  /notifications           # Send notifications
  /analytics               # Placement analytics
```

## Key Features

### 🔐 Authentication
- JWT-based authentication
- Role-based routing (Student vs CDC Member)
- Protected routes with authentication guards
- Auto-redirect based on user role

### 🎨 Theming
- Light/Dark mode support
- Material-UI theming
- Consistent design system
- Responsive design

### 📱 Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interfaces

### ⚡ Performance
- Code splitting by route
- Lazy loading
- Optimistic UI updates
- Query caching with TanStack Query

## API Integration

### API Base URL
```javascript
// Development
const API_URL = 'http://localhost:8000'

// Configure in src/services/api.js
```

### Student API Endpoints
```javascript
// Authentication
POST   /auth/signup
POST   /auth/login

// Drives
GET    /drives
GET    /drives/:id

// Applications
GET    /applications/my
POST   /applications
GET    /applications/:id

// Profile
GET    /profiles/me
PUT    /profiles/me
```

### CDC API Endpoints
```javascript
// Authentication
POST   /api/cdc/auth/login

// Dashboard
GET    /api/cdc/dashboard/stats
POST   /api/cdc/dashboard/drives

// Notifications
POST   /api/cdc/notifications
GET    /api/cdc/notifications
```

## State Management

### Global State (Zustand)
- User authentication state
- UI preferences
- Theme settings

### Server State (TanStack Query)
- API data fetching
- Caching and synchronization
- Optimistic updates
- Background refetching

### Local State (React Hooks)
- Component-specific state
- Form state (React Hook Form)

## Development Guidelines

### Adding a New Page

1. **Create page component:**
   ```jsx
   // src/pages/students/my-feature/MyFeaturePage.jsx
   export default function MyFeaturePage() {
     return <div>My Feature</div>
   }
   ```

2. **Add route:**
   ```jsx
   // src/pages/students/StudentRoutes.jsx
   import MyFeaturePage from './my-feature/MyFeaturePage'
   
   <Route path="my-feature" element={<MyFeaturePage />} />
   ```

3. **Add navigation (if needed):**
   ```jsx
   // src/components/layout/Sidebar.jsx
   { path: '/student/my-feature', label: 'My Feature', icon: <Icon /> }
   ```

### Creating API Calls

```javascript
// Use TanStack Query for data fetching
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'

// Fetch data
const { data, isLoading } = useQuery({
  queryKey: ['drives'],
  queryFn: () => axios.get('/drives').then(res => res.data)
})

// Mutate data
const mutation = useMutation({
  mutationFn: (newDrive) => axios.post('/drives', newDrive),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['drives'] })
  }
})
```

### Form Handling

```jsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

// Define schema
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
})

// Use in component
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema)
})
```

## Styling

### Material-UI Components
```jsx
import { Button, TextField, Box, Container } from '@mui/material'

<Box sx={{ padding: 2, backgroundColor: 'background.paper' }}>
  <TextField label="Email" fullWidth />
  <Button variant="contained">Submit</Button>
</Box>
```

### Custom Theme
```javascript
// src/theme/theme.js
export const theme = {
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#dc004e' }
  }
}
```

## Environment Variables

Create `.env.local`:
```env
VITE_API_URL=http://localhost:8000
VITE_APP_NAME=HireHub
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_URL
```

## Build and Deployment

### Development Build
```bash
npm run dev
# Runs on http://localhost:5173
```

### Production Build
```bash
npm run build
# Output in dist/ folder
```

### Preview Production Build
```bash
npm run preview
```

## Testing

```bash
# Run tests (when configured)
npm test

# Run E2E tests
npm run test:e2e
```

## Troubleshooting

### Port Already in Use
```bash
# Change port in vite.config.js
export default defineConfig({
  server: { port: 5174 }
})
```

### API Connection Issues
- Verify backend is running on port 8000
- Check CORS configuration in backend
- Verify API_URL in services/api.js

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Scripts

```json
{
  "dev": "vite",              // Start dev server
  "build": "vite build",      // Build for production
  "preview": "vite preview",  // Preview production build
  "lint": "eslint ."          // Run linter
}
```

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

---

**Frontend Version:** 2.0.0  
**Last Updated:** February 13, 2026
