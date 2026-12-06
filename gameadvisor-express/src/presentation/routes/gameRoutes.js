const express = require('express');
const { requireAdmin } = require('../middleware/authenticationMiddleware');

function createGameRouter(gameController) {
  const router = express.Router();

  router.get('/', gameController.showHome);
  router.get('/games', gameController.showAll);
  router.get('/games/top', gameController.top);
  router.get('/games/new', requireAdmin, gameController.showCreateForm);
  router.get('/api/v1/games/search', gameController.search);
  router.post('/games', requireAdmin, gameController.create);
  router.get('/games/:id', gameController.showOne);
  router.get('/games/:id/edit', requireAdmin, gameController.showEditForm);
  router.post('/games/:id/edit', requireAdmin, gameController.update);
  router.post('/games/:id/delete', requireAdmin, gameController.delete);

  return router;
}

module.exports = { createGameRouter };
