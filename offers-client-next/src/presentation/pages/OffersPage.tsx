'use client';

import { useState } from 'react';
import type { Offer } from '../../domain/entities/Offer';
import GetOffersByGameUseCase from '../../application/usecases/GetOffersByGameUseCase';
import OfferRepository from '../../infrastructure/persistence/HttpOfferRepository';
import OfferSearchForm from '../components/OfferSearchForm';
import OfferList from '../components/OfferList';

// Client Component: la búsqueda se lanza en el navegador tras una interacción del usuario.
// Como page.js (Server Component) no puede pasarle funciones por props, la página conecta
// directamente el caso de uso con su repositorio (mismo enfoque que NewBookPage en U13).
export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSearch(gameId: string) {
    setLoading(true);
    setError(null);
    try {
      setOffers(await GetOffersByGameUseCase.execute(gameId, OfferRepository));
    } catch (err) {
      setOffers(null);
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Game Offers</h1>
      <p>Cliente Next.js que consume Game Offers API.</p>
      <OfferSearchForm onSearch={handleSearch} loading={loading} />
      {error && <p className="error">{error}</p>}
      {offers && <OfferList offers={offers} />}
    </main>
  );
}
