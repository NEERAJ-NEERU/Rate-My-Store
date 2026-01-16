import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import bcryptjs from 'bcryptjs';
import { initializeDatabase, insertRecord } from './config/database.js';
import logger from './config/logger.js';
import authRoutes from './routes/auth.js';
import storeRoutes from './routes/stores.js';
import userRoutes from './routes/users.js';
import adminRoutes from './routes/admin.js';
import ownerRoutes from './routes/owner.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize database
async function startServer() {
  try {
    await initializeDatabase();
    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize database', { error: error.message });
    process.exit(1);
  }

  // Middleware - Security
  app.use(helmet());
  app.use(cors({
    origin: '*',
    credentials: false
  }));

  // Middleware - Body parsing
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Middleware - Rate limiting
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // limit each IP to 20 requests per windowMs (increased for dev)
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ message: 'Too many login attempts, please try again later' });
    }
  });

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // limit each IP to 100 requests per minute
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ message: 'Too many requests, please try again later' });
    }
  });

  // Middleware - Request logging
  app.use((req, res, next) => {
    logger.debug(`${req.method} ${req.path}`, { ip: req.ip });
    next();
  });

  // Apply rate limiting
  app.use('/api/auth/login', loginLimiter);
  app.use('/api/auth/signup', loginLimiter);
  app.use('/api/', apiLimiter);

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/stores', storeRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/owner', ownerRoutes);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'API is running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  // Initialize test data endpoint
  app.post('/api/init', async (req, res) => {
    try {
      const testUsers = [
        { name: 'Admin User Account Admin', email: 'admin@ratemystore.com', password: 'test123', role: 'admin', address: 'Admin Office, Tech Street' },
        { name: 'John Michael Store Owner', email: 'john@example.com', password: 'test123', role: 'owner', address: '123 Main Street, New York, NY' },
        { name: 'Jane Anderson Store Owner', email: 'jane@example.com', password: 'test123', role: 'owner', address: '456 Oak Avenue, Los Angeles, CA' },
        { name: 'Mike Johnson Regular User', email: 'mike@example.com', password: 'test123', role: 'user', address: '789 Pine Road, Chicago, IL' },
        { name: 'Sarah Williams Regular User', email: 'sarah@example.com', password: 'test123', role: 'user', address: '321 Elm Street, Boston, MA' },
        { name: 'Robert Brown Regular User', email: 'robert@example.com', password: 'test123', role: 'user', address: '654 Maple Drive, Seattle, WA' }
      ];

      let createdCount = 0;
      for (const user of testUsers) {
        try {
          // Hash password
          const hashedPassword = await bcryptjs.hash(user.password, 10);
          
          // Insert user
          await insertRecord('users', {
            name: user.name,
            email: user.email,
            password: hashedPassword,
            role: user.role,
            address: user.address
          });
          createdCount++;
        } catch (err) {
          // User might already exist
          console.log(`Skipping ${user.email}: ${err.message}`);
        }
      }

      res.json({ 
        message: `Created ${createdCount} test users`,
        users: testUsers.length,
        password: 'test123'
      });
    } catch (error) {
      logger.error('Init error', { error: error.message });
      res.status(500).json({ message: 'Error initializing test data', error: error.message });
    }
  });

  // 404 handler
  app.use((req, res) => {
    logger.warn(`404 Not Found: ${req.method} ${req.path}`);
    res.status(404).json({ 
      message: 'Route not found',
      path: req.path,
      method: req.method
    });
  });

  // Global error handling middleware
  app.use((err, req, res, next) => {
    // Handle JSON parsing errors
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      logger.warn('JSON parsing error', { error: err.message });
      return res.status(400).json({ message: 'Invalid JSON', error: err.message });
    }

    // Log error
    logger.error('Unhandled error', { 
      error: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method
    });

    // Default error response
    res.status(err.status || 500).json({
      message: err.message || 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred'
    });
  });

  // Start server
  const server = app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`, { 
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version
    });
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    logger.info('SIGINT signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });

  process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });

  // Catch unhandled exceptions
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
    process.exit(1);
  });

  // Catch unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection', { reason, promise });
    process.exit(1);
  });
}

startServer();

export default app;
