const { ValidationError } = require('../../domain/errors');

const pickGame = (body) => ({
  title: body.title, description: body.description, genre: body.genre, releaseYear: body.releaseYear,
});

function createGameController(
  getAllGamesUseCase,
  getGameByIdUseCase,
  getGameDetailUseCase,
  searchGamesUseCase,
  getTopGamesUseCase,
  createGameUseCase,
  updateGameUseCase,
  deleteGameUseCase,
) {
  return {
    showHome(req, res) {
      res.redirect('/games');
    },

    async showAll(req, res, next) {
      try {
        res.render('games/list', { games: await getAllGamesUseCase.execute() });
      } catch (error) {
        next(error);
      }
    },

    async showOne(req, res, next) {
      try {
        res.render('games/detail', await getGameDetailUseCase.execute(req.params.id));
      } catch (error) {
        next(error);
      }
    },

    async top(req, res, next) {
      try {
        res.render('games/top', { ranking: await getTopGamesUseCase.execute(10) });
      } catch (error) {
        next(error);
      }
    },

    showCreateForm(req, res) {
      res.render('games/form', { game: {}, action: '/games' });
    },

    async create(req, res, next) {
      try {
        const game = await createGameUseCase.execute(pickGame(req.body));
        res.redirect(`/games/${game.id}`);
      } catch (error) {
        if (!(error instanceof ValidationError)) return next(error);
        res.status(400).render('games/form', { game: req.body, action: '/games', error: error.message });
      }
    },

    async showEditForm(req, res, next) {
      try {
        const game = await getGameByIdUseCase.execute(req.params.id);
        res.render('games/form', { game, action: `/games/${game.id}/edit` });
      } catch (error) {
        next(error);
      }
    },

    async update(req, res, next) {
      const action = `/games/${req.params.id}/edit`;
      try {
        await updateGameUseCase.execute(req.params.id, pickGame(req.body));
        res.redirect(`/games/${req.params.id}`);
      } catch (error) {
        if (!(error instanceof ValidationError)) return next(error);
        res.status(400).render('games/form', { game: req.body, action, error: error.message });
      }
    },

    async delete(req, res, next) {
      try {
        await deleteGameUseCase.execute(req.params.id);
        res.redirect('/games');
      } catch (error) {
        next(error);
      }
    },

    async search(req, res, next) {
      try {
        const games = await searchGamesUseCase.execute(req.query.q, 8);
        res.json(games.map(({ id, title, genre, releaseYear }) => ({ id, title, genre, releaseYear })));
      } catch (error) {
        next(error);
      }
    },
  };
}

module.exports = { createGameController };
