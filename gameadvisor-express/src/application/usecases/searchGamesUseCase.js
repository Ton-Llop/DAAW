function createSearchGamesUseCase(gameRepository) {
  return {
    async execute(query, limit = 8) {
      const text = String(query ?? '').trim();
      if (!text) return [];
      return gameRepository.searchByTitle(text, limit);
    },
  };
}

module.exports = { createSearchGamesUseCase };
