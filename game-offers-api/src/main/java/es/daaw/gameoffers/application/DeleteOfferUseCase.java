package es.daaw.gameoffers.application;

import es.daaw.gameoffers.domain.GameOfferRepository;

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
