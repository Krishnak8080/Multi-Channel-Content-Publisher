const db = require('../config/db');
const { publishToTelegram } = require('./telegram');
const { publishToWhatsApp } = require('./whatsapp');

/**
 * Executes multi-channel fan-out publishing for a given post
 * @param {object} post - The post record from the database
 * @param {object} userContext - The user performing the action { id, role }
 * @returns {Promise<{ success: boolean, results: object }>}
 */
async function executePublish(post, userContext) {
  const { id: postId, title, content, media_url, channels } = post;
  
  console.log(`[Publish Engine] Initiating publication for post ID: ${postId} on channels:`, channels);
  
  const tasks = channels.map(async (channel) => {
    let result;
    try {
      if (channel === 'web') {
        // Web channel is served natively from the database feed
        result = { success: true };
      } else if (channel === 'telegram') {
        result = await publishToTelegram(content, media_url);
      } else if (channel === 'whatsapp') {
        result = await publishToWhatsApp(content, media_url);
      } else {
        result = { success: false, error: `Unsupported channel: ${channel}` };
      }
    } catch (err) {
      result = { success: false, error: err.message };
    }
    return { channel, result };
  });

  // Execute channel handlers in parallel
  const settleResults = await Promise.allSettled(tasks);
  
  const logsToInsert = [];
  let successfulCount = 0;
  const channelStatus = {};

  settleResults.forEach((outcome) => {
    if (outcome.status === 'fulfilled') {
      const { channel, result } = outcome.value;
      channelStatus[channel] = result;
      if (result.success) {
        successfulCount++;
        logsToInsert.push({
          channel,
          status: 'success',
          error_message: null
        });
      } else {
        logsToInsert.push({
          channel,
          status: 'failed',
          error_message: result.error || 'Failed publication'
        });
      }
    } else {
      // Promise rejection
      console.error('[Publish Engine] Promise rejection in channel fanning:', outcome.reason);
    }
  });

  // Determine final status
  let finalStatus = 'failed';
  if (successfulCount === channels.length) {
    finalStatus = 'published';
  } else if (successfulCount > 0) {
    finalStatus = 'published'; // Partial success is still published, details in logs
  }

  // Update Database using queryWithUser to preserve RLS policies
  const userId = userContext ? userContext.id : null;
  const userRole = userContext ? userContext.role : 'super_admin'; // Background cron operates with super_admin permission

  try {
    // 1. Update post status
    await db.queryWithUser(
      `UPDATE posts 
       SET status = $1, published_at = CASE WHEN $1 = 'published' THEN now() ELSE published_at END 
       WHERE id = $2`,
      [finalStatus, postId],
      userId,
      userRole
    );

    // 2. Insert publish logs
    for (const log of logsToInsert) {
      await db.queryWithUser(
        `INSERT INTO publish_logs (post_id, channel, status, error_message)
         VALUES ($1, $2, $3, $4)`,
        [postId, log.channel, log.status, log.error_message],
        userId,
        userRole
      );
    }

    console.log(`[Publish Engine] Post ${postId} finished publishing. Status: ${finalStatus}. Successful channels: ${successfulCount}/${channels.length}`);
    
    return {
      success: finalStatus === 'published',
      status: finalStatus,
      channelResults: channelStatus
    };
  } catch (err) {
    console.error(`[Publish Engine] Failed to record publication status in DB for post ${postId}:`, err);
    throw err;
  }
}

module.exports = {
  executePublish
};
