package es.daaw.gameoffers.application;

import es.daaw.gameoffers.domain.GameOffer;
import es.daaw.gameoffers.domain.GameOfferRepository;

public class CreateOfferUseCase {

    private final GameOfferRepository repository;

    public CreateOfferUseCase(GameOfferRepository repository) {
        this.repository = repository;
    }

    /** Lanza InvalidOfferException (y no guarda nada) si los datos no son válidos. */
    public GameOffer execute(OfferCommand cmd) {
        GameOffer offer = GameOffer.create(cmd.gameId(), cmd.store(), cmd.price(), cmd.url());
        return repository.save(offer);
    }
}
