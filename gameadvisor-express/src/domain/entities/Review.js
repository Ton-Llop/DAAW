const { ValidationError } = require('../errors');

// Rango de valoración definido por el dominio: enteros del 1 al 5.
const MIN_RATING = 1;
const MAX_RATING = 5;

class Review {
  constructor({ id = null, gameId, userId, username, rating, comment, createdAt = new Date() }) {
    this.id = id;
    this.gameId = gameId;
    this.userId = userId;
    this.username = username;
    this.rating = Number(rating);
    this.comment = String(comment ?? '').trim();
    this.createdAt = createdAt;
    this.validate();
  }

  validate() {
    if (!this.gameId) throw new ValidationError('La review debe estar asociada a un juego');
    if (!this.userId) throw new ValidationError('La review debe estar asociada a un usuario');
    if (!Number.isInteger(this.rating) || this.rating < MIN_RATING || this.rating > MAX_RATING) {
      throw new ValidationError(`La valoración debe ser un entero entre ${MIN_RATING} y ${MAX_RATING}`);
    }
    if (!this.comment) throw new ValidationError('El comentario es obligatorio');
    if (this.comment.length > 1000) throw new ValidationError('El comentario no puede superar 1000 caracteres');
  }
}

Review.MIN_RATING = MIN_RATING;
Review.MAX_RATING = MAX_RATING;

module.exports = Review;
