const express = require('express');

// Endpoints REST consumidos por AJAX desde el navegador.
module.exports = function apiRoutes({ gameUseCases }) {
  const router = express.Router();

  router.get('/games/search', async (req, res) => {
    const games = await gameUseCases.searchGames(req.query.q, 8);
    res.json(games.map(({ id, title, genre, releaseYear }) => ({ id, title, genre, releaseYear })));
  });

  return router;
};
