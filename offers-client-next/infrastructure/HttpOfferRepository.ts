import type { Offer, OfferRepository } from '@/domain/Offer';

// Adaptador HTTP contra Game Offers API (Parte 2).
export class HttpOfferRepository implements OfferRepository {
  constructor(private readonly baseUrl: string) {}

  async findByGame(gameId: string): Promise<Offer[]> {
    const res = await fetch(`${this.baseUrl}/api/offers/game/${encodeURIComponent(gameId)}`);
    if (!res.ok) throw new Error(`Game Offers API respondió ${res.status}`);
    const data: Offer[] = await res.json();
    return data.map((o) => ({ ...o, price: Number(o.price) }));
  }
}
