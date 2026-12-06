const Game = require('../../domain/entities/Game');
const { NotFoundError } = require('../../domain/errors');

function createUpdateGameUseCase(gameRepository) {
  return {
    async execute(id, gameData) {
      const currentGame = await gameRepository.findById(id);
      if (!currentGame) throw new NotFoundError('Juego no encontrado');
      const game = new Game({ ...gameData, id });
      return gameRepository.save(game);
    },
  };
}

module.exports = { createUpdateGameUseCase };
