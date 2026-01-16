# Backend Structure

```
backend/
├── config/
│   └── database.js           # Database connection setup
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── routes/
│   ├── auth.js              # Authentication routes (signup, login)
│   ├── stores.js            # Store management routes
│   ├── ratings.js           # Rating routes
│   ├── users.js             # User profile routes
│   └── admin.js             # Admin dashboard routes
├── database/
│   ├── schema.sql           # Database schema and tables
│   └── sample-data.sql      # Sample data for testing
├── server.js                # Main server file
├── package.json             # Dependencies
├── .env                     # Environment variables
└── README.md                # API documentation
```

## Key Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: User, Owner, and Admin roles
- **MySQL Database**: Relational database with proper relationships
- **Error Handling**: Comprehensive error handling middleware
- **CORS Enabled**: Cross-Origin Resource Sharing for frontend
- **Password Hashing**: bcryptjs for secure password storage
- **Database Views**: Pre-built views for common queries

## Running the Backend

1. Install dependencies: `npm install`
2. Configure `.env` file with database credentials
3. Import schema and sample data into MySQL
4. Start server: `npm run dev` (development) or `npm start` (production)

Server runs on port 5000 by default.
