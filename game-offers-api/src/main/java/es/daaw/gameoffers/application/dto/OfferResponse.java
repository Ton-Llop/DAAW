package es.daaw.gameoffers.application.dto;

import es.daaw.gameoffers.domain.entities.GameOffer;

import java.math.BigDecimal;

public record OfferResponse(String id, String gameId, String store, BigDecimal price, String url) {

    public static OfferResponse from(GameOffer offer) {
        return new OfferResponse(offer.getId(), offer.getGameId(), offer.getStore(), offer.getPrice(), offer.getUrl());
    }
}
