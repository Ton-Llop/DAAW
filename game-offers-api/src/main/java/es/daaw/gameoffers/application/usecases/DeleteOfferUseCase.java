package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.application.exceptions.OfferNotFoundException;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;

public class DeleteOfferUseCase {

    private final GameOfferRepository repository;

    public DeleteOfferUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    public void execute(String id) {
        repository.findById(id).orElseThrow(() -> new OfferNotFoundException(id));
        repository.deleteById(id);
    }
}
