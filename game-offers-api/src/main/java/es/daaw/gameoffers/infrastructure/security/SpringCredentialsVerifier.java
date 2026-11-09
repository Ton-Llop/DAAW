package es.daaw.gameoffers.infrastructure.security;

import es.daaw.gameoffers.application.auth.CredentialsVerifier;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class SpringCredentialsVerifier implements CredentialsVerifier {

    private final UserDetailsService users;
    private final PasswordEncoder encoder;

    public SpringCredentialsVerifier(UserDetailsService users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Override
    public boolean verify(String username, String password) {
        if (username == null || password == null) return false;
        try {
            return encoder.matches(password, users.loadUserByUsername(username).getPassword());
        } catch (UsernameNotFoundException e) {
            return false;
        }
    }
}
