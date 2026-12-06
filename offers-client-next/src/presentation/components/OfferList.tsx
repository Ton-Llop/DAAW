import type { Offer } from '../../domain/entities/Offer';

export default function OfferList({ offers }: { offers: Offer[] }) {
  if (offers.length === 0) return <p>No hay ofertas para este juego.</p>;
  return (
    <table>
      <thead>
        <tr><th>Tienda</th><th>Precio</th><th></th></tr>
      </thead>
      <tbody>
        {offers.map((o) => (
          <tr key={o.id}>
            <td>{o.store}</td>
            <td>{o.price.toFixed(2)} €</td>
            <td><a href={o.url} target="_blank" rel="noopener noreferrer">Ver oferta</a></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
