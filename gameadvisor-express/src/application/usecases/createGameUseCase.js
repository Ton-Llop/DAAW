const Game = require('../../domain/entities/Game');

function createGameUseCase(gameRepository) {
  return {
    async execute(gameData) {
      const game = new Game({ ...gameData, id: null });
      return gameRepository.save(game);
    },
  };
}

module.exports = { createGameUseCase };
