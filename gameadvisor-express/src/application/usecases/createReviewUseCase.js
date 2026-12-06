const Review = require('../../domain/entities/Review');
const { NotFoundError } = require('../../domain/errors');

function createReviewUseCase(reviewRepository, gameRepository) {
  return {
    async execute({ gameId, user, rating, comment }) {
      const game = await gameRepository.findById(gameId);
      if (!game) throw new NotFoundError('Juego no encontrado');
      const review = new Review({ gameId, userId: user.id, username: user.username, rating, comment });
      return reviewRepository.save(review);
    },
  };
}

module.exports = { createReviewUseCase };
