const { NotFoundError } = require('../../domain/errors');

// Al borrar un juego también se borran sus reviews.
function createDeleteGameUseCase(gameRepository, reviewRepository) {
  return {
    async execute(id) {
      const game = await gameRepository.findById(id);
      if (!game) throw new NotFoundError('Juego no encontrado');
      await reviewRepository.deleteByGame(id);
      await gameRepository.delete(id);
    },
  };
}

module.exports = { createDeleteGameUseCase };
