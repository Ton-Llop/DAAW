package es.daaw.gameoffers.application.authentication;

/** Puerto: genera y lee los tokens (JWT). La implementación está en la infraestructura. */
public interface TokenProvider {
    String generate(String username, String role);
    String getSubject(String token);
    String getRole(String token);
}
