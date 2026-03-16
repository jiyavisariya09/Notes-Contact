const mongoose = require('mongoose');

const ContactSchema = mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  contactUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  nickname: { type: String, default: '' },
  addedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contact', ContactSchema);
