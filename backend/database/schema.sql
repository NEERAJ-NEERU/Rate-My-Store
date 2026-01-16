-- SQLite Database Schema for RateMyStore
-- Use foreign_keys pragma in your application to enable cascading deletes

-- Users Table (Stores all user data: admins, normal users, store owners)
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK(length(name) >= 20 AND length(name) <= 60),
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    address TEXT CHECK(length(address) <= 400),
    role TEXT NOT NULL CHECK(role IN ('admin', 'user', 'owner')) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for frequently queried fields
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Stores Table (Registered stores on platform, owned by users with 'owner' role)
CREATE TABLE IF NOT EXISTS stores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK(length(name) >= 20 AND length(name) <= 60),
    email TEXT UNIQUE NOT NULL,
    address TEXT CHECK(length(address) <= 400),
    owner_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for frequently queried fields
CREATE INDEX IF NOT EXISTS idx_stores_owner_id ON stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_stores_name ON stores(name);
CREATE INDEX IF NOT EXISTS idx_stores_email ON stores(email);
CREATE INDEX IF NOT EXISTS idx_stores_created_at ON stores(created_at);

-- Ratings Table (User-submitted ratings for stores)
CREATE TABLE IF NOT EXISTS ratings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    store_id INTEGER NOT NULL,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    UNIQUE(user_id, store_id)
);

-- Create indexes for frequently queried fields
CREATE INDEX IF NOT EXISTS idx_ratings_user_id ON ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_ratings_store_id ON ratings(store_id);
CREATE INDEX IF NOT EXISTS idx_ratings_created_at ON ratings(created_at);

-- Views for Common Queries (computed dynamically)

-- Store with average rating and total ratings count
CREATE VIEW IF NOT EXISTS store_ratings_view AS
SELECT 
    s.*,
    COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
    COUNT(r.id) as total_ratings
FROM stores s
LEFT JOIN ratings r ON s.id = r.store_id
GROUP BY s.id;

-- User statistics (stores owned and ratings given)
CREATE VIEW IF NOT EXISTS user_stats_view AS
SELECT 
    u.id,
    u.name,
    u.email,
    u.role,
    COUNT(DISTINCT CASE WHEN u.id = s.owner_id THEN s.id END) as stores_owned,
    COUNT(DISTINCT CASE WHEN u.id = r.user_id THEN r.id END) as ratings_given
FROM users u
LEFT JOIN stores s ON u.id = s.owner_id
LEFT JOIN ratings r ON u.id = r.user_id
GROUP BY u.id;
