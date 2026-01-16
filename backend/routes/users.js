import express from 'express';
import { executeQuery, getOne, updateRecord } from '../config/database.js';
import { verifyToken } from '../middleware/auth.js';
import { validatePaginationQuery, validateStoreFilters, validateRatingCreation, validateRatingUpdate } from '../middleware/validators.js';
import logger from '../config/logger.js';

const router = express.Router();

// GET /api/user/stores - List all stores with filters, sorting, and user's own ratings
router.get('/stores', validatePaginationQuery, validateStoreFilters, async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = 'created_at:desc', name, address } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const userId = req.headers['x-user-id']; // Optional: if authenticated

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name as owner_name,
             COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    const params = [];

    // Apply filters
    if (name) {
      query += ' AND s.name LIKE ?';
      params.push(`%${name}%`);
    }
    if (address) {
      query += ' AND s.address LIKE ?';
      params.push(`%${address}%`);
    }

    // Apply sorting
    const [sortField, sortDirection] = sort.split(':');
    const validFields = ['id', 'name', 'average_rating', 'created_at'];
    const field = validFields.includes(sortField) ? sortField : 'created_at';
    const direction = sortDirection === 'asc' ? 'ASC' : 'DESC';
    
    query += ` GROUP BY s.id ORDER BY ${field} ${direction}`;
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const stores = await executeQuery(query, params);

    // If user is authenticated, add their personal rating
    if (userId) {
      for (let store of stores) {
        const userRating = await getOne(
          'SELECT rating, comment FROM ratings WHERE user_id = ? AND store_id = ?',
          [userId, store.id]
        );
        store.userRating = userRating || null;
      }
    }

    let countQuery = `SELECT COUNT(DISTINCT s.id) as count FROM stores s WHERE 1=1`;
    const countParams = [];
    if (name) {
      countQuery += ' AND s.name LIKE ?';
      countParams.push(`%${name}%`);
    }
    if (address) {
      countQuery += ' AND s.address LIKE ?';
      countParams.push(`%${address}%`);
    }
    const totalCount = await executeQuery(countQuery, countParams);

    logger.info(`Stores list retrieved: ${stores.length} stores`);

    res.json({
      stores,
      pagination: {
        total: totalCount[0]?.count || 0,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil((totalCount[0]?.count || 0) / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Stores list error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/user/stores/:storeId - Get store details with all ratings
router.get('/stores/:storeId', async (req, res) => {
  try {
    const { storeId } = req.params;

    const store = await getOne(`
      SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name as owner_name,
             COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.id = ?
      GROUP BY s.id
    `, [storeId]);

    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Get all ratings for this store
    const ratings = await executeQuery(`
      SELECT r.id, r.rating, r.comment, r.created_at, u.name as reviewer_name
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.created_at DESC
    `, [storeId]);

    logger.info(`Store details retrieved: ${storeId}`);

    res.json({
      ...store,
      ratings
    });
  } catch (error) {
    logger.error('Store details error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST /api/user/ratings - Submit a rating for a store (authenticated)
router.post('/ratings', verifyToken, validateRatingCreation, async (req, res) => {
  try {
    const { storeId, rating, comment } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const store = await getOne('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user already rated this store
    const existingRating = await getOne(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (existingRating) {
      // Update existing rating
      await updateRecord('ratings', { rating, comment: comment || null }, existingRating.id);
      logger.info(`Rating updated: user ${userId} for store ${storeId}`);
      return res.json({ message: 'Rating updated successfully', ratingId: existingRating.id });
    }

    // Insert new rating
    const { lastInsertRowid } = db.prepare(`
      INSERT INTO ratings (user_id, store_id, rating, comment)
      VALUES (?, ?, ?, ?)
    `).run(userId, storeId, rating, comment || null);

    logger.info(`New rating created: user ${userId} for store ${storeId}`);

    res.status(201).json({ 
      message: 'Rating submitted successfully',
      ratingId: lastInsertRowid
    });
  } catch (error) {
    logger.error('Rating submission error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PATCH /api/user/ratings/:storeId - Update user's rating for a store (authenticated)
router.patch('/ratings/:storeId', verifyToken, validateRatingUpdate, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    // Get user's existing rating
    const existingRating = await getOne(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (!existingRating) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    // Update rating
    await updateRecord('ratings', { rating, comment: comment || null }, existingRating.id);

    logger.info(`Rating updated: user ${userId} for store ${storeId}`);

    res.json({ message: 'Rating updated successfully' });
  } catch (error) {
    logger.error('Rating update error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE /api/user/ratings/:storeId - Delete user's rating for a store (authenticated)
router.delete('/ratings/:storeId', verifyToken, async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    // Get and delete user's rating
    const rating = await getOne(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (!rating) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    await executeQuery('DELETE FROM ratings WHERE user_id = ? AND store_id = ?', [userId, storeId]);

    logger.info(`Rating deleted: user ${userId} for store ${storeId}`);

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    logger.error('Rating deletion error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/user/profile/:userId - Get user profile
router.get('/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await getOne(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user statistics
    const ratingsCount = await executeQuery('SELECT COUNT(*) as count FROM ratings WHERE user_id = ?', [userId]);
    let stats = {
      ratings_given: ratingsCount[0]?.count || 0,
      stores_owned: 0
    };

    if (user.role === 'owner') {
      const storesCount = await executeQuery('SELECT COUNT(*) as count FROM stores WHERE owner_id = ?', [userId]);
      stats.stores_owned = storesCount[0]?.count || 0;
    }

    logger.info(`User profile retrieved: ${userId}`);

    res.json({
      ...user,
      stats
    });
  } catch (error) {
    logger.error('User profile error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/user/:userId/ratings - Get user's rating history
router.get('/:userId/ratings', async (req, res) => {
  try {
    const { userId } = req.params;

    const ratings = await executeQuery(`
      SELECT r.id, r.store_id, s.name as store_name, r.rating, r.comment, r.created_at, r.updated_at
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `, [userId]);

    logger.info(`User ratings history retrieved: ${userId}`);

    res.json(ratings);
  } catch (error) {
    logger.error('User ratings history error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PATCH /api/user/profile/:userId - Update user profile (authenticated)
router.patch('/profile/:userId', verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, address } = req.body;

    // Verify user is updating their own profile
    if (req.user.id !== parseInt(userId)) {
      logger.warn(`Unauthorized profile update attempt by user: ${req.user.id}`);
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const user = await getOne('SELECT id FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (address !== undefined) updateData.address = address;

    if (Object.keys(updateData).length > 0) {
      await updateRecord('users', updateData, userId);
    }

    logger.info(`User profile updated: ${userId}`);

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    logger.error('Profile update error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
