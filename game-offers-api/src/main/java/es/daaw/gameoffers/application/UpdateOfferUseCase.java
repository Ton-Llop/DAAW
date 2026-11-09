package es.daaw.gameoffers.application;

import es.daaw.gameoffers.domain.GameOffer;
import es.daaw.gameoffers.domain.GameOfferRepository;

public class UpdateOfferUseCase {

    private final GameOfferRepository repository;

    public UpdateOfferUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    public GameOffer execute(String id, OfferCommand cmd) {
        GameOffer current = repository.findById(id).orElseThrow(() -> new OfferNotFoundException(id));
        return repository.save(current.update(cmd.gameId(), cmd.store(), cmd.price(), cmd.url()));
    }
}
