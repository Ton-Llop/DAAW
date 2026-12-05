const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  genre: { type: String, required: true, trim: true },
  releaseYear: {
    type: Number,
    required: true,
    min: 1950,
    validate: {
      validator: (year) => Number.isInteger(year) && year <= new Date().getFullYear() + 5,
      message: 'El año debe ser un entero dentro del rango permitido',
    },
  },
});

module.exports = mongoose.model('Game', gameSchema);
