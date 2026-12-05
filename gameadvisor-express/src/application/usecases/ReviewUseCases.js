const Review = require('../../domain/Review');
const { NotFoundError } = require('../../domain/errors');

class ReviewUseCases {
  constructor({ reviewRepository, gameRepository }) {
    this.reviews = reviewRepository;
    this.games = gameRepository;
  }

  async publishReview({ gameId, user, rating, comment }) {
    const game = await this.games.findById(gameId);
    if (!game) throw new NotFoundError('Juego no encontrado');
    const review = new Review({ gameId, userId: user.id, username: user.username, rating, comment });
    return this.reviews.save(review);
  }

  listReviews(gameId) {
    return this.reviews.findByGame(gameId);
  }
}

module.exports = ReviewUseCases;
