# Frontend Architecture & Improvements

## Overview

The RateMyStore frontend is a comprehensive React-based single-page application (SPA) with role-based access control, advanced form validation, and a modern, responsive user interface.

---

## 🎨 Recent Updates & Enhancements

### 1. **State Management with Context API**
- **File**: `src/context/AuthContext.jsx`
- Global authentication context for managing user state
- Functions: `login()`, `logout()`, `updateUser()`, `hasRole()`, `hasAnyRole()`
- Automatic token persistence to localStorage
- Automatic token restoration on app reload

### 2. **Form Validation Framework**
- **Validation Utilities**: `src/utils/validators.js`
  - Email regex validation
  - Password validation (8-16 chars, uppercase, special char)
  - Name validation (20-60 alphanumeric chars)
  - Address validation (max 400 chars)
  - Helper functions for displaying validation errors

- **Yup Schemas**: `src/schemas/validationSchemas.js`
  - `loginSchema` - Email & password validation
  - `signupSchema` - Comprehensive user registration
  - `updatePasswordSchema` - Password change with constraints
  - `ratingSchema` - Rating submission validation
  - `storeSchema` - Store creation/update validation

### 3. **Enhanced Form Components**
- **Login Page** (`src/pages/Login/Login.jsx`)
  - Formik integration with Yup validation
  - Real-time backend health check (every 3 seconds)
  - Visual backend status indicator
  - Test credentials display
  - Signup link for new users

- **Signup Page** (`src/pages/Signup/Signup.jsx`)
  - Full user registration with validation
  - Name character counter (20-60 chars)
  - Address textarea with character counter
  - Password strength requirements display
  - Role selection (User/Owner)
  - Auto-login after successful signup

- **Update Password** (`src/pages/UpdatePassword/UpdatePassword.jsx`)
  - Current password verification
  - New password validation
  - Confirm password matching
  - Password requirements display
  - Cancel button for easy navigation

### 4. **API Integration with Axios**
- **File**: `src/services/api.js`
- Axios instance with JWT interceptors
- Automatic token injection in request headers
- Response error handling
- Automatic logout on 401 (token expiration)
- Organized endpoints:
  - `authAPI` - Login, signup, password update
  - `adminAPI` - User and store management
  - `ownerAPI` - Store ratings and statistics
  - `storesAPI` - Store browsing and management
  - `ratingsAPI` - Rating submission and management
  - `userAPI` - User profile management

### 5. **Toast Notifications**
- **File**: `src/components/Toast/Toast.jsx`
- `react-toastify` integration for user feedback
- Automatic dismissal (4 seconds)
- Success, error, warning, and info messages
- Non-intrusive positioning (top-right)

### 6. **Enhanced Table Components**

#### StoreTable
- **File**: `src/components/StoreTable/StoreTable.jsx`
- Clickable column headers for sorting
- Ascending/descending sort indicators
- Pagination with 10 items per page
- Interactive rating stars display
- Action buttons (Rate, Edit, Delete)
- Empty state messaging
- Responsive design

#### UserTable
- **File**: `src/components/UserTable/UserTable.jsx`
- Similar sorting and pagination features
- Role badges with color coding
- Edit/Delete user functionality
- Results counter
- Admin-specific features

### 7. **Interactive Rating Stars**
- **File**: `src/components/RatingStars/RatingStars.jsx`
- Interactive star selection with hover preview
- Display actual ratings with decimals
- Three size options (small, medium, large)
- Read-only mode for display
- Smooth animations and transitions

### 8. **Improved Header Component**
- **File**: `src/components/Header/Header.jsx`
- User email and role display
- Color-coded role badges (admin/owner/user)
- Password update button
- Logout functionality
- Sticky positioning
- Responsive design

### 9. **Modern Styling & UI/UX**
- **Color Scheme**: 
  - Primary gradient: `#667eea` to `#764ba2`
  - Error: `#dc3545`
  - Success: `#28a745`
  - Warning: `#ffc107`
  
- **Design Features**:
  - Card-based layouts with shadows
  - Smooth animations and transitions
  - Hover effects on interactive elements
  - Proper whitespace and typography
  - Accessibility considerations

- **CSS Files Updated**:
  - `Login.css` - Modern gradient background
  - `Signup.css` - Comprehensive form styling
  - `UpdatePassword.css` - Password form styling
  - `Header.css` - Sticky header with gradients
  - `StoreTable.css` - Professional table styling
  - `UserTable.css` - Admin table styling
  - `RatingStars.css` - Star animation effects
  - `App.css` - Global styles and utilities

### 10. **Responsive Design**
- Mobile-first approach
- Breakpoints:
  - Desktop: 1200px+
  - Tablet: 768px - 1199px
  - Mobile: Below 768px
  - Small Mobile: Below 480px

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Header/
│   │   ├── Footer/
│   │   ├── ProtectedRoute/
│   │   ├── StoreTable/
│   │   ├── UserTable/
│   │   ├── RatingStars/
│   │   ├── SearchInput/
│   │   ├── StatsCard/
│   │   ├── Loader/
│   │   └── Toast/
│   ├── pages/
│   │   ├── Login/
│   │   ├── Signup/
│   │   ├── AdminDashboard/
│   │   ├── OwnerDashboard/
│   │   ├── UserDashboard/
│   │   ├── UpdatePassword/
│   │   ├── Unauthorized/
│   │   └── NotFound.jsx
│   ├── services/
│   │   └── api.js (Axios setup)
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── schemas/
│   │   └── validationSchemas.js
│   ├── utils/
│   │   └── validators.js
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── package.json
└── vite.config.js
```

---

## 🔑 Key Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Owner, User)
- Automatic token refresh and expiration handling
- Protected routes with role verification
- Automatic redirect based on user role

### Form Validation
- **Client-side**: Formik + Yup for user experience
- **Server-side**: Backend validates all inputs for security
- Real-time validation feedback
- Character counters for length validation
- Clear error messages for each validation rule

### Data Display
- Sortable tables with visual indicators
- Pagination for large datasets
- Filter support for searches
- Interactive rating stars
- Role-based action buttons
- Empty states with helpful messages

### User Experience
- Toast notifications for feedback
- Loading states during requests
- Disabled buttons during submission
- Responsive design for all devices
- Keyboard accessible forms
- Smooth animations and transitions

---

## 📦 Dependencies

### Core
- `react` - UI framework
- `react-dom` - React rendering
- `react-router-dom` - Client-side routing

### Form & Validation
- `formik` - Form state management
- `yup` - Schema validation
- `axios` - HTTP client with interceptors

### UI & Notifications
- `react-toastify` - Toast notifications

---

## 🚀 Getting Started

### Install Dependencies
```bash
cd frontend
npm install
```

### Development
```bash
npm run dev
# Opens at http://localhost:3000 (or configured port)
```

### Build
```bash
npm run build
# Creates optimized production build
```

### Preview Production Build
```bash
npm run preview
```

---

## 🔐 Security Features

1. **Token Management**
   - JWT stored in localStorage
   - Automatic injection via axios interceptors
   - Expiration handling (redirects to login)

2. **Input Validation**
   - Client-side for UX
   - Server-side for security
   - XSS protection through React

3. **API Security**
   - CORS configured
   - Authorization headers required
   - 401 responses trigger logout

4. **Password Requirements**
   - 8-16 characters
   - At least one uppercase letter
   - At least one special character

---

## 🎯 Form Validation Rules

### Email
- Valid email format
- Regex: `/^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/`

### Name
- 20-60 characters
- Alphanumeric and spaces only
- Regex: `/^[a-zA-Z0-9\s]{20,60}$/`

### Address
- Maximum 400 characters
- No special restrictions beyond length

### Password
- 8-16 characters
- At least one uppercase (A-Z)
- At least one special (!@#$%^&*-)
- Regex: `/^(?=.*[A-Z])(?=.*[!@#$%^&*-]).{8,16}$/`

---

## 🎨 UI/UX Best Practices

1. **Consistency**
   - Uniform button styles
   - Consistent spacing (8px grid)
   - Color scheme throughout

2. **Accessibility**
   - ARIA labels on important elements
   - Keyboard navigation support
   - High contrast text
   - Proper heading hierarchy

3. **Performance**
   - Lazy loading components
   - Optimized re-renders
   - Efficient state management
   - Minified CSS and JS

4. **Mobile Responsive**
   - Touch-friendly buttons (min 44x44px)
   - Readable font sizes
   - Proper viewport configuration
   - Mobile-optimized navigation

---

## 🔗 API Integration

All API calls go through the centralized service in `src/services/api.js`:

```javascript
// Example: Login
const response = await authAPI.login(email, password);

// Example: Get users with pagination
const users = await adminAPI.getUsers(page, limit, filters);

// Example: Submit rating
const result = await ratingsAPI.submitRating(storeId, rating, comment);
```

---

## 🛠️ Common Tasks

### Add a New Validation Schema
```javascript
// In src/schemas/validationSchemas.js
export const mySchema = Yup.object().shape({
  field: Yup.string().required('Field is required'),
});
```

### Use Auth Context
```javascript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, logout, hasRole } = useAuth();
  
  if (hasRole('admin')) {
    // Show admin content
  }
}
```

### Show Toast Notification
```javascript
import { toast } from 'react-toastify';

toast.success('Success message');
toast.error('Error message');
toast.info('Info message');
toast.warning('Warning message');
```

---

## 📱 Testing Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ratemystore.com | test123 |
| Owner | john@example.com | test123 |
| User | mike@example.com | test123 |

---

## 🐛 Troubleshooting

### "Failed to fetch" error
- Check if backend server is running on port 5000
- Verify CORS is enabled on backend
- Check browser console for detailed errors

### Validation not working
- Ensure Formik is properly configured
- Check that form is wrapped with `<Formik>`
- Verify schema is imported correctly

### Styles not applying
- Clear cache: `Ctrl+Shift+Delete` in browser
- Check CSS file names match imports
- Verify CSS is imported in component

---

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Formik Documentation](https://formik.org)
- [Yup Documentation](https://github.com/jquense/yup)
- [Axios Documentation](https://axios-http.com)
- [React Router](https://reactrouter.com)
- [React Toastify](https://fkhadra.github.io/react-toastify)

---

**Last Updated**: January 16, 2026
**Version**: 2.0.0
