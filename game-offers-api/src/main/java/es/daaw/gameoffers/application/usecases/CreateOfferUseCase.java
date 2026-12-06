package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.application.dto.OfferRequest;
import es.daaw.gameoffers.application.dto.OfferResponse;
import es.daaw.gameoffers.domain.entities.GameOffer;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;

public class CreateOfferUseCase {

    private final GameOfferRepository repository;

    public CreateOfferUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    /** Lanza InvalidOfferException (y no guarda nada) si los datos no son válidos. */
    public OfferResponse execute(OfferRequest request) {
        GameOffer offer = GameOffer.create(request.gameId(), request.store(), request.price(), request.url());
        return OfferResponse.from(repository.save(offer));
    }
}
