import express from 'express';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getOne, insertRecord, updateRecord } from '../config/database.js';
import { verifyToken } from '../middleware/auth.js';
import { validateSignup, validateLogin, validateUpdatePassword } from '../middleware/validators.js';
import logger from '../config/logger.js';

const router = express.Router();

// POST /api/auth/signup - Register a new user (normal users or store owners)
router.post('/signup', validateSignup, async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    const userRole = role || 'user';

    // Check if user already exists
    const existingUser = await getOne('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUser) {
      logger.warn(`Signup attempt with existing email: ${email}`);
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Insert user
    const userId = await insertRecord('users', {
      name,
      email,
      password: hashedPassword,
      address: address || null,
      role: userRole
    });

    logger.info(`New user registered: ${email} with role: ${userRole}`);

    res.status(201).json({ 
      message: 'User registered successfully',
      userId
    });
  } catch (error) {
    logger.error('Signup error', { error: error.message });
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
});

// POST /api/auth/login - Authenticate user and return JWT
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await getOne('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      logger.warn(`Login attempt with non-existent email: ${email}`);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Verify password
    const passwordMatch = await bcryptjs.compare(password, user.password);
    if (!passwordMatch) {
      logger.warn(`Failed login attempt for user: ${email}`);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        name: user.name
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    logger.info(`User logged in: ${email}`);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address
      }
    });
  } catch (error) {
    logger.error('Login error', { error: error.message });
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

// POST /api/auth/logout - Client-side token removal (informational endpoint)
router.post('/logout', verifyToken, (req, res) => {
  try {
    logger.info(`User logged out: ${req.user.email}`);
    res.json({ message: 'Logout successful. Please remove token from client storage.' });
  } catch (error) {
    logger.error('Logout error', { error: error.message });
    res.status(500).json({ message: 'Server error during logout', error: error.message });
  }
});

// PATCH /api/auth/update-password - Update user password (authenticated)
router.patch('/update-password', verifyToken, validateUpdatePassword, async (req, res) => {
  try {
    const { userId, oldPassword, newPassword } = req.body;

    // Verify user is updating their own password
    if (req.user.id !== userId) {
      logger.warn(`Unauthorized password update attempt by user: ${req.user.id}`);
      return res.status(403).json({ message: 'Unauthorized: Cannot update another user\'s password' });
    }

    // Get user from database
    const user = await getOne('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify old password
    const passwordMatch = await bcryptjs.compare(oldPassword, user.password);
    if (!passwordMatch) {
      logger.warn(`Failed password update attempt with incorrect old password for user: ${userId}`);
      return res.status(401).json({ message: 'Old password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    // Update password in database
    await updateRecord('users', { password: hashedPassword }, userId);

    logger.info(`Password updated for user: ${user.email}`);

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    logger.error('Update password error', { error: error.message });
    res.status(500).json({ message: 'Server error during password update', error: error.message });
  }
});

export default router;
