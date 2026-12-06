import type { FormEvent } from 'react';

// Formulario no controlado: FormData lee el valor al enviar, no hace falta useState.
export default function OfferSearchForm({
  onSearch,
  loading,
}: {
  onSearch: (gameId: string) => Promise<void>;
  loading: boolean;
}) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await onSearch(String(formData.get('gameId') ?? ''));
  }

  return (
    <form onSubmit={handleSubmit} className="search">
      <label htmlFor="gameId">ID del juego</label>
      <input id="gameId" name="gameId" placeholder="p. ej. 6650f1c2a1b2c3d4e5f60718" required />
      <button type="submit" disabled={loading}>{loading ? 'Buscando…' : 'Ver ofertas'}</button>
    </form>
  );
}
