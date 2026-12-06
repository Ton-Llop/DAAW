package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.application.dto.OfferResponse;
import es.daaw.gameoffers.application.exceptions.OfferNotFoundException;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;

public class GetOfferByIdUseCase {

    private final GameOfferRepository repository;

    public GetOfferByIdUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    public OfferResponse execute(String id) {
        return repository.findById(id)
                .map(OfferResponse::from)
                .orElseThrow(() -> new OfferNotFoundException(id));
    }
}
