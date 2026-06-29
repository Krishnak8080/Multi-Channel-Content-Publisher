const express = require('express');
const router = express.Router();
const db = require('../config/db');

/**
 * GET /api/feed
 * Public feed endpoint. Returns all published posts targetted to the Web.
 * Does not require JWT authentication.
 */
router.get('/', async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;

  try {
    // Query published web posts using 'anon' role context
    const feedRes = await db.queryWithUser(
      `SELECT id, title, content, media_url, published_at 
       FROM posts 
       WHERE status = 'published' AND 'web' = ANY(channels) 
       ORDER BY published_at DESC 
       LIMIT $1`,
      [limit],
      null,
      'anon'
    );

    res.json(feedRes.rows);
  } catch (error) {
    console.error('Error fetching public feed:', error);
    res.status(500).json({ error: 'Server error retrieving feed' });
  }
});

module.exports = router;
