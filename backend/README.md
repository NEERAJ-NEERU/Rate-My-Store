# RateMyStore Backend API

A comprehensive Node.js/Express.js REST API for a store rating platform built with SQLite. The API supports three user roles (admin, owner, user) with role-based access control, JWT authentication, input validation, and comprehensive error handling.

## Features

✅ **SQLite Database** - Lightweight, file-based, no server setup required
✅ **JWT Authentication** - Stateless token-based authentication
✅ **Role-Based Access Control** - Admin, Owner, and User roles with permission checking
✅ **Input Validation** - Comprehensive field validation using express-validator
✅ **Error Handling** - Centralized error handling with meaningful error messages
✅ **Logging** - Winston logger for development and production
✅ **Rate Limiting** - Request rate limiting for security
✅ **Query Filtering & Sorting** - Dynamic filtering and sorting via query parameters
✅ **Pagination** - Paginated results for list endpoints
✅ **CORS** - Cross-origin resource sharing for frontend integration

## Installation

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

Copy and update the `.env` file:

```bash
# .env
NODE_ENV=development
PORT=5000
JWT_SECRET=change_this_to_a_long_random_string_at_least_32_characters
CLIENT_URL=http://localhost:3000
```

### 3. Initialize Database

The database is automatically initialized when you start the server. Alternatively, run:

```bash
npm run init-db
```

This will create the SQLite database with schema and sample data.

## Running the Server

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

Server runs on `http://localhost:5000` by default.

## API Endpoints

### Authentication Routes (`/api/auth`)

#### POST `/api/auth/signup`
Register a new user (normal user or store owner)

**Request:**
```json
{
  "name": "John Doe Must Be Long Enough",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "address": "123 Main Street, City, State 12345",
  "role": "user"
}
```

**Validation:**
- `name`: 20-60 characters (required)
- `email`: valid email format (required, unique)
- `password`: 8-16 characters, must contain uppercase letter and special character (required)
- `address`: max 400 characters (optional)
- `role`: "user" or "owner" (optional, defaults to "user")

#### POST `/api/auth/login`
Authenticate and get JWT token

**Request:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "name": "John Doe Must Be Long Enough",
    "email": "john@example.com",
    "role": "user",
    "address": "123 Main Street"
  }
}
```

#### POST `/api/auth/logout`
Logout endpoint (client removes token from storage)

**Headers:** `Authorization: Bearer <token>`

#### PATCH `/api/auth/update-password`
Update user password (authenticated)

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "userId": 1,
  "oldPassword": "SecurePass123!",
  "newPassword": "NewSecurePass456!"
}
```

---

### Store Routes (`/api/stores`)

#### GET `/api/stores`
List all stores with filters and pagination

**Query Parameters:**
- `page`: 1-based page number (default: 1)
- `limit`: items per page, 1-100 (default: 20)
- `sort`: format `field:asc` or `field:desc` (default: `created_at:desc`)
- `name`: partial name match
- `address`: partial address match

**Example:** `/api/stores?page=1&limit=20&sort=average_rating:desc&name=pizza`

#### GET `/api/stores/:id`
Get store details with all ratings

#### GET `/api/stores/owner/:ownerId`
Get all stores owned by a specific user

#### POST `/api/stores`
Create a new store (owner only)

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "My Amazing Store Name Here Please",
  "email": "store@example.com",
  "address": "123 Business Street, City, State"
}
```

#### PUT `/api/stores/:id`
Update store details (owner only)

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "Updated Store Name Must Be Long",
  "email": "newemail@example.com",
  "address": "New Address Line Here"
}
```

#### DELETE `/api/stores/:id`
Delete store (owner only, cascade deletes ratings)

**Headers:** `Authorization: Bearer <token>`

---

### User Routes (`/api/user`)

#### GET `/api/user/stores`
List all stores with optional user's ratings

**Query Parameters:** Same as `/api/stores`

#### GET `/api/user/stores/:storeId`
Get store details with all ratings

#### POST `/api/user/ratings`
Submit a rating for a store (or update existing)

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "storeId": 1,
  "rating": 5,
  "comment": "Excellent service and quality products!"
}
```

**Validation:**
- `storeId`: valid integer (required)
- `rating`: 1-5 (required)
- `comment`: optional string

#### PATCH `/api/user/ratings/:storeId`
Update existing rating (authenticated)

**Headers:** `Authorization: Bearer <token>`

#### DELETE `/api/user/ratings/:storeId`
Delete rating (authenticated)

**Headers:** `Authorization: Bearer <token>`

#### GET `/api/user/profile/:userId`
Get user profile with statistics

#### GET `/api/user/:userId/ratings`
Get user's rating history

#### PATCH `/api/user/profile/:userId`
Update user profile (authenticated, owner only)

**Headers:** `Authorization: Bearer <token>`

**Request:**
```json
{
  "name": "Updated Name Must Be Longer Now",
  "address": "New Address Here"
}
```

---

### Admin Routes (`/api/admin`)

All admin routes require `Authorization: Bearer <token>` header with admin role.

#### GET `/api/admin/dashboard`
Get dashboard statistics

**Response:**
```json
{
  "totalUsers": 10,
  "totalStores": 5,
  "totalRatings": 25,
  "averageRating": 4.5,
  "usersByRole": [
    {"role": "admin", "count": 1},
    {"role": "owner", "count": 2},
    {"role": "user", "count": 7}
  ]
}
```

#### GET `/api/admin/users`
List all users with filters and pagination

**Query Parameters:**
- `page`: 1-based page number (default: 1)
- `limit`: items per page (default: 20)
- `sort`: field:asc or field:desc (default: `created_at:desc`)
- `name`: partial name match
- `email`: exact email match
- `role`: filter by role (admin, user, owner)

#### GET `/api/admin/users/:id`
Get user details with statistics

#### DELETE `/api/admin/users/:id`
Delete user (cascade deletes stores and ratings)

#### GET `/api/admin/stores`
List all stores with ratings

**Query Parameters:** Same as `/api/stores`

---

### Owner Routes (`/api/owner`)

All owner routes require `Authorization: Bearer <token>` header with owner role.

#### GET `/api/owner/dashboard`
Get owner dashboard with all store statistics

**Response:**
```json
{
  "owner": {
    "id": 2,
    "name": "John Owner",
    "email": "john@example.com"
  },
  "stats": {
    "stores_count": 2,
    "total_ratings_received": 15,
    "average_rating": 4.6
  },
  "stores": [...],
  "recentRatings": [...]
}
```

#### GET `/api/owner/stores/:storeId/ratings`
Get all ratings for a specific store with pagination

**Query Parameters:**
- `page`: page number
- `limit`: items per page

#### GET `/api/owner/stores/:storeId/raters`
Get list of users who have rated the store

#### GET `/api/owner/stores/:storeId/stats`
Get detailed statistics (distribution, min/max, etc.)

---

## Authentication

### JWT Token Usage

Include the JWT token in the `Authorization` header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Token includes:
- User ID
- Email
- Role
- Name
- Expiration: 24 hours

### Token Refresh

Tokens expire after 24 hours. Request a new token by logging in again.

---

## Error Responses

All errors follow this format:

```json
{
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Common HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Validation error or missing fields
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Testing

### Using cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User Name Minimum Length",
    "email": "test@example.com",
    "password": "TestPass123!",
    "role": "user"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'

# Get stores
curl http://localhost:5000/api/stores

# Submit rating (requires token)
curl -X POST http://localhost:5000/api/user/ratings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "storeId": 1,
    "rating": 5,
    "comment": "Great store!"
  }'
```

### Sample Test Accounts

After running `npm run init-db`, these test accounts are available:

| Email | Password | Role |
|-------|----------|------|
| admin@ratemystore.com | TestPass123! | admin |
| john@example.com | TestPass123! | owner |
| jane@example.com | TestPass123! | owner |
| mike@example.com | TestPass123! | user |
| sarah@example.com | TestPass123! | user |

---

## Database Schema

### Users Table
```sql
- id: INTEGER PRIMARY KEY
- name: TEXT (20-60 chars)
- email: TEXT (unique, indexed)
- password: TEXT (bcrypt hashed)
- address: TEXT (max 400 chars)
- role: TEXT (admin, user, owner)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

### Stores Table
```sql
- id: INTEGER PRIMARY KEY
- name: TEXT (20-60 chars)
- email: TEXT (unique, indexed)
- address: TEXT (max 400 chars)
- owner_id: INTEGER (FK -> users.id)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

### Ratings Table
```sql
- id: INTEGER PRIMARY KEY
- user_id: INTEGER (FK -> users.id)
- store_id: INTEGER (FK -> stores.id)
- rating: INTEGER (1-5)
- comment: TEXT
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
- UNIQUE(user_id, store_id) - one rating per user per store
```

---

## Logging

Logs are stored in the `logs/` directory:

- `error.log` - Errors only
- `combined.log` - All logs
- Console output in development mode

---

## Best Practices

1. **Always validate input** - The API validates all inputs and returns 400 for invalid data
2. **Use pagination** - Use `limit` query parameter to reduce response size for large datasets
3. **Cache tokens** - Store JWT tokens in localStorage/sessionStorage on the client
4. **Handle errors** - Implement proper error handling in your frontend
5. **Rate limiting** - Login endpoints are rate limited to prevent brute force attacks
6. **CORS** - Make sure `CLIENT_URL` environment variable matches your frontend URL

---

## Deployment

### Production Checklist

1. Set `NODE_ENV=production` in `.env`
2. Change `JWT_SECRET` to a strong, random value (at least 32 characters)
3. Set `CLIENT_URL` to your frontend domain
4. Enable HTTPS in production
5. Use environment variables for sensitive data
6. Review rate limiting settings
7. Consider using a reverse proxy (nginx) for additional security

### Database Backup

SQLite database file: `ratemystore.db`

Backup regularly:
```bash
cp backend/ratemystore.db backend/ratemystore.db.backup
```

---

## Troubleshooting

### Database Issues

If you encounter database errors, reinitialize:

```bash
rm backend/ratemystore.db
npm run init-db
```

### Port Already in Use

```bash
# Change PORT in .env or use:
PORT=5001 npm run dev
```

### Authentication Errors

- Token expired? Login again
- Token invalid? Check JWT_SECRET matches across sessions
- Permission denied? Verify user role for the endpoint

---

## API Status

Check API health:

```bash
curl http://localhost:5000/api/health
```

---

## Contributing

When adding new features:
1. Follow existing code structure
2. Add input validation
3. Add error handling
4. Add logging
5. Update API documentation

---

## License

ISC
