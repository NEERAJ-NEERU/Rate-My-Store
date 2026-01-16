import express from 'express';
import { executeQuery, getOne } from '../config/database.js';
import { verifyToken, verifyRole } from '../middleware/auth.js';
import logger from '../config/logger.js';

const router = express.Router();

// GET /api/owner/dashboard - Get owner dashboard with stats and ratings
router.get('/dashboard', verifyToken, verifyRole(['owner']), async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Get all stores owned by this user with ratings
    const stores = await executeQuery(`
      SELECT s.id, s.name, s.email, s.address,
             COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = ?
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `, [ownerId]);

    // Get all recent ratings for owner's stores
    const recentRatings = await executeQuery(`
      SELECT r.id, r.store_id, s.name as store_name, r.rating, r.comment, r.created_at, u.name as reviewer_name
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      JOIN users u ON r.user_id = u.id
      WHERE s.owner_id = ?
      ORDER BY r.created_at DESC
      LIMIT 50
    `, [ownerId]);

    // Calculate dashboard stats
    const statsResult = await executeQuery(`
      SELECT 
        COUNT(DISTINCT s.id) as stores_count,
        COUNT(r.id) as total_ratings_received,
        COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = ?
    `, [ownerId]);

    const stats = statsResult[0] || {
      stores_count: 0,
      total_ratings_received: 0,
      average_rating: 0
    };

    logger.info(`Owner dashboard accessed: ${ownerId}`);

    res.json({
      owner: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email
      },
      stats,
      stores,
      recentRatings
    });
  } catch (error) {
    logger.error('Owner dashboard error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/owner/stores/:storeId/ratings - Get all ratings for a specific store
router.get('/stores/:storeId/ratings', verifyToken, verifyRole(['owner']), async (req, res) => {
  try {
    const { storeId } = req.params;
    const ownerId = req.user.id;

    // Verify ownership
    const store = getOne('SELECT owner_id FROM stores WHERE id = ?', [storeId]);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    if (store.owner_id !== ownerId) {
      logger.warn(`Unauthorized access to store ratings by user: ${ownerId}`);
      return res.status(403).json({ message: 'Unauthorized: You can only view ratings for your own stores' });
    }

    // Get all ratings with pagination
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const ratings = await executeQuery(`
      SELECT r.id, r.rating, r.comment, r.created_at, r.updated_at, u.id as user_id, u.name as reviewer_name, u.email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.created_at DESC
      LIMIT ? OFFSET ?
    `, [storeId, parseInt(limit), offset]);

    const countResult = await executeQuery('SELECT COUNT(*) as count FROM ratings WHERE store_id = ?', [storeId]);
    const totalCount = countResult[0]?.count || 0;

    logger.info(`Store ratings retrieved: ${storeId} by owner ${ownerId}`);

    res.json({
      ratings,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Store ratings error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/owner/stores/:storeId/raters - Get list of users who have rated a store
router.get('/stores/:storeId/raters', verifyToken, verifyRole(['owner']), async (req, res) => {
  try {
    const { storeId } = req.params;
    const ownerId = req.user.id;

    // Verify ownership
    const store = await getOne('SELECT owner_id FROM stores WHERE id = ?', [storeId]);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    if (store.owner_id !== ownerId) {
      logger.warn(`Unauthorized access to raters list by user: ${ownerId}`);
      return res.status(403).json({ message: 'Unauthorized: You can only view raters for your own stores' });
    }

    // Get all users who rated this store
    const raters = await executeQuery(`
      SELECT DISTINCT u.id, u.name, u.email, COUNT(r.id) as times_rated, 
             COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      GROUP BY u.id
      ORDER BY u.name ASC
    `, [storeId]);

    logger.info(`Store raters list retrieved: ${storeId} by owner ${ownerId}`);

    res.json(raters);
  } catch (error) {
    logger.error('Store raters error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/owner/stores/:storeId/stats - Get detailed statistics for a store
router.get('/stores/:storeId/stats', verifyToken, verifyRole(['owner']), async (req, res) => {
  try {
    const { storeId } = req.params;
    const ownerId = req.user.id;

    // Verify ownership
    const store = await getOne('SELECT owner_id FROM stores WHERE id = ?', [storeId]);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    if (store.owner_id !== ownerId) {
      logger.warn(`Unauthorized access to store stats by user: ${ownerId}`);
      return res.status(403).json({ message: 'Unauthorized: You can only view stats for your own stores' });
    }

    // Get rating distribution
    const ratingDistribution = await executeQuery(`
      SELECT rating, COUNT(*) as count
      FROM ratings
      WHERE store_id = ?
      GROUP BY rating
      ORDER BY rating ASC
    `, [storeId]);

    // Get store statistics
    const statsResult = await executeQuery(`
      SELECT 
        COUNT(r.id) as total_ratings,
        COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
        MIN(r.rating) as minimum_rating,
        MAX(r.rating) as maximum_rating,
        COUNT(DISTINCT r.user_id) as unique_raters
      FROM ratings r
      WHERE r.store_id = ?
    `, [storeId]);

    const stats = statsResult[0] || {
      total_ratings: 0,
      average_rating: 0,
      minimum_rating: 0,
      maximum_rating: 0,
      unique_raters: 0
    };

    logger.info(`Store stats retrieved: ${storeId} by owner ${ownerId}`);

    res.json({
      stats,
      ratingDistribution: ratingDistribution.reduce((acc, curr) => {
        acc[`rating_${curr.rating}`] = curr.count;
        return acc;
      }, {})
    });
  } catch (error) {
    logger.error('Store stats error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
