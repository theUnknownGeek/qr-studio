const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const QR = require('../models/QR');

// Generate QR
router.post('/generate', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'Text is required' });

    const qrImage = await QRCode.toDataURL(text, {
      width: 300,
      margin: 2,
      color: { dark: '#1a1a2e', light: '#ffffff' }
    });

    const qr = new QR({ text, qrImage });
    await qr.save();

    res.json({ qrImage, id: qr._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get history
router.get('/history', async (req, res) => {
  try {
    const history = await QR.find().sort({ createdAt: -1 }).limit(10);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete
router.delete('/:id', async (req, res) => {
  await QR.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;