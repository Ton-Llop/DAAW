package es.daaw.gameoffers.application.auth;

/** Puerto: comprueba usuario/contraseña. Lo implementa la infraestructura (Spring Security). */
public interface CredentialsVerifier {
    boolean verify(String username, String password);
}
