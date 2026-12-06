const mongoose = require('mongoose');
const Review = require('../../domain/entities/Review');

const reviewSchema = new mongoose.Schema({
  gameId: { type: mongoose.Schema.Types.ObjectId, ref: 'Game', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true, trim: true },
  rating: {
    type: Number,
    required: true,
    min: Review.MIN_RATING,
    max: Review.MAX_RATING,
    validate: { validator: Number.isInteger, message: 'La valoración debe ser un entero' },
  },
  comment: { type: String, required: true, trim: true, maxlength: 1000 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Review', reviewSchema);
