import express from 'express';
import { executeQuery, getOne, insertRecord, updateRecord, deleteRecord } from '../config/database.js';
import { verifyToken, verifyRole } from '../middleware/auth.js';
import { validateStoreCreation, validateStoreUpdate, validatePaginationQuery, validateStoreFilters } from '../middleware/validators.js';
import logger from '../config/logger.js';

const router = express.Router();

// GET /api/stores - List all stores with pagination
router.get('/', validatePaginationQuery, validateStoreFilters, async (req, res) => {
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

    // Apply sorting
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

// GET /api/stores/:id - Get store details by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const store = await getOne(`
      SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name as owner_name,
             COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.id = ?
      GROUP BY s.id
    `, [id]);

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
    `, [id]);

    logger.info(`Store details retrieved: ${id}`);

    res.json({
      ...store,
      ratings
    });
  } catch (error) {
    logger.error('Store details error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// GET /api/stores/owner/:ownerId - Get stores owned by a specific user
router.get('/owner/:ownerId', async (req, res) => {
  try {
    const { ownerId } = req.params;

    const stores = await executeQuery(`
      SELECT s.id, s.name, s.email, s.address, s.owner_id, u.name as owner_name,
             COALESCE(ROUND(AVG(r.rating), 2), 0) as average_rating,
             COUNT(r.id) as total_ratings,
             s.created_at
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE s.owner_id = ?
      GROUP BY s.id
      ORDER BY s.created_at DESC
    `, [ownerId]);

    logger.info(`Owner stores retrieved: ${stores.length} stores for owner ${ownerId}`);

    res.json(stores);
  } catch (error) {
    logger.error('Owner stores error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// POST /api/stores - Create a new store (owner only)
router.post('/', verifyToken, verifyRole(['owner']), validateStoreCreation, async (req, res) => {
  try {
    const { name, email, address } = req.body;
    const ownerId = req.user.id;

    // Check if email already exists
    const existingStore = await getOne('SELECT id FROM stores WHERE email = ?', [email]);
    if (existingStore) {
      return res.status(400).json({ message: 'Store with this email already exists' });
    }

    // Insert store
    const storeId = await insertRecord('stores', {
      name,
      email,
      address: address || null,
      owner_id: ownerId
    });

    logger.info(`New store created: ${storeId} by owner ${ownerId}`);

    res.status(201).json({
      message: 'Store created successfully',
      storeId
    });
  } catch (error) {
    logger.error('Store creation error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /api/stores/:id - Update store (owner only)
router.put('/:id', verifyToken, verifyRole(['owner']), validateStoreUpdate, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address } = req.body;
    const ownerId = req.user.id;

    // Get store
    const store = getOne('SELECT owner_id FROM stores WHERE id = ?', [id]);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Verify ownership
    if (store.owner_id !== ownerId) {
      logger.warn(`Unauthorized store update attempt by user: ${ownerId}`);
      return res.status(403).json({ message: 'Unauthorized: You can only update your own stores' });
    }

    // Check if new email is unique (if email is being updated)
    if (email) {
      const emailExists = await getOne('SELECT id FROM stores WHERE email = ? AND id != ?', [email, id]);
      if (emailExists) {
        return res.status(400).json({ message: 'Store with this email already exists' });
      }
    }

    // Prepare update data
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (address !== undefined) updateData.address = address;

    if (Object.keys(updateData).length > 0) {
      await updateRecord('stores', updateData, id);
    }

    logger.info(`Store updated: ${id}`);

    res.json({ message: 'Store updated successfully' });
  } catch (error) {
    logger.error('Store update error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// DELETE /api/stores/:id - Delete store (owner only)
router.delete('/:id', verifyToken, verifyRole(['owner']), async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Get store
    const store = await getOne('SELECT owner_id FROM stores WHERE id = ?', [id]);
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Verify ownership
    if (store.owner_id !== ownerId) {
      logger.warn(`Unauthorized store deletion attempt by user: ${ownerId}`);
      return res.status(403).json({ message: 'Unauthorized: You can only delete your own stores' });
    }

    // Delete store (cascade will delete ratings)
    await deleteRecord('stores', id);

    logger.info(`Store deleted: ${id}`);

    res.json({ message: 'Store deleted successfully' });
  } catch (error) {
    logger.error('Store deletion error', { error: error.message });
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
