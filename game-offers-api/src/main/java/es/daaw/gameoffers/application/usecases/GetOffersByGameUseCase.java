package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.application.dto.OfferResponse;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;

import java.util.List;

public class GetOffersByGameUseCase {

    private final GameOfferRepository repository;

    public GetOffersByGameUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    public List<OfferResponse> execute(String gameId) {
        return repository.findByGameId(gameId).stream().map(OfferResponse::from).toList();
    }
}
