// Entidad del dominio: no sabe nada de HTTP ni de React.
export interface Offer {
  id: string;
  gameId: string;
  store: string;
  price: number;
  url: string;
}

// La factory centraliza las reglas de negocio: toda oferta creada por la app es válida.
export function createOffer({ id, gameId, store, price, url }: Offer): Offer {
  if (!gameId) throw new Error('La oferta debe estar asociada a un juego.');
  if (!store) throw new Error('La oferta debe indicar la tienda.');
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new Error('El precio de la oferta no es válido.');
  }
  return { id, gameId, store, price: numericPrice, url };
}

// Contrato del repositorio; la implementación está en la infraestructura.
export interface OfferRepository {
  findByGame(gameId: string): Promise<Offer[]>;
}
