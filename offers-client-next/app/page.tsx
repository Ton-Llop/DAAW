'use client';

import { makeGetOffersByGame } from '@/application/getOffersByGame';
import { HttpOfferRepository } from '@/infrastructure/HttpOfferRepository';
import { OffersSearch } from '@/presentation/OffersSearch';

// app/ solo hace routing y compone las capas (infraestructura -> caso de uso -> vista).
const API_URL = process.env.NEXT_PUBLIC_OFFERS_API_URL ?? 'http://localhost:8080/game-offers-api';
const getOffers = makeGetOffersByGame(new HttpOfferRepository(API_URL));

export default function Page() {
  return (
    <main>
      <h1>Game Offers</h1>
      <p>Cliente Next.js que consume Game Offers API.</p>
      <OffersSearch getOffers={getOffers} />
    </main>
  );
}
