package es.daaw.gameoffers.application;

import es.daaw.gameoffers.domain.GameOffer;
import es.daaw.gameoffers.domain.GameOfferRepository;

import java.util.List;

public class GetOffersByGameUseCase {

    private final GameOfferRepository repository;

    public GetOffersByGameUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    public List<GameOffer> execute(String gameId) {
        return repository.findByGameId(gameId);
    }
}
