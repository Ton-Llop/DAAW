import type { Offer, OfferRepository } from '../../domain/entities/Offer';

// Caso de uso: valida la entrada y devuelve las ofertas ordenadas de más barata a más cara.
const GetOffersByGameUseCase = {
  async execute(gameId: string, offerRepository: OfferRepository): Promise<Offer[]> {
    const id = gameId.trim();
    if (!id) {
      throw new Error('Introduce el identificador de un juego');
    }
    const offers = await offerRepository.findByGame(id);
    return [...offers].sort((a, b) => a.price - b.price);
  },
};

export default GetOffersByGameUseCase;
