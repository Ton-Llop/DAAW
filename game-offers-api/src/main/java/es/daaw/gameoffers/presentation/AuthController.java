package es.daaw.gameoffers.presentation;

import es.daaw.gameoffers.application.auth.LoginUseCase;
import es.daaw.gameoffers.presentation.dto.LoginRequest;
import es.daaw.gameoffers.presentation.dto.TokenResponse;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final LoginUseCase login;

    public AuthController(LoginUseCase login) {
        this.login = login;
    }

    @PostMapping("/login")
    public TokenResponse login(@RequestBody LoginRequest body) {
        return TokenResponse.bearer(login.execute(body.username(), body.password()));
    }
}
