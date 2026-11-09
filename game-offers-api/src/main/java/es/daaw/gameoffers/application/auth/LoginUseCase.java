package es.daaw.gameoffers.application.auth;

public class LoginUseCase {

    private final CredentialsVerifier verifier;
    private final TokenGenerator tokens;

    public LoginUseCase(CredentialsVerifier verifier, TokenGenerator tokens) {
        this.verifier = verifier;
        this.tokens = tokens;
    }

    public String execute(String username, String password) {
        if (!verifier.verify(username, password)) throw new InvalidCredentialsException();
        return tokens.generate(username);
    }
}
