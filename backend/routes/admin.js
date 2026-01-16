import express from 'express';
import { executeQuery, getOne } from '../config/database.js';
import { verifyToken, verifyRole } from '../middleware/auth.js';
import { validatePaginationQuery, validateUserFilters, validateStoreFilters } from '../middleware/validators.js';
import logger from '../config/logger.js';

const router = express.Router();

// GET /api/admin/dashboard - Get admin dashboard statistics
router.get('/dashboard', verifyToken, verifyRole(['admin']), async (req, res) => {
  try {
    const totalUsers = executeQuery('SELECT COUNT(*) as count FROM users');
    const totalStores = executeQuery('SELECT COUNT(*) as count FROM stores');
    const totalRatings = executeQuery('SELECT COUNT(*) as count FROM ratings');
    const avgRating = executeQuery('SELECT COALESCE(AVG(rating), 0) as average FROM ratings');

    const usersByRole = executeQuery(`
      SELECT role, COUNT(*) as count FROM users GROUP BY role
    `);

    logger.info('Admin dashboard accessed');

    res.json({
      totalUsers: totalUsers[0]?.count || 0,
      totalStores: totalStores[0]?.count || 0,
      totalRatings: totalRatings[0]?.count || 0,
      averageRating: avgRating[0]?.average || 0,
      usersByRole
    });
  } catch (error) {
    logger.error('Dashboard error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/admin/users - List all users with filters and sorting
router.get('/users', verifyToken, verifyRole(['admin']), validatePaginationQuery, validateUserFilters, async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = 'created_at:desc', name, email, role } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = 'SELECT id, name, email, address, role, created_at FROM users WHERE 1=1';
    const params = [];

    // Apply filters
    if (name) {
      query += ' AND name LIKE ?';
      params.push(`%${name}%`);
    }
    if (email) {
      query += ' AND email = ?';
      params.push(email);
    }
    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    // Apply sorting
    const [sortField, sortDirection] = sort.split(':');
    const validFields = ['id', 'name', 'email', 'role', 'created_at'];
    const field = validFields.includes(sortField) ? sortField : 'created_at';
    const direction = sortDirection === 'asc' ? 'ASC' : 'DESC';
    
    query += ` ORDER BY ${field} ${direction}`;
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const users = executeQuery(query, params);
    const totalCount = executeQuery('SELECT COUNT(*) as count FROM users WHERE 1=1' + (name ? ' AND name LIKE ?' : '') + (email ? ' AND email = ?' : '') + (role ? ' AND role = ?' : ''), params.slice(0, -2));

    logger.info(`Admin retrieved users list: ${users.length} users`);

    res.json({
      users,
      pagination: {
        total: totalCount[0]?.count || 0,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil((totalCount[0]?.count || 0) / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Users list error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/admin/users/:id - View specific user details
router.get('/users/:id', verifyToken, verifyRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await getOne('SELECT id, name, email, address, role, created_at FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user's statistics
    let stats = {
      stores_owned: 0,
      ratings_given: 0
    };

    if (user.role === 'owner') {
      const storesOwned = await executeQuery('SELECT COUNT(*) as count FROM stores WHERE owner_id = ?', [id]);
      stats.stores_owned = storesOwned[0]?.count || 0;
    }

    const ratingsGiven = await executeQuery('SELECT COUNT(*) as count FROM ratings WHERE user_id = ?', [id]);
    stats.ratings_given = ratingsGiven[0]?.count || 0;

    logger.info(`Admin viewed user details: ${id}`);

    res.json({
      ...user,
      stats
    });
  } catch (error) {
    logger.error('User details error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE /api/admin/users/:id - Delete a user
router.delete('/users/:id', verifyToken, verifyRole(['admin']), async (req, res) => {
  try {
    const { id } = req.params;

    const user = await getOne('SELECT * FROM users WHERE id = ?', [id]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete user (cascade delete will handle stores and ratings)
    await executeQuery('DELETE FROM users WHERE id = ?', [id]);

    logger.info(`Admin deleted user: ${id} (${user.email})`);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    logger.error('User deletion error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/admin/stores - List all stores with filters and sorting
router.get('/stores', verifyToken, verifyRole(['admin']), validatePaginationQuery, validateStoreFilters, async (req, res) => {
  try {
    const { page = 1, limit = 20, sort = 'created_at:desc', name, address } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name as owner_name, 
             COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
             COUNT(r.id) as total_ratings,
             s.created_at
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

    // Apply sorting and grouping
    const [sortField, sortDirection] = sort.split(':');
    const validFields = ['id', 'name', 'average_rating', 'created_at'];
    const field = validFields.includes(sortField) ? sortField : 'created_at';
    const direction = sortDirection === 'asc' ? 'ASC' : 'DESC';
    
    query += ` GROUP BY s.id ORDER BY ${field} ${direction}`;
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const stores = executeQuery(query, params);
    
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
    const totalCount = executeQuery(countQuery, countParams);

    logger.info(`Admin retrieved stores list: ${stores.length} stores`);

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

export default router;
