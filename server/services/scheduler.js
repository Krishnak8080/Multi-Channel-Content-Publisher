const cron = require('node-cron');
const db = require('../config/db');
const { executePublish } = require('./publishEngine');

let isPolling = false;

/**
 * Poll database for posts scheduled to be published
 */
async function checkScheduledPosts() {
  if (isPolling) return; // Prevent overlapping runs
  isPolling = true;

  try {
    // Run query with super_admin role to fetch pending scheduled posts
    const queryText = `
      SELECT * FROM posts 
      WHERE status = 'scheduled' AND scheduled_at <= now()
      ORDER BY scheduled_at ASC
    `;
    const res = await db.queryWithUser(queryText, [], null, 'super_admin');
    
    const pendingPosts = res.rows;
    if (pendingPosts.length > 0) {
      console.log(`[Scheduler] Found ${pendingPosts.length} posts scheduled for publication.`);
      
      for (const post of pendingPosts) {
        try {
          // Trigger fanned publishing
          await executePublish(post, { id: post.created_by, role: 'super_admin' });
        } catch (err) {
          console.error(`[Scheduler] Failed to publish post ${post.id} automatically:`, err);
        }
      }
    }
  } catch (error) {
    console.error('[Scheduler] Database error checking scheduled posts:', error);
  } finally {
    isPolling = false;
  }
}

/**
 * Start the scheduler cron job (runs every minute)
 */
function startScheduler() {
  console.log('[Scheduler] Background cron scheduler initialized (Interval: every minute).');
  // Runs every minute
  cron.schedule('* * * * *', checkScheduledPosts);
  
  // Also run immediately on startup
  checkScheduledPosts();
}

module.exports = {
  startScheduler,
  checkScheduledPosts
};
