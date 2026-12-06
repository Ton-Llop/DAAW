package es.daaw.gameoffers.domain.entities;

import es.daaw.gameoffers.domain.exceptions.InvalidOfferException;

import java.math.BigDecimal;
import java.net.URI;

/**
 * Entidad de dominio. Java puro: no depende de Spring ni de MongoDB.
 * El constructor garantiza que nunca existe una oferta inválida.
 */
public class GameOffer {

    private final String id;       // null mientras no se ha persistido
    private final String gameId;   // id del juego en GameAdvisor
    private final String store;
    private final BigDecimal price;
    private final String url;

    public GameOffer(String id, String gameId, String store, BigDecimal price, String url) {
        if (isBlank(gameId)) throw new InvalidOfferException("gameId es obligatorio");
        if (isBlank(store)) throw new InvalidOfferException("store es obligatorio");
        if (price == null) throw new InvalidOfferException("price es obligatorio");
        if (price.signum() < 0) throw new InvalidOfferException("price no puede ser negativo");
        if (price.scale() > 2) throw new InvalidOfferException("price admite como máximo 2 decimales");
        if (!isHttpUrl(url)) throw new InvalidOfferException("url debe ser una URL http(s) válida");
        this.id = id;
        this.gameId = gameId.trim();
        this.store = store.trim();
        this.price = price;
        this.url = url.trim();
    }

    /** Crea una oferta nueva (sin id todavía). */
    public static GameOffer create(String gameId, String store, BigDecimal price, String url) {
        return new GameOffer(null, gameId, store, price, url);
    }

    /** Devuelve una copia con los datos modificados, manteniendo el id. */
    public GameOffer update(String gameId, String store, BigDecimal price, String url) {
        return new GameOffer(this.id, gameId, store, price, url);
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static boolean isHttpUrl(String s) {
        if (isBlank(s)) return false;
        try {
            URI uri = new URI(s.trim());
            String scheme = uri.getScheme();
            return ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) && uri.getHost() != null;
        } catch (Exception e) {
            return false;
        }
    }

    public String getId() { return id; }
    public String getGameId() { return gameId; }
    public String getStore() { return store; }
    public BigDecimal getPrice() { return price; }
    public String getUrl() { return url; }
}
