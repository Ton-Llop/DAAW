package es.daaw.gameoffers.application.auth;

/** Puerto: genera un token (JWT) para un usuario autenticado. */
public interface TokenGenerator {
    String generate(String username);
}
