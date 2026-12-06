const { NotFoundError } = require('../../domain/errors');

// La ficha combina datos de dos repositorios y de la Game Offers API.
function createGetGameDetailUseCase(gameRepository, reviewRepository, offersGateway) {
  // Si la API de ofertas no responde, la ficha del juego se sigue mostrando.
  async function loadOffers(gameId) {
    try {
      return { offers: await offersGateway.findByGame(gameId), offersError: null };
    } catch (err) {
      return { offers: [], offersError: 'No se han podido cargar las ofertas en este momento' };
    }
  }

  return {
    async execute(id) {
      const game = await gameRepository.findById(id);
      if (!game) throw new NotFoundError('Juego no encontrado');
      const [reviews, rating, offers] = await Promise.all([
        reviewRepository.findByGame(id),
        reviewRepository.ratingSummary(id),
        loadOffers(id),
      ]);
      return { game, reviews, rating, ...offers };
    },
  };
}

module.exports = { createGetGameDetailUseCase };
