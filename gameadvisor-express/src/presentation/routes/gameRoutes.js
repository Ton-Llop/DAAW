const express = require('express');
const { ValidationError } = require('../../domain/errors');
const { requireAdmin, requireLogin } = require('../middlewares');

const pickGame = (b) => ({
  title: b.title, description: b.description, genre: b.genre, releaseYear: b.releaseYear,
});

module.exports = function gameRoutes({ gameUseCases, reviewUseCases }) {
  const router = express.Router();

  router.get('/', (req, res) => res.redirect('/games'));

  router.get('/games', async (req, res) => {
    res.render('games/list', { games: await gameUseCases.listGames() });
  });

  router.get('/games/top', async (req, res) => {
    res.render('games/top', { ranking: await gameUseCases.topGames(10) });
  });

  router.get('/games/new', requireAdmin, (req, res) => {
    res.render('games/form', { game: {}, action: '/games' });
  });

  router.post('/games', requireAdmin, async (req, res) => {
    try {
      const game = await gameUseCases.createGame(pickGame(req.body));
      res.redirect(`/games/${game.id}`);
    } catch (err) {
      if (!(err instanceof ValidationError)) throw err;
      res.status(400).render('games/form', { game: req.body, action: '/games', error: err.message });
    }
  });

  router.get('/games/:id', async (req, res) => {
    res.render('games/detail', await gameUseCases.getGameDetail(req.params.id));
  });

  router.get('/games/:id/edit', requireAdmin, async (req, res) => {
    const game = await gameUseCases.getGame(req.params.id);
    res.render('games/form', { game, action: `/games/${game.id}/edit` });
  });

  router.post('/games/:id/edit', requireAdmin, async (req, res) => {
    const action = `/games/${req.params.id}/edit`;
    try {
      await gameUseCases.updateGame(req.params.id, pickGame(req.body));
      res.redirect(`/games/${req.params.id}`);
    } catch (err) {
      if (!(err instanceof ValidationError)) throw err;
      res.status(400).render('games/form', { game: req.body, action, error: err.message });
    }
  });

  router.post('/games/:id/delete', requireAdmin, async (req, res) => {
    await gameUseCases.deleteGame(req.params.id);
    res.redirect('/games');
  });

  router.post('/games/:id/reviews', requireLogin, async (req, res) => {
    try {
      await reviewUseCases.publishReview({
        gameId: req.params.id,
        user: req.session.user,
        rating: req.body.rating,
        comment: req.body.comment,
      });
      res.redirect(`/games/${req.params.id}#reviews`);
    } catch (err) {
      if (!(err instanceof ValidationError)) throw err;
      const detail = await gameUseCases.getGameDetail(req.params.id);
      res.status(400).render('games/detail', { ...detail, reviewError: err.message, draft: req.body });
    }
  });

  return router;
};
