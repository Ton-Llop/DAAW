package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.application.authentication.CredentialsVerifier;
import es.daaw.gameoffers.application.authentication.TokenProvider;
import es.daaw.gameoffers.application.dto.LoginRequest;
import es.daaw.gameoffers.application.dto.LoginResponse;
import es.daaw.gameoffers.application.exceptions.InvalidCredentialsException;

public class LoginUseCase {

    private final CredentialsVerifier credentialsVerifier;
    private final TokenProvider tokenProvider;

    public LoginUseCase(CredentialsVerifier credentialsVerifier, TokenProvider tokenProvider) {
        this.credentialsVerifier = credentialsVerifier;
        this.tokenProvider = tokenProvider;
    }

    public LoginResponse execute(LoginRequest request) {
        String role = credentialsVerifier.verify(request.username(), request.password())
                .orElseThrow(InvalidCredentialsException::new);
        return LoginResponse.bearer(tokenProvider.generate(request.username(), role));
    }
}
