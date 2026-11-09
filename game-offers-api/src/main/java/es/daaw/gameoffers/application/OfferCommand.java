package es.daaw.gameoffers.application;

import java.math.BigDecimal;

/** Datos de entrada para crear o modificar una oferta. */
public record OfferCommand(String gameId, String store, BigDecimal price, String url) {
}
