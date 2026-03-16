const express = require('express');
const router = express.Router();
const passport = require('passport');
const Contact = require('../models/contact');
const User = require('../models/user');

const auth = passport.authenticate('jwt', { session: false });

// Get all contacts for logged-in user (paginated)
router.get('/', auth, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    const total = await Contact.countDocuments({ owner: req.user._id });
    const contacts = await Contact.find({ owner: req.user._id })
      .populate('contactUser', 'name username email')
      .skip(skip).limit(limit);
    res.json({ success: true, contacts, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Search users by username or email (to add as contact)
router.get('/search', auth, async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().slice(0, 50);
    if (!q) return res.json({ success: true, users: [] });
    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ],
      _id: { $ne: req.user._id }
    }).select('name username email').limit(10);
    res.json({ success: true, users });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Add contact
router.post('/', auth, async (req, res) => {
  try {
    const existing = await Contact.findOne({ owner: req.user._id, contactUser: req.body.contactUserId });
    if (existing) return res.json({ success: false, msg: 'Contact already added.' });
    const contact = new Contact({
      owner: req.user._id,
      contactUser: req.body.contactUserId,
      nickname: req.body.nickname || ''
    });
    await contact.save();
    const populated = await contact.populate('contactUser', 'name username email');
    res.json({ success: true, contact: populated });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Update contact nickname
router.put('/:id', auth, async (req, res) => {
  try {
    const contact = await Contact.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { nickname: req.body.nickname },
      { new: true }
    ).populate('contactUser', 'name username email');
    if (!contact) return res.json({ success: false, msg: 'Contact not found.' });
    res.json({ success: true, contact });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

// Delete contact
router.delete('/:id', auth, async (req, res) => {
  try {
    const result = await Contact.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!result) return res.json({ success: false, msg: 'Contact not found.' });
    res.json({ success: true, msg: 'Contact removed.' });
  } catch (err) {
    res.json({ success: false, msg: err.message });
  }
});

module.exports = router;
