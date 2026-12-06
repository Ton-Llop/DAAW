function createGetAllGamesUseCase(gameRepository) {
  return {
    async execute() {
      return gameRepository.findAll();
    },
  };
}

module.exports = { createGetAllGamesUseCase };
