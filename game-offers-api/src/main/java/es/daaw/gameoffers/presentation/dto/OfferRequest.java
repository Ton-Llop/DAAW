package es.daaw.gameoffers.presentation.dto;

import es.daaw.gameoffers.application.OfferCommand;

import java.math.BigDecimal;

/** Cuerpo JSON de POST/PUT. La validación de negocio la hace la entidad GameOffer. */
public record OfferRequest(String gameId, String store, BigDecimal price, String url) {

    public OfferCommand toCommand() {
        return new OfferCommand(gameId, store, price, url);
    }
}
