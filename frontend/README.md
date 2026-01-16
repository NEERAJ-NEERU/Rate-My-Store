⭐ RateMyStore – Store Rating System

A Full-Stack Web Application that allows users to rate stores (1–5) with role-based access control.
Built as part of a Full Stack Intern Coding Challenge using React, Node.js, Express, and SQLite.

📌 Project Overview
*RateMyStore is a role-based platform where:
*dmins manage users and stores
*Users browse stores and submit ratings
*Store Owners view ratings and customer feedback

The application uses a single login system and redirects users to dashboards based on their roles.

🛠 Tech Stack
Frontend
*React (Vite)
*React Router DOM
*CSS (component-level styling)

Backend
*Node.js
*Express.js
*JWT Authentication
*bcrypt (password hashing)

Database
*SQLite

👥 User Roles & Features
🔑 Admin
*Login
*View dashboard statistics:
    *Total users
    *Total stores
    *Total ratings
*View users list
*View stores list
*Logout

👤 Normal User
*Signup & Login
*View all stores
*Search stores
*Submit & update ratings (1–5)
*Logout

🏪 Store Owner
*Login
*View average store rating
*View users who rated the store
*Logout

📂 Folder Structure
frontend/
│
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── StatsCard.jsx
│   │   ├── UserTable.jsx
│   │   ├── StoreTable.jsx
│   │   ├── SearchInput.jsx
│   │   ├── RatingStars.jsx
│   │   └── Loader.jsx
│   │
│   ├── pages/
│   │   ├── Login/
│   │   │   └── Login.jsx
│   │   ├── Signup/
│   │   │   └── Signup.jsx
│   │   ├── AdminDashboard/
│   │   │   └── AdminDashboard.jsx
│   │   ├── UserDashboard/
│   │   │   └── UserDashboard.jsx
│   │   ├── OwnerDashboard/
│   │   │   └── OwnerDashboard.jsx
│   │   ├── UpdatePassword/
│   │   │   └── UpdatePassword.jsx
│   │   ├── Unauthorized/
│   │   │   └── Unauthorized.jsx
│   │   └── NotFound.jsx
│   │
│   ├── styles/
│   │   ├── header.css
│   │   ├── footer.css
│   │   ├── login.css
│   │   ├── signup.css
│   │   ├── adminDashboard.css
│   │   ├── userDashboard.css
│   │   ├── ownerDashboard.css
│   │   ├── table.css
│   │   ├── statsCard.css
│   │   └── loader.css
│   │
│   ├── App.jsx
│   └── main.jsx
│
└── package.json

🔐 Authentication Flow
*Single login page for all users
*Role stored in localStorage
*Role-based route protection using ProtectedRoute
*Unauthorized users redirected automatically

📋 Form Validations
*Name: 20–60 characters
*Address: Max 400 characters
*Password:
    *8–16 characters
    *At least one uppercase letter
    *At least one special character
*Email: Valid email format
