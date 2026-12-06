package es.daaw.gameoffers.infrastructure.config;

import es.daaw.gameoffers.application.authentication.CredentialsVerifier;
import es.daaw.gameoffers.application.authentication.TokenProvider;
import es.daaw.gameoffers.application.usecases.CreateOfferUseCase;
import es.daaw.gameoffers.application.usecases.DeleteOfferUseCase;
import es.daaw.gameoffers.application.usecases.GetOfferByIdUseCase;
import es.daaw.gameoffers.application.usecases.GetOffersByGameUseCase;
import es.daaw.gameoffers.application.usecases.LoginUseCase;
import es.daaw.gameoffers.application.usecases.UpdateOfferUseCase;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Registra los casos de uso como beans (@Bean actúa como factory). Así las capas
 * application y domain quedan en Java puro, sin anotaciones de Spring.
 */
@Configuration
public class UseCaseConfig {

    @Bean
    GetOffersByGameUseCase getOffersByGameUseCase(GameOfferRepository repository) {
        return new GetOffersByGameUseCase(repository);
    }

    @Bean
    GetOfferByIdUseCase getOfferByIdUseCase(GameOfferRepository repository) {
        return new GetOfferByIdUseCase(repository);
    }

    @Bean
    CreateOfferUseCase createOfferUseCase(GameOfferRepository repository) {
        return new CreateOfferUseCase(repository);
    }

    @Bean
    UpdateOfferUseCase updateOfferUseCase(GameOfferRepository repository) {
        return new UpdateOfferUseCase(repository);
    }

    @Bean
    DeleteOfferUseCase deleteOfferUseCase(GameOfferRepository repository) {
        return new DeleteOfferUseCase(repository);
    }

    @Bean
    LoginUseCase loginUseCase(CredentialsVerifier credentialsVerifier, TokenProvider tokenProvider) {
        return new LoginUseCase(credentialsVerifier, tokenProvider);
    }
}
