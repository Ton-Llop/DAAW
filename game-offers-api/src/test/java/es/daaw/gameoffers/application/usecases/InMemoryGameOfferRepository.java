package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.domain.entities.GameOffer;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Implementación en memoria del puerto: permite probar los casos de uso sin MongoDB,
 * así los tests corren en Jenkins sin infraestructura externa.
 */
class InMemoryGameOfferRepository implements GameOfferRepository {

    final Map<String, GameOffer> data = new LinkedHashMap<>();

    @Override
    public List<GameOffer> findByGameId(String gameId) {
        return new ArrayList<>(data.values().stream().filter(o -> o.getGameId().equals(gameId)).toList());
    }

    @Override
    public Optional<GameOffer> findById(String id) {
        return Optional.ofNullable(data.get(id));
    }

    @Override
    public GameOffer save(GameOffer o) {
        String id = o.getId() != null ? o.getId() : UUID.randomUUID().toString();
        GameOffer saved = new GameOffer(id, o.getGameId(), o.getStore(), o.getPrice(), o.getUrl());
        data.put(id, saved);
        return saved;
    }

    @Override
    public void deleteById(String id) {
        data.remove(id);
    }
}
