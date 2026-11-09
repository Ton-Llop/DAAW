package es.daaw.gameoffers.infrastructure.persistence;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;

/** Representación en MongoDB. Separada de la entidad de dominio para no acoplarla a Spring Data. */
@Document(collection = "offers")
public class OfferDocument {

    @Id
    private String id;
    @Indexed
    private String gameId;
    private String store;
    private BigDecimal price;
    private String url;

    public OfferDocument() {
    }

    public OfferDocument(String id, String gameId, String store, BigDecimal price, String url) {
        this.id = id;
        this.gameId = gameId;
        this.store = store;
        this.price = price;
        this.url = url;
    }

    public String getId() { return id; }
    public String getGameId() { return gameId; }
    public String getStore() { return store; }
    public BigDecimal getPrice() { return price; }
    public String getUrl() { return url; }
}
