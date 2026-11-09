// Entidad y puerto del dominio: no saben nada de HTTP ni de React.
export interface Offer {
  id: string;
  gameId: string;
  store: string;
  price: number;
  url: string;
}

export interface OfferRepository {
  findByGame(gameId: string): Promise<Offer[]>;
}
