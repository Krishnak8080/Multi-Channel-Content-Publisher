const axios = require('axios');
require('dotenv').config();

/**
 * Publish a post to a WhatsApp Number
 * @param {string} content - Text content (plain text, strip HTML for WhatsApp)
 * @param {string} mediaUrl - Optional URL of the attached image/video
 * @returns {Promise<{ success: boolean, messageId?: string, error?: string }>}
 */
async function publishToWhatsApp(content, mediaUrl = null) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const recipient = process.env.WHATSAPP_RECIPIENT_PHONE;

  // Check if credentials are set to default placeholders
  if (!token || token.includes('your_whatsapp_access_token') || !phoneId || phoneId.includes('your_whatsapp_phone_number_id') || !recipient || recipient.includes('your_whatsapp_test_recipient')) {
    console.log(`[WhatsApp Simulation] Publishing post: "${content.substring(0, 50)}..." to ${recipient} with media: ${mediaUrl}`);
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 600));
    return { 
      success: true, 
      messageId: `sim_wa_${Math.floor(Math.random() * 1000000)}`,
      simulated: true 
    };
  }

  try {
    // WhatsApp Cloud API doesn't support generic HTML tags, so we strip/convert them to basic whatsapp markdown
    let cleanText = content
      .replace(/<p>/g, '')
      .replace(/<\/p>/g, '\n')
      .replace(/<br\s*\/?>/g, '\n')
      .replace(/<strong>/g, '*')
      .replace(/<\/strong>/g, '*')
      .replace(/<em>/g, '_')
      .replace(/<\/em>/g, '_')
      .replace(/<s>/g, '~')
      .replace(/<\/s>/g, '~')
      .replace(/<[^>]*>/g, ''); // Strip any remaining HTML tags

    let payload;

    if (mediaUrl) {
      // Determine media type (image vs video)
      const isVideo = mediaUrl.match(/\.(mp4|mov|avi|wmv|flv|mkv)$/i) || mediaUrl.includes('video');
      const mediaType = isVideo ? 'video' : 'image';

      payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipient,
        type: mediaType,
        [mediaType]: {
          link: mediaUrl,
          caption: cleanText
        }
      };
    } else {
      payload = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: recipient,
        type: 'text',
        text: {
          preview_url: false,
          body: cleanText
        }
      };
    }

    const response = await axios.post(
      `https://graph.facebook.com/v20.0/${phoneId}/messages`,
      payload,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (response.data && response.data.messages && response.data.messages.length > 0) {
      return {
        success: true,
        messageId: response.data.messages[0].id
      };
    } else {
      throw new Error('No message ID returned from Meta API');
    }
  } catch (error) {
    console.error('WhatsApp publication failed:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.error?.message || error.message
    };
  }
}

module.exports = {
  publishToWhatsApp
};
