import { createOffer, type Offer, type OfferRepository } from '../../domain/entities/Offer';

// Adaptador HTTP contra Game Offers API (Parte 2).
const API_URL = process.env.NEXT_PUBLIC_OFFERS_API_URL ?? 'http://localhost:8080/game-offers-api';

async function findByGame(gameId: string): Promise<Offer[]> {
  const response = await fetch(`${API_URL}/api/offers/game/${encodeURIComponent(gameId)}`);
  if (!response.ok) {
    throw new Error(`Game Offers API respondió ${response.status}`);
  }
  const offers: Offer[] = await response.json();
  return offers.map((offer) => createOffer(offer));
}

const HttpOfferRepository: OfferRepository = { findByGame };

export default HttpOfferRepository;
