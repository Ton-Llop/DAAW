// Cliente HTTP de Game Offers API (Parte 2). Única vía de comunicación entre ambas apps.
class HttpOffersGateway {
  constructor(baseUrl, timeoutMs = 3000) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.timeoutMs = timeoutMs;
  }

  async findByGame(gameId) {
    const res = await fetch(`${this.baseUrl}/api/offers/game/${encodeURIComponent(gameId)}`, {
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!res.ok) throw new Error(`Game Offers API respondió ${res.status}`);
    const offers = await res.json();
    return offers.map(({ store, price, url }) => ({ store, price, url }));
  }
}

module.exports = HttpOffersGateway;
