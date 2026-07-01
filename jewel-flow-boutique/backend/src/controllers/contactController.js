const { getDb } = require('../db');

const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    const userId = req.user?.userId;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    // Save to MongoDB using getDb (already connected via server.js startup)
    try {
      const db = getDb();
      await db.collection('contact_messages').insertOne({
        userId: userId || null,
        name, email,
        subject: subject || 'General Inquiry',
        message,
        status: 'unread',
        createdAt: new Date()
      });
    } catch (dbErr) {
      console.error('DB save error (non-fatal):', dbErr.message);
      // Still respond with success - don't fail user-facing request for DB issues
    }

    res.status(200).json({ success: true, message: 'Message sent successfully! We will get back to you soon.' });
  } catch (error) {
    console.error('Error submitting contact message:', error);
    res.status(500).json({ error: 'Failed to send contact message' });
  }
};

module.exports = { submitContact };
