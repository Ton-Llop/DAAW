package es.daaw.gameoffers.domain.repositories;

import es.daaw.gameoffers.domain.entities.GameOffer;

import java.util.List;
import java.util.Optional;

/** Puerto de persistencia definido por el dominio; lo implementa la infraestructura. */
public interface GameOfferRepository {
    List<GameOffer> findByGameId(String gameId);
    Optional<GameOffer> findById(String id);
    GameOffer save(GameOffer offer);
    void deleteById(String id);
}
