const express = require('express');
const { requireLogin } = require('../middlewares');

function createReviewRouter(reviewController) {
  const router = express.Router();

  router.post('/games/:id/reviews', requireLogin, reviewController.create);

  return router;
}

module.exports = { createReviewRouter };
