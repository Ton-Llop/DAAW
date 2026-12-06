const { NotFoundError } = require('../../domain/errors');

function createGetGameByIdUseCase(gameRepository) {
  return {
    async execute(id) {
      const game = await gameRepository.findById(id);
      if (!game) throw new NotFoundError('Juego no encontrado');
      return game;
    },
  };
}

module.exports = { createGetGameByIdUseCase };
