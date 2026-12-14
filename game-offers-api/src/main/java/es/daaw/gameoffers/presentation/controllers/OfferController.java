package es.daaw.gameoffers.presentation.controllers;

import es.daaw.gameoffers.application.dto.OfferRequest;
import es.daaw.gameoffers.application.dto.OfferResponse;
import es.daaw.gameoffers.application.usecases.CreateOfferUseCase;
import es.daaw.gameoffers.application.usecases.DeleteOfferUseCase;
import es.daaw.gameoffers.application.usecases.GetOfferByIdUseCase;
import es.daaw.gameoffers.application.usecases.GetOffersByGameUseCase;
import es.daaw.gameoffers.application.usecases.UpdateOfferUseCase;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final GetOffersByGameUseCase getOffersByGameUseCase;
    private final GetOfferByIdUseCase getOfferByIdUseCase;
    private final CreateOfferUseCase createOfferUseCase;
    private final UpdateOfferUseCase updateOfferUseCase;
    private final DeleteOfferUseCase deleteOfferUseCase;

    public OfferController(GetOffersByGameUseCase getOffersByGameUseCase, GetOfferByIdUseCase getOfferByIdUseCase,
                           CreateOfferUseCase createOfferUseCase, UpdateOfferUseCase updateOfferUseCase,
                           DeleteOfferUseCase deleteOfferUseCase) {
        this.getOffersByGameUseCase = getOffersByGameUseCase;
        this.getOfferByIdUseCase = getOfferByIdUseCase;
        this.createOfferUseCase = createOfferUseCase;
        this.updateOfferUseCase = updateOfferUseCase;
        this.deleteOfferUseCase = deleteOfferUseCase;
    }

    @GetMapping("/game/{gameId}")
    public List<OfferResponse> findByGame(@PathVariable String gameId) {
        return getOffersByGameUseCase.execute(gameId);
    }

    
    @GetMapping("/games/{gameId}")
    public List<OfferResponse> findByGames(@PathVariable String gameId) {
        return getOffersByGameUseCase.execute(gameId);
    }

    // Recurso al que apunta la cabecera Location del 201 de POST.
    @GetMapping("/{id}")
    public OfferResponse findById(@PathVariable String id) {
        return getOfferByIdUseCase.execute(id);
    }

    @PostMapping
    public ResponseEntity<OfferResponse> create(@Valid @RequestBody OfferRequest request,
                                                UriComponentsBuilder uriBuilder) {
        OfferResponse savedOffer = createOfferUseCase.execute(request);
        URI location = uriBuilder.path("/api/offers/{id}").buildAndExpand(savedOffer.id()).toUri();
        return ResponseEntity.created(location).body(savedOffer);
    }

    @PutMapping("/{id}")
    public OfferResponse update(@PathVariable String id, @Valid @RequestBody OfferRequest request) {
        return updateOfferUseCase.execute(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        deleteOfferUseCase.execute(id);
        return ResponseEntity.noContent().build();
    }
}
