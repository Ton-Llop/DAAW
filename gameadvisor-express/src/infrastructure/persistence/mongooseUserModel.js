const mongoose = require('mongoose');
const User = require('../../domain/entities/User');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, match: /^[a-zA-Z0-9_]{3,30}$/, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, required: true, enum: Object.values(User.ROLES), default: User.ROLES.REGISTERED },
});

module.exports = mongoose.model('User', userSchema);
