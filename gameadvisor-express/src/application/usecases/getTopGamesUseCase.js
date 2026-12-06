function createGetTopGamesUseCase(reviewRepository) {
  return {
    async execute(limit = 10) {
      return reviewRepository.topRated(limit);
    },
  };
}

module.exports = { createGetTopGamesUseCase };
