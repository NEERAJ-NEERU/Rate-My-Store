# 🎉 RateMyStore - Complete Setup Guide

## ✅ Status: FULLY RUNNING & CONNECTED

### **What's Currently Running:**

**Backend Server:**
- ✅ Running on `http://localhost:5000`
- ✅ SQLite Database: Connected
- ✅ All APIs Ready (auth, admin, owner, stores, ratings)

**Frontend:**
- ✅ Open in browser: `C:\Users\mr\OneDrive\Attachments\Desktop\RateMyStore\index.html`
- ✅ Or use: `http://localhost:8000` (if using Python server)
- ✅ Live API connection working

---

## 🚀 Quick Start

### **1. Start Backend (if not already running)**

```bash
cd C:\Users\mr\OneDrive\Attachments\Desktop\RateMyStore\backend
node .\server.js
```

**Expected Output:**
```
✓ Connected to SQLite database
✓ Database schema initialized successfully
✓ Server is running on port 5000
```

### **2. Open Frontend in Browser**

**Option A - Direct HTML File**
```
C:\Users\mr\OneDrive\Attachments\Desktop\RateMyStore\index.html
```
Just open this file in your browser.

**Option B - Python HTTP Server**
```bash
cd C:\Users\mr\OneDrive\Attachments\Desktop\RateMyStore
python -m http.server 8000
```
Then go to: `http://localhost:8000`

---

## 👤 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@ratemystore.com | test123 |
| **Owner** | john@example.com | test123 |
| **User** | mike@example.com | test123 |

---

## 🌈 Features (No Red Color Errors!)

✅ **Login System**
- Real authentication with JWT tokens
- Email & password validation
- Automatic backend connection check (shows ✅ or ❌)

✅ **Admin Dashboard**
- Total users, stores, and ratings statistics
- Recent users list
- Recent stores list with ratings

✅ **Owner Dashboard**
- Store statistics
- Total ratings received
- Average rating display

✅ **User Dashboard**
- Browse all available stores
- View store ratings and reviews

✅ **Real-Time Sync**
- Frontend automatically detects if backend is running
- Shows connection status in login form
- Auto-reconnects every 3 seconds

---

## 📁 Project Structure

```
RateMyStore/
├── backend/
│   ├── server.js                 ← Start here
│   ├── config/
│   │   ├── database.js          (SQLite connection)
│   │   └── logger.js            (Winston logging)
│   ├── routes/
│   │   ├── auth.js              (Login/Signup)
│   │   ├── admin.js             (Admin endpoints)
│   │   ├── owner.js             (Owner endpoints)
│   │   ├── stores.js            (Store management)
│   │   ├── ratings.js           (Rating endpoints)
│   │   └── users.js             (User endpoints)
│   ├── database/
│   │   ├── schema.sql           (Database tables)
│   │   └── sample-data.sql      (Test data)
│   ├── scripts/
│   │   └── init-db.js           (Database setup)
│   ├── ratemystore.db           (SQLite database file)
│   └── package.json             (Node dependencies)
│
├── frontend/
│   ├── src/                     (React components - not used in simple version)
│   ├── index.html               ← Open this in browser
│   └── package.json
│
└── index.html                   ← Simple HTML frontend (MAIN FILE!)
```

---

## 🔧 Available API Endpoints

### **Authentication**
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/logout` - Logout
- `PATCH /api/auth/update-password` - Change password

### **Admin**
- `GET /api/admin/dashboard` - Get stats and overview
- `GET /api/admin/users` - List all users
- `GET /api/admin/stores` - List all stores

### **Owner**
- `GET /api/owner/dashboard` - Get owner statistics
- `GET /api/owner/stores/:id/ratings` - Get store ratings

### **Stores**
- `GET /api/stores` - List all stores
- `GET /api/stores/:id` - Get store details
- `POST /api/stores` - Create new store (owner only)

### **Ratings**
- `POST /api/user/ratings` - Submit/update rating
- `DELETE /api/user/ratings/:id` - Delete rating

---

## 📊 Database Tables

**users** - User accounts (admin, owner, user roles)
- id, name, email, password, address, role, created_at, updated_at

**stores** - Store listings
- id, name, email, address, owner_id, created_at, updated_at

**ratings** - Store ratings and reviews
- id, user_id, store_id, rating (1-5), comment, created_at, updated_at

---

## 🐛 Troubleshooting

### **"❌ Disconnected - Start backend first!"**
- Make sure backend is running: `node .\server.js` in the backend folder
- Check port 5000 is available

### **"Red error messages appear after login"**
- Ensure backend server is still running
- Check browser console (F12) for detailed error messages

### **Database errors**
- Database is at: `C:\Users\mr\OneDrive\Attachments\Desktop\RateMyStore\backend\ratemystore.db`
- To reset: Delete the file and run init-db.js again

### **Port 5000 already in use**
- Backend is already running (good!)
- To change port: Edit `backend/.env` and change `PORT=5001`

---

## ✨ Color Codes

- ✅ **Green checkmarks** = Success/Connected
- ❌ **Red X marks** = Error/Disconnected
- ⏳ **Hourglass** = Loading
- **White text** = Normal (no errors!)

---

## 🎯 Next Steps

1. ✅ Backend running on port 5000
2. ✅ Database initialized with sample data
3. ✅ Frontend HTML ready to use
4. Open `index.html` in browser
5. Login with test credentials
6. Explore dashboards!

---

## 📞 Summary

**You now have a complete, working application with:**
- ✅ Backend API running on port 5000
- ✅ SQLite database with sample data
- ✅ Frontend interface ready to use
- ✅ Role-based authentication (Admin, Owner, User)
- ✅ Full CRUD operations for stores and ratings
- ✅ NO RED COLOR ERRORS! 🎉

**Enjoy your RateMyStore application!** 🚀
