const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { executePublish } = require('../services/publishEngine');

/**
 * GET /api/posts
 * Retrieves all posts, paginated. Available for all authenticated roles.
 */
router.get('/', authenticateToken, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  try {
    // Fetch posts using transaction query setting RLS variable
    const postsRes = await db.queryWithUser(
      `SELECT p.*, u.email as author_email 
       FROM posts p 
       LEFT JOIN users u ON p.created_by = u.id 
       ORDER BY p.created_at DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset],
      req.user.id,
      req.user.role
    );

    // Fetch total count for pagination
    const countRes = await db.queryWithUser(
      'SELECT COUNT(*) FROM posts',
      [],
      req.user.id,
      req.user.role
    );

    const total = parseInt(countRes.rows[0].count);

    res.json({
      posts: postsRes.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ error: 'Server error retrieving posts' });
  }
});

/**
 * POST /api/posts
 * Creates a post draft. Requires editor or super_admin.
 */
router.post('/', authenticateToken, authorizeRoles(['super_admin', 'editor']), async (req, res) => {
  const { title, content, media_url, channels } = req.body;

  if (!content) {
    return res.status(400).json({ error: 'Post content is required' });
  }

  if (!channels || !Array.isArray(channels) || channels.length === 0) {
    return res.status(400).json({ error: 'At least one channel must be selected' });
  }

  try {
    const postRes = await db.queryWithUser(
      `INSERT INTO posts (title, content, media_url, channels, status, created_by)
       VALUES ($1, $2, $3, $4, 'draft', $5)
       RETURNING *`,
      [title || '', content, media_url || null, channels, req.user.id],
      req.user.id,
      req.user.role
    );

    res.status(201).json(postRes.rows[0]);
  } catch (error) {
    console.error('Error creating draft:', error);
    res.status(500).json({ error: 'Server error creating draft post' });
  }
});

/**
 * POST /api/publish/:id
 * Publishes a post immediately. Requires super_admin.
 */
router.post('/publish/:id', authenticateToken, authorizeRoles(['super_admin']), async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Fetch the post from database
    const postRes = await db.queryWithUser(
      'SELECT * FROM posts WHERE id = $1',
      [id],
      req.user.id,
      req.user.role
    );

    if (postRes.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found or access denied.' });
    }

    const post = postRes.rows[0];

    // 2. Trigger the fanned publishing engine
    const publishResult = await executePublish(post, req.user);

    res.json({
      message: publishResult.success ? 'Post published successfully!' : 'Post publication failed on all channels.',
      status: publishResult.status,
      results: publishResult.channelResults
    });
  } catch (error) {
    console.error('Error executing immediate publish:', error);
    res.status(500).json({ error: 'Server error executing publication' });
  }
});

/**
 * PATCH /api/posts/:id/schedule
 * Schedules a post for future publication. Requires editor or super_admin.
 */
router.patch('/:id/schedule', authenticateToken, authorizeRoles(['super_admin', 'editor']), async (req, res) => {
  const { id } = req.params;
  const { scheduled_at } = req.body;

  if (!scheduled_at) {
    return res.status(400).json({ error: 'Please provide a scheduled_at timestamp' });
  }

  const scheduleTime = new Date(scheduled_at);
  if (isNaN(scheduleTime.getTime())) {
    return res.status(400).json({ error: 'Invalid scheduled_at date format' });
  }

  if (scheduleTime <= new Date()) {
    return res.status(400).json({ error: 'Scheduled time must be in the future' });
  }

  try {
    const postRes = await db.queryWithUser(
      `UPDATE posts 
       SET status = 'scheduled', scheduled_at = $1, published_at = NULL 
       WHERE id = $2 
       RETURNING *`,
      [scheduled_at, id],
      req.user.id,
      req.user.role
    );

    if (postRes.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found or access denied.' });
    }

    res.json({
      message: 'Post scheduled successfully',
      post: postRes.rows[0]
    });
  } catch (error) {
    console.error('Error scheduling post:', error);
    res.status(500).json({ error: 'Server error scheduling post' });
  }
});

module.exports = router;
