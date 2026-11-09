package es.daaw.gameoffers.presentation.dto;

import es.daaw.gameoffers.domain.GameOffer;

import java.math.BigDecimal;

public record OfferResponse(String id, String gameId, String store, BigDecimal price, String url) {

    public static OfferResponse from(GameOffer o) {
        return new OfferResponse(o.getId(), o.getGameId(), o.getStore(), o.getPrice(), o.getUrl());
    }
}
