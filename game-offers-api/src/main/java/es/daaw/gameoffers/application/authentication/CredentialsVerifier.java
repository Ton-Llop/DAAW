package es.daaw.gameoffers.application.authentication;

import java.util.Optional;

/**
 * Puerto: comprueba usuario/contraseña. Lo implementa la infraestructura (Spring Security).
 * Devuelve el rol del usuario si las credenciales son correctas, vacío si no.
 */
public interface CredentialsVerifier {
    Optional<String> verify(String username, String password);
}
