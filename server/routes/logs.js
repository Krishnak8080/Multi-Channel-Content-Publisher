const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/logs/:postId
 * Retrieve publication logs for a specific post.
 * Accessible to any authenticated user.
 */
router.get('/:postId', authenticateToken, async (req, res) => {
  const { postId } = req.params;

  try {
    const logsRes = await db.queryWithUser(
      `SELECT * FROM publish_logs 
       WHERE post_id = $1 
       ORDER BY attempted_at DESC`,
      [postId],
      req.user.id,
      req.user.role
    );

    res.json(logsRes.rows);
  } catch (error) {
    console.error('Error fetching publish logs:', error);
    res.status(500).json({ error: 'Server error retrieving logs' });
  }
});

module.exports = router;
