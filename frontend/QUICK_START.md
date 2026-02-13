# HireHub Unified Frontend - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Git

### Installation

```bash
# Navigate to the frontend directory
cd /workspaces/HireHub-vvitu/HIreHubIUpdatedSeparatedVersions/frontend

# Install dependencies
npm install

# Create .env file with API configuration
echo "VITE_API_URL=http://localhost:5000" > .env
```

### Development Server

```bash
# Start the development server
npm run dev

# The app will be available at http://localhost:5173
```

Open your browser and navigate to the URL. You'll see the landing page that redirects based on authentication status.

---

## 🔐 Login & Testing

### Test Credentials (Example)

**Student Account**:
```
Email: student@example.com
Password: password123
Expected Route: /student/dashboard
```

**CDC/Admin Account**:
```
Email: admin@example.com
Password: password123
Expected Route: /cdc/dashboard
```

---

## 📱 Testing Role-Based Routes

### Test the Login Flow

1. **Landing Page (/)**: 
   - Not logged in → Shows landing page
   - Logged in as Student → Redirects to /student/dashboard
   - Logged in as CDC → Redirects to /cdc/dashboard

2. **Student Login** (/auth/login)
   - Enter student credentials
   - Should redirect to /student/dashboard
   - Access student features (drives, applications, etc.)

3. **CDC Login** (/auth/login)
   - Enter CDC credentials
   - Should redirect to /cdc/dashboard
   - Access CDC features (job notifications, etc.)

4. **Protected Routes**
   - Try accessing /student/dashboard as CDC → /unauthorized
   - Try accessing /cdc/dashboard as Student → /unauthorized
   - Try accessing any protected route without login → /auth/login

---

## 📁 Key Files to Know

### Main Application
- **App.jsx** - Main routing configuration
- **main.jsx** - App entry point
- **index.html** - HTML template

### Authentication
- **src/context/AuthContext.jsx** - Role-aware auth context
- **src/services/authService.js** - Multi-role authentication
- **src/components/common/RoleBasedRoute.jsx** - Route protection

### Routing
- **src/pages/auth/** - Login/Signup pages
- **src/pages/student/** - Student-specific pages
- **src/pages/cdc/** - CDC-specific pages
- **src/pages/landing/** - Landing page

### Components
- **src/components/common/** - Shared UI components
- **src/components/layout/** - Layout (MainLayout, Navbar, Sidebar)
- **src/components/[feature]/** - Feature-specific components

### Services
- **src/services/apiClient.js** - Unified API client
- **src/services/authService.js** - Enhanced authentication
- **src/services/[feature]Service.js** - Feature services

---

## 🎨 Theme & Styling

### Toggle Theme
Click the theme toggle button in the Navbar to switch between light and dark modes. The preference is saved to localStorage.

### Customize Theme
Edit theme files in `src/theme/`:
- **lightTheme.js** - Light theme colors
- **darkTheme.js** - Dark theme colors
- **index.js** - Theme utilities

---

## 🛠️ Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

---

## 📝 Project Structure Quick Reference

```
src/
├── App.jsx                    # Main app with routing
├── pages/
│   ├── auth/                  # Login/Signup
│   ├── student/               # Student pages
│   ├── cdc/                   # CDC pages
│   └── landing/               # Landing page
├── components/
│   ├── common/                # Shared components
│   ├── layout/                # Main layout
│   └── [feature]/             # Feature components
├── services/
│   ├── authService.js         # Auth logic
│   ├── apiClient.js          # API client
│   └── [feature]Service.js    # Feature services
├── context/
│   ├── AuthContext.jsx        # Auth state
│   ├── ThemeContext.jsx       # Theme state
│   └── UIPreferencesContext.jsx
├── store/
│   └── jobNotificationStore.js
├── theme/
│   ├── lightTheme.js
│   └── darkTheme.js
└── index.css
```

---

## 🔗 API Integration

### Base URL
Set in `.env` file:
```
VITE_API_URL=http://localhost:5000
```

### Supported Endpoints
All requests automatically include the auth token. The service supports:

**Student Backend**:
- POST `/api/auth/student/login`
- POST `/api/auth/student/signup`
- GET `/api/auth/student/me`

**CDC Backend**:
- POST `/api/auth/cdc/login`
- POST `/api/auth/cdc/signup`
- GET `/api/auth/cdc/me`

### Adding New Services
Create a new file in `src/services/`:

```javascript
import { fetchClient } from './apiClient';

export const myService = {
  fetchData: () => fetchClient('/api/my-endpoint', { method: 'GET' }),
  createItem: (data) => fetchClient('/api/my-endpoint', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};
```

---

## 🎯 Role-Based Development

### Checking User Role
```javascript
import { useAuth } from './context/AuthContext';

function MyComponent() {
  const { hasRole, role } = useAuth();
  
  // Check single role
  if (hasRole('cdc')) {
    // Show CDC-specific UI
  }
  
  // Check multiple roles
  if (hasRole(['student', 'recruiter'])) {
    // Show for students and recruiters
  }
  
  // Get current role
  console.log('Current role:', role);
}
```

### Creating Role-Protected Routes
```javascript
import RoleBasedRoute from './components/common/RoleBasedRoute';

<Route
  element={
    <RoleBasedRoute requiredRoles={['cdc', 'admin']}>
      <MainLayout />
    </RoleBasedRoute>
  }
>
  <Route path="/cdc/dashboard" element={<CDCDashboard />} />
</Route>
```

---

## 🐛 Troubleshooting

### "Cannot find module" errors
- Check import paths are correct
- For CDC pages: use `../../services/`  instead of `../services/`
- Clear node_modules: `rm -rf node_modules && npm install`

### "Port 5173 already in use"
```bash
# Kill the process using the port
lsof -i :5173
kill -9 <PID>

# Or use a different port
npm run dev -- --port 3000
```

### API Connection Errors
1. Verify backend is running on the configured URL
2. Check VITE_API_URL in .env
3. Check browser console for CORS errors
4. Verify auth token is being sent

### Authentication Issues
1. Clear sessionStorage: `sessionStorage.clear()` in console
2. Check browser for stored tokens
3. Verify backend returns role in login response
4. Check AuthContext is wrapping the app

---

## 📚 Additional Resources

- **ARCHITECTURE.md** - Detailed architecture documentation
- **MERGE_SUMMARY.md** - Merge summary and checklist
- **React Router Docs** - https://reactrouter.com
- **Material-UI Docs** - https://mui.com

---

## 🤝 Contributing

When adding new features:

1. **For Student Features**:
   - Add pages in `src/pages/student/`
   - Add components in `src/components/[feature]/`
   - Add services in `src/services/`
   - Protect routes with role check

2. **For CDC Features**:
   - Add pages in `src/pages/cdc/`
   - Add components in `src/components/cdc/`
   - Use role-based routes

3. **For Shared Features**:
   - Add components in `src/components/common/`
   - Create shared services
   - Use in multiple roles

---

## 📞 Need Help?

1. Check the ARCHITECTURE.md for detailed structure
2. Review existing components for patterns
3. Check Auth flow in AuthContext.jsx
4. Review route setup in App.jsx

---

**Happy Coding! 🎉**
