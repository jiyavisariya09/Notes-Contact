const express = require('express');
const router = express.Router();
const passport = require('passport');
const Note = require('../models/note');

const auth = passport.authenticate('jwt', { session: false });

// Send a note
router.post('/send', auth, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const body = String(req.body.body || '').trim();
    if (!title || title.length > 100)
      return res.json({ success: false, msg: 'Title is required and must be under 100 characters.' });
    if (!body || body.length > 5000)
      return res.json({ success: false, msg: 'Body is required and must be under 5000 characters.' });
    if (!req.body.recipientId)
      return res.json({ success: false, msg: 'Recipient is required.' });
    const note = new Note({
      sender: req.user._id,
      recipient: req.body.recipientId,
      title,
      body
    });
    await note.save();
    res.json({ success: true, msg: 'Note sent.' });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Get inbox (notes received)
// Query params: from (date), to (date), sortField (date|name|email), sortDir (asc|desc)
router.get('/inbox', auth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    const filter = { recipient: req.user._id };
    if (req.query.from || req.query.to) {
      filter.sentAt = {};
      if (req.query.from) filter.sentAt.$gte = new Date(req.query.from);
      if (req.query.to) {
        const to = new Date(req.query.to);
        to.setHours(23, 59, 59, 999);
        filter.sentAt.$lte = to;
      }
    }
    const total = await Note.countDocuments(filter);
    const notes = await Note.find(filter)
      .populate('sender', 'name username email')
      .sort({ sentAt: -1 })
      .skip(skip).limit(limit);

    const field = req.query.sortField || 'date';
    const dir = req.query.sortDir === 'asc' ? 1 : -1;
    notes.sort((a, b) => {
      let va, vb;
      if (field === 'name') {
        va = (a.sender?.name || a.sender?.username || '').toLowerCase();
        vb = (b.sender?.name || b.sender?.username || '').toLowerCase();
      } else if (field === 'email') {
        va = (a.sender?.email || '').toLowerCase();
        vb = (b.sender?.email || '').toLowerCase();
      } else {
        va = a.sentAt; vb = b.sentAt;
      }
      return va < vb ? -dir : va > vb ? dir : 0;
    });

    res.json({ success: true, notes, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Get sent notes
// Query params: from (date), to (date), sortField (date|name|email), sortDir (asc|desc)
router.get('/sent', auth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    const filter = { sender: req.user._id };
    if (req.query.from || req.query.to) {
      filter.sentAt = {};
      if (req.query.from) filter.sentAt.$gte = new Date(req.query.from);
      if (req.query.to) {
        const to = new Date(req.query.to);
        to.setHours(23, 59, 59, 999);
        filter.sentAt.$lte = to;
      }
    }
    const total = await Note.countDocuments(filter);
    const notes = await Note.find(filter)
      .populate('recipient', 'name username email')
      .sort({ sentAt: -1 })
      .skip(skip).limit(limit);

    const field = req.query.sortField || 'date';
    const dir = req.query.sortDir === 'asc' ? 1 : -1;
    notes.sort((a, b) => {
      let va, vb;
      if (field === 'name') {
        va = (a.recipient?.name || a.recipient?.username || '').toLowerCase();
        vb = (b.recipient?.name || b.recipient?.username || '').toLowerCase();
      } else if (field === 'email') {
        va = (a.recipient?.email || '').toLowerCase();
        vb = (b.recipient?.email || '').toLowerCase();
      } else {
        va = a.sentAt; vb = b.sentAt;
      }
      return va < vb ? -dir : va > vb ? dir : 0;
    });

    res.json({ success: true, notes, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Get unread count
router.get('/unread-count', auth, async (req, res) => {
  try {
    const count = await Note.countDocuments({ recipient: req.user._id, read: false });
    res.json({ success: true, count });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Mark note as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    await Note.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { read: true });
    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Delete a received note
router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await Note.findOneAndDelete({
      _id: req.params.id,
      $or: [{ recipient: req.user._id }, { sender: req.user._id }]
    });
    if (!result) return res.json({ success: false, msg: 'Note not found.' });
    res.json({ success: true, msg: 'Note deleted.' });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

module.exports = router;
