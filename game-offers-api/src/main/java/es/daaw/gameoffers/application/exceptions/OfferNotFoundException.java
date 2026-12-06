package es.daaw.gameoffers.application.exceptions;

public class OfferNotFoundException extends RuntimeException {
    public OfferNotFoundException(String id) {
        super("No existe la oferta " + id);
    }
}
