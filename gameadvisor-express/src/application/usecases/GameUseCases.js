const Game = require('../../domain/Game');
const { NotFoundError } = require('../../domain/errors');

// Casos de uso del catálogo. Solo conoce el dominio y los puertos inyectados.
class GameUseCases {
  constructor({ gameRepository, reviewRepository, offersGateway }) {
    this.games = gameRepository;
    this.reviews = reviewRepository;
    this.offers = offersGateway;
  }

  listGames() {
    return this.games.findAll();
  }

  async getGameDetail(id) {
    const game = await this.games.findById(id);
    if (!game) throw new NotFoundError('Juego no encontrado');
    const [reviews, rating, offers] = await Promise.all([
      this.reviews.findByGame(id),
      this.reviews.ratingSummary(id),
      this.loadOffers(id),
    ]);
    return { game, reviews, rating, ...offers };
  }

  // Si la API de ofertas no responde, la ficha del juego se sigue mostrando.
  async loadOffers(gameId) {
    try {
      return { offers: await this.offers.findByGame(gameId), offersError: null };
    } catch (err) {
      return { offers: [], offersError: 'No se han podido cargar las ofertas en este momento' };
    }
  }

  searchGames(text, limit = 8) {
    const q = String(text ?? '').trim();
    if (!q) return Promise.resolve([]);
    return this.games.searchByTitle(q, limit);
  }

  topGames(limit = 10) {
    return this.reviews.topRated(limit);
  }

  async getGame(id) {
    const game = await this.games.findById(id);
    if (!game) throw new NotFoundError('Juego no encontrado');
    return game;
  }

  createGame(data) {
    return this.games.save(new Game({ ...data, id: null }));
  }

  async updateGame(id, data) {
    await this.getGame(id);
    return this.games.save(new Game({ ...data, id }));
  }

  async deleteGame(id) {
    await this.getGame(id);
    await this.reviews.deleteByGame(id);
    await this.games.delete(id);
  }
}

module.exports = GameUseCases;
