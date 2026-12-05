const { ValidationError } = require('../../domain/errors');

function createReviewController(reviewUseCases, gameUseCases) {
  return {
    async create(req, res, next) {
      try {
        await reviewUseCases.publishReview({
          gameId: req.params.id,
          user: req.session.user,
          rating: req.body.rating,
          comment: req.body.comment,
        });
        res.redirect(`/games/${req.params.id}#reviews`);
      } catch (error) {
        if (!(error instanceof ValidationError)) return next(error);
        try {
          const detail = await gameUseCases.getGameDetail(req.params.id);
          res.status(400).render('games/detail', { ...detail, reviewError: error.message, draft: req.body });
        } catch (detailError) {
          next(detailError);
        }
      }
    },
  };
}

module.exports = { createReviewController };
