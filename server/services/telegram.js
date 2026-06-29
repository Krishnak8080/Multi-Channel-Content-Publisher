const axios = require('axios');
require('dotenv').config();

/**
 * Publish a post to a Telegram Channel
 * @param {string} content - Text content (supports HTML/markdown formatting)
 * @param {string} mediaUrl - Optional URL of the attached image or video
 * @returns {Promise<{ success: boolean, messageId?: string, error?: string }>}
 */
async function publishToTelegram(content, mediaUrl = null) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHANNEL_ID;

  // Check if credentials are set to default placeholder
  if (!token || token.includes('your_telegram_bot_token') || !chatId || chatId.includes('your_telegram_channel')) {
    console.log(`[Telegram Simulation] Publishing post: "${content.substring(0, 50)}..." with media: ${mediaUrl}`);
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 600));
    return { 
      success: true, 
      messageId: `sim_tg_${Math.floor(Math.random() * 1000000)}`,
      simulated: true 
    };
  }

  try {
    let response;
    // Strip HTML tags for clean telegram sending if needed, or send as HTML parse_mode
    // Note: TipTap/Quill outputs HTML. We can use parse_mode: 'HTML' in telegram bot
    const parseMode = 'HTML';

    // Simple sanitizer to replace unclosed HTML tags or tags not supported by Telegram if any.
    // Telegram HTML support: <b>, <i>, <u>, <s>, <a>, <code>, <pre>
    // We clean up paragraph and blockquote tags to keep layout intact.
    let formattedText = content
      .replace(/<p>/g, '')
      .replace(/<\/p>/g, '\n')
      .replace(/<br\s*\/?>/g, '\n')
      .replace(/<strong>/g, '<b>')
      .replace(/<\/strong>/g, '</b>')
      .replace(/<em>/g, '<i>')
      .replace(/<\/em>/g, '</i>');

    if (mediaUrl) {
      const isVideo = mediaUrl.match(/\.(mp4|mov|avi|wmv|flv|mkv)$/i) || mediaUrl.includes('video');
      const endpoint = isVideo ? 'sendVideo' : 'sendPhoto';
      const mediaParam = isVideo ? 'video' : 'photo';

      response = await axios.post(`https://api.telegram.org/bot${token}/${endpoint}`, {
        chat_id: chatId,
        [mediaParam]: mediaUrl,
        caption: formattedText,
        parse_mode: parseMode
      });
    } else {
      response = await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
        chat_id: chatId,
        text: formattedText,
        parse_mode: parseMode
      });
    }

    if (response.data && response.data.ok) {
      return {
        success: true,
        messageId: response.data.result.message_id.toString()
      };
    } else {
      throw new Error(response.data.description || 'Unknown Telegram Error');
    }
  } catch (error) {
    console.error('Telegram publication failed:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.description || error.message
    };
  }
}

module.exports = {
  publishToTelegram
};
