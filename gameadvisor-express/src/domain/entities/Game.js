const { ValidationError } = require('../errors');

const MIN_YEAR = 1950;

class Game {
  constructor({ id = null, title, description, genre, releaseYear }) {
    this.id = id;
    this.title = String(title ?? '').trim();
    this.description = String(description ?? '').trim();
    this.genre = String(genre ?? '').trim();
    this.releaseYear = Number(releaseYear);
    this.validate();
  }

  validate() {
    if (!this.title) throw new ValidationError('El título es obligatorio');
    if (!this.description) throw new ValidationError('La descripción es obligatoria');
    if (!this.genre) throw new ValidationError('El género es obligatorio');
    const maxYear = new Date().getFullYear() + 5;
    if (!Number.isInteger(this.releaseYear) || this.releaseYear < MIN_YEAR || this.releaseYear > maxYear) {
      throw new ValidationError(`El año debe estar entre ${MIN_YEAR} y ${maxYear}`);
    }
  }
}

module.exports = Game;
