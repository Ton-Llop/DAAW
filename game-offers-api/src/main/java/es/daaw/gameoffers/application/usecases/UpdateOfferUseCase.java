package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.application.dto.OfferRequest;
import es.daaw.gameoffers.application.dto.OfferResponse;
import es.daaw.gameoffers.application.exceptions.OfferNotFoundException;
import es.daaw.gameoffers.domain.entities.GameOffer;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;

public class UpdateOfferUseCase {

    private final GameOfferRepository repository;

    public UpdateOfferUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    public OfferResponse execute(String id, OfferRequest request) {
        GameOffer current = repository.findById(id).orElseThrow(() -> new OfferNotFoundException(id));
        GameOffer updated = current.update(request.gameId(), request.store(), request.price(), request.url());
        return OfferResponse.from(repository.save(updated));
    }
}
