package es.daaw.gameoffers.infrastructure.persistence;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

/** Spring Data genera la implementación a partir del nombre de los métodos. */
public interface SpringDataOfferRepository extends MongoRepository<OfferDocument, String> {
    List<OfferDocument> findByGameId(String gameId);
}
