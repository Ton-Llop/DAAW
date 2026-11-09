package es.daaw.gameoffers.infrastructure.config;

import es.daaw.gameoffers.application.CreateOfferUseCase;
import es.daaw.gameoffers.application.DeleteOfferUseCase;
import es.daaw.gameoffers.application.GetOffersByGameUseCase;
import es.daaw.gameoffers.application.UpdateOfferUseCase;
import es.daaw.gameoffers.application.auth.CredentialsVerifier;
import es.daaw.gameoffers.application.auth.LoginUseCase;
import es.daaw.gameoffers.application.auth.TokenGenerator;
import es.daaw.gameoffers.domain.GameOfferRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Registra los casos de uso como beans. Así las capas application y domain
 * quedan en Java puro, sin anotaciones de Spring.
 */
@Configuration
public class UseCaseConfig {

    @Bean
    GetOffersByGameUseCase getOffersByGameUseCase(GameOfferRepository repo) {
        return new GetOffersByGameUseCase(repo);
    }

    @Bean
    CreateOfferUseCase createOfferUseCase(GameOfferRepository repo) {
        return new CreateOfferUseCase(repo);
    }

    @Bean
    UpdateOfferUseCase updateOfferUseCase(GameOfferRepository repo) {
        return new UpdateOfferUseCase(repo);
    }

    @Bean
    DeleteOfferUseCase deleteOfferUseCase(GameOfferRepository repo) {
        return new DeleteOfferUseCase(repo);
    }

    @Bean
    LoginUseCase loginUseCase(CredentialsVerifier verifier, TokenGenerator tokens) {
        return new LoginUseCase(verifier, tokens);
    }
}
