package es.daaw.gameoffers.infrastructure.persistence;

import es.daaw.gameoffers.domain.entities.GameOffer;
import es.daaw.gameoffers.domain.repositories.GameOfferRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/** Adaptador: implementa el puerto del dominio usando Spring Data MongoDB. */
@Repository
public class MongoGameOfferRepository implements GameOfferRepository {

    private final SpringDataOfferRepository mongo;

    public MongoGameOfferRepository(SpringDataOfferRepository mongo) {
        this.mongo = mongo;
    }

    @Override
    public List<GameOffer> findByGameId(String gameId) {
        return mongo.findByGameId(gameId).stream().map(MongoGameOfferRepository::toDomain).toList();
    }

    @Override
    public Optional<GameOffer> findById(String id) {
        return mongo.findById(id).map(MongoGameOfferRepository::toDomain);
    }

    @Override
    public GameOffer save(GameOffer offer) {
        OfferDocument doc = new OfferDocument(
                offer.getId(), offer.getGameId(), offer.getStore(), offer.getPrice(), offer.getUrl());
        return toDomain(mongo.save(doc));
    }

    @Override
    public void deleteById(String id) {
        mongo.deleteById(id);
    }

    private static GameOffer toDomain(OfferDocument d) {
        return new GameOffer(d.getId(), d.getGameId(), d.getStore(), d.getPrice(), d.getUrl());
    }
}
