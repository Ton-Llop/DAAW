package es.daaw.gameoffers.domain;

/** Se lanza cuando una oferta viola alguna regla de dominio. */
public class InvalidOfferException extends RuntimeException {
    public InvalidOfferException(String message) {
        super(message);
    }
}
