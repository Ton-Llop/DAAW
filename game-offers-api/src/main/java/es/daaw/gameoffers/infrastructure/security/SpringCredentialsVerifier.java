package es.daaw.gameoffers.infrastructure.security;

import es.daaw.gameoffers.application.authentication.CredentialsVerifier;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class SpringCredentialsVerifier implements CredentialsVerifier {

    private final UserDetailsService users;
    private final PasswordEncoder encoder;

    public SpringCredentialsVerifier(UserDetailsService users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Override
    public Optional<String> verify(String username, String password) {
        if (username == null || password == null) return Optional.empty();
        try {
            UserDetails user = users.loadUserByUsername(username);
            if (!encoder.matches(password, user.getPassword())) return Optional.empty();
            // Spring guarda los roles como "ROLE_ADMIN"; en el token va solo "ADMIN".
            return user.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .map(authority -> authority.replaceFirst("^ROLE_", ""))
                    .findFirst();
        } catch (UsernameNotFoundException e) {
            return Optional.empty();
        }
    }
}
