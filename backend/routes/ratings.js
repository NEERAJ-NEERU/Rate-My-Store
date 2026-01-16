import express from 'express';
import { executeQuery } from '../config/database.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Get all ratings
router.get('/', async (req, res) => {
  try {
    const ratings = await executeQuery(`
      SELECT r.*, u.username, s.name as store_name 
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      ORDER BY r.created_at DESC
    `);
    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get ratings for a store
router.get('/store/:storeId', async (req, res) => {
  const { storeId } = req.params;

  try {
    const ratings = await executeQuery(`
      SELECT r.*, u.username 
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ORDER BY r.created_at DESC
    `, [storeId]);
    res.json(ratings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get rating by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const ratings = await executeQuery(`
      SELECT r.*, u.username, s.name as store_name 
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      WHERE r.id = ?
    `, [id]);

    if (ratings.length === 0) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    res.json(ratings[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create rating
router.post('/', verifyToken, async (req, res) => {
  const { storeId, rating, comment } = req.body;
  const userId = req.user.id;

  if (!storeId || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Valid store ID and rating (1-5) are required' });
  }

  try {
    await executeQuery(
      'INSERT INTO ratings (user_id, store_id, rating, comment, created_at) VALUES (?, ?, ?, ?, NOW())',
      [userId, storeId, rating, comment || null]
    );

    res.status(201).json({ message: 'Rating created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update rating
router.put('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Valid rating (1-5) is required' });
  }

  try {
    await executeQuery(
      'UPDATE ratings SET rating = ?, comment = ?, updated_at = NOW() WHERE id = ?',
      [rating, comment || null, id]
    );

    res.json({ message: 'Rating updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Delete rating
router.delete('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;

  try {
    await executeQuery('DELETE FROM ratings WHERE id = ?', [id]);
    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;
