import type { Offer, OfferRepository } from '@/domain/Offer';

export type GetOffersByGame = (gameId: string) => Promise<Offer[]>;

// Caso de uso: valida la entrada y devuelve las ofertas ordenadas de más barata a más cara.
export function makeGetOffersByGame(repository: OfferRepository): GetOffersByGame {
  return async (gameId) => {
    const id = gameId.trim();
    if (!id) throw new Error('Introduce el identificador de un juego');
    const offers = await repository.findByGame(id);
    return [...offers].sort((a, b) => a.price - b.price);
  };
}
