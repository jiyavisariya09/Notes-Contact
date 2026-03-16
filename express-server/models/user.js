const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = mongoose.Schema({
  name: { type: String },
  email: { type: String, required: true },
  username: { type: String, required: true },
  password: { type: String, required: true },
  isPublic: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  verifyToken: { type: String },
  verifyTokenExpires: { type: Date }
});

const User = module.exports = mongoose.model('User', UserSchema);

module.exports.getUserById = async function(id) {
  return User.findOne({ _id: id });
};

module.exports.getUserByEmail = async function(email) {
  return User.findOne({ email });
};

module.exports.getUserByUsername = async function(username) {
  return User.findOne({ username });
};

module.exports.addUser = async function(newUser) {
  const existingUsername = await User.findOne({ username: newUser.username });
  if (existingUsername) throw new Error('Username already taken.');

  const existingEmail = await User.findOne({ email: newUser.email });
  if (existingEmail) throw new Error('Email already registered.');

  const salt = await bcrypt.genSalt(10);
  newUser.password = await bcrypt.hash(newUser.password, salt);
  return newUser.save();
};

module.exports.comparePassword = async function(candidatePassword, hash) {
  return bcrypt.compare(candidatePassword, hash);
};
