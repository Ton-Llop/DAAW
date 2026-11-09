'use client';

import { useState, type FormEvent } from 'react';
import type { Offer } from '@/domain/Offer';
import type { GetOffersByGame } from '@/application/getOffersByGame';
import { OfferList } from './OfferList';

// Componente de presentación: recibe el caso de uso por props, no conoce la infraestructura.
export function OffersSearch({ getOffers }: { getOffers: GetOffersByGame }) {
  const [gameId, setGameId] = useState('');
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      setOffers(await getOffers(gameId));
    } catch (err) {
      setOffers(null);
      setError(err instanceof Error ? err.message : 'Error inesperado');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <form onSubmit={onSubmit} className="search">
        <label htmlFor="gameId">ID del juego</label>
        <input
          id="gameId"
          value={gameId}
          onChange={(e) => setGameId(e.target.value)}
          placeholder="p. ej. 6650f1c2a1b2c3d4e5f60718"
        />
        <button type="submit" disabled={loading}>{loading ? 'Buscando…' : 'Ver ofertas'}</button>
      </form>
      {error && <p className="error">{error}</p>}
      {offers && <OfferList offers={offers} />}
    </section>
  );
}
