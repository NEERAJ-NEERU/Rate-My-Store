# Frontend Quick Reference Guide

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 📁 Key Files Location

| Purpose | File Path |
|---------|-----------|
| Authentication | `context/AuthContext.jsx` |
| Form Validation | `schemas/validationSchemas.js` |
| Validators Utils | `utils/validators.js` |
| API Service | `services/api.js` |
| Notifications | `components/Toast/Toast.jsx` |
| Login Page | `pages/Login/Login.jsx` |
| Signup Page | `pages/Signup/Signup.jsx` |
| Update Password | `pages/UpdatePassword/UpdatePassword.jsx` |
| Store Table | `components/StoreTable/StoreTable.jsx` |
| User Table | `components/UserTable/UserTable.jsx` |
| Rating Stars | `components/RatingStars/RatingStars.jsx` |
| Header | `components/Header/Header.jsx` |

---

## 💻 Code Snippets

### Use Authentication
```javascript
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, logout, hasRole } = useAuth();
  
  if (!user) return <Navigate to="/" />;
  if (hasRole('admin')) {
    // Show admin content
  }
}
```

### Show Toast Notification
```javascript
import { toast } from 'react-toastify';

toast.success('Operation successful!');
toast.error('Something went wrong');
toast.info('Information message');
toast.warning('Warning message');
```

### Make API Call
```javascript
import { authAPI } from '../services/api';

try {
  const response = await authAPI.login(email, password);
  // Token is automatically added to requests
} catch (error) {
  toast.error(error.message);
}
```

### Create Form with Validation
```javascript
import { useFormik } from 'formik';
import { loginSchema } from '../schemas/validationSchemas';

const formik = useFormik({
  initialValues: { email: '', password: '' },
  validationSchema: loginSchema,
  onSubmit: (values) => {
    // Handle submission
  }
});
```

### Use Table with Sorting
```javascript
<StoreTable
  stores={storesData}
  onRateStore={handleRate}
  isAdmin={true}
/>
```

### Display Rating Stars
```javascript
<RatingStars 
  rating={4.5}
  onRate={handleRate}
  size="medium"
/>
```

---

## 🎨 Color Codes

```css
/* Primary Gradient */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Status Colors */
--success: #28a745;
--error: #dc3545;
--warning: #ffc107;
--info: #17a2b8;

/* Neutrals */
--primary-text: #333;
--secondary-text: #666;
--muted-text: #999;
--light-bg: #f5f6fa;
--white: #ffffff;
```

---

## 🔐 Validation Rules Quick Check

```javascript
// Email: Valid email format
export const validateEmail = (email) => 
  /^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);

// Password: 8-16 chars, 1 uppercase, 1 special
export const validatePassword = (password) => 
  /^(?=.*[A-Z])(?=.*[!@#$%^&*-]).{8,16}$/.test(password);

// Name: 20-60 chars, alphanumeric + spaces
export const validateName = (name) => 
  /^[a-zA-Z0-9\s]{20,60}$/.test(name);

// Address: Max 400 chars
export const validateAddress = (address) => 
  address && address.length <= 400;
```

---

## 📊 API Endpoints

```javascript
// Auth
authAPI.login(email, password)
authAPI.signup(userData)
authAPI.updatePassword(userId, oldPwd, newPwd)
authAPI.logout()

// Admin
adminAPI.getDashboard()
adminAPI.getUsers(page, limit, filters)
adminAPI.getStores(page, limit, filters)
adminAPI.deleteUser(userId)
adminAPI.deleteStore(storeId)

// Owner
ownerAPI.getDashboard()
ownerAPI.getStoreRatings(storeId, page, limit)
ownerAPI.getStoreRaters(storeId)

// Stores
storesAPI.getStores(page, limit, filters, sort)
storesAPI.getStoreDetails(storeId)
storesAPI.createStore(data)
storesAPI.updateStore(storeId, data)

// Ratings
ratingsAPI.submitRating(storeId, rating, comment)
ratingsAPI.updateRating(storeId, rating, comment)
ratingsAPI.deleteRating(storeId)

// User
userAPI.getProfile(userId)
userAPI.getUserStores(page, limit, filters)
```

---

## 🎯 Common Tasks

### Add a New Page
1. Create folder in `pages/MyPage/`
2. Create `MyPage.jsx` (component)
3. Create `MyPage.css` (styles)
4. Import in `App.jsx`
5. Add route in `App.jsx`

### Add Form Validation
1. Add schema to `schemas/validationSchemas.js`
2. Import in component
3. Use with Formik
4. Bind inputs with `getFieldProps()`

### Add API Endpoint
1. Add method to appropriate API in `services/api.js`
2. Use `axiosInstance.get/post/put/delete`
3. Call from component with try-catch

### Style a Component
1. Create `ComponentName.css` in same folder
2. Use color scheme from App.css
3. Follow responsive breakpoints
4. Test on mobile

---

## 🐛 Debugging Tips

### Backend not responding?
```javascript
// Check status in Login page
// Or call manually:
import { healthCheck } from '../services/api';
healthCheck().then(() => console.log('OK'));
```

### Form not validating?
```javascript
// Check Formik is properly set up
// Verify schema is imported
// Check field names match schema
console.log(formik.errors); // See errors
console.log(formik.touched); // See what's been touched
```

### Styles not applying?
```javascript
// Check CSS file is imported
// Clear browser cache (Ctrl+Shift+Delete)
// Check class names match
// Use browser DevTools (F12)
```

### API call failing?
```javascript
// Check backend is running
// Check browser console (F12)
// Check Authorization header is sent
// Check token is valid in localStorage
```

---

## 📱 Responsive Classes

```css
/* Utility Classes */
.text-center { text-align: center; }
.text-muted { color: #999; font-size: 12px; }
.flex { display: flex; }
.flex-center { display: flex; align-items: center; justify-content: center; }

/* Margin Utilities */
.mt-1, .mt-2, .mt-3, .mt-4 { margin-top: 8px * n; }
.mb-1, .mb-2, .mb-3, .mb-4 { margin-bottom: 8px * n; }

/* Padding Utilities */
.p-1, .p-2, .p-3, .p-4 { padding: 8px * n; }
```

---

## 🎯 Testing Credentials

```
Admin:
  Email: admin@ratemystore.com
  Password: test123

Owner:
  Email: john@example.com
  Password: test123

User:
  Email: mike@example.com
  Password: test123
```

---

## 🔄 State Flow

```
User Input (Form)
    ↓
Formik (State + Validation)
    ↓
Submit Handler (API Call)
    ↓
Axios Request (with JWT)
    ↓
Backend Response
    ↓
Update AuthContext
    ↓
Toast Notification
    ↓
Navigate or Update UI
```

---

## 📦 Component Props

### StoreTable
```javascript
<StoreTable
  stores={[]}           // Array of store objects
  onRateStore={() => {}} // Callback for rate button
  isAdmin={false}       // Show admin actions
  onDelete={() => {}}    // Delete callback
/>
```

### RatingStars
```javascript
<RatingStars
  rating={3.5}          // Current rating (0-5)
  onRate={(val) => {}}   // Selection callback
  readonly={false}      // Disable interaction
  size="medium"         // Size: small, medium, large
/>
```

### Header
```javascript
<Header
  title="Page Title"    // Page title to display
/>
// Automatically shows user info and logout
```

---

## 🚀 Performance Tips

1. **Lazy Load Images**: Use img with src
2. **Optimize Re-renders**: Use useCallback for handlers
3. **Pagination**: Show 10 items per page
4. **Debounce Searches**: Use setTimeout
5. **Memoize Components**: Use React.memo for static components

---

## 🔐 Security Checklist

- [x] JWT tokens in localStorage
- [x] Authorization headers on requests
- [x] Automatic logout on 401
- [x] Form validation on client
- [x] Server-side validation required
- [x] CORS configured
- [x] Password hashing (backend)
- [x] Input sanitization (React)

---

## 📈 Deployment

```bash
# Build for production
npm run build

# Output in dist/ folder
# Deploy to: Vercel, Netlify, Heroku, etc.

# Environment variables needed:
VITE_API_URL=https://your-backend.com/api
```

---

## 🆘 Getting Help

| Issue | Solution |
|-------|----------|
| "Cannot find module" | Run `npm install` |
| Styles not loading | Check CSS import and class names |
| API returning 401 | Token expired, need to login again |
| Form not submitting | Check Formik setup and validation |
| Table not sorting | Click on column header |
| Mobile view broken | Check responsive breakpoints in CSS |

---

## 📚 File Organization

```
Frontend Structure:
├── components/      (Reusable UI components)
├── pages/          (Page components with routing)
├── services/       (API integration)
├── context/        (State management)
├── schemas/        (Yup validation schemas)
├── utils/          (Helper functions)
└── App.jsx         (Main app with routes)
```

---

## 🎓 Learn More

- **React**: https://react.dev
- **Formik**: https://formik.org
- **Yup**: https://github.com/jquense/yup
- **Axios**: https://axios-http.com
- **React Router**: https://reactrouter.com

---

**Keep this document handy for quick reference!**

Version: 2.0 | Updated: Jan 16, 2026
