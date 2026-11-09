package es.daaw.gameoffers.presentation;

import es.daaw.gameoffers.application.CreateOfferUseCase;
import es.daaw.gameoffers.application.DeleteOfferUseCase;
import es.daaw.gameoffers.application.GetOffersByGameUseCase;
import es.daaw.gameoffers.application.UpdateOfferUseCase;
import es.daaw.gameoffers.presentation.dto.OfferRequest;
import es.daaw.gameoffers.presentation.dto.OfferResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final GetOffersByGameUseCase getByGame;
    private final CreateOfferUseCase create;
    private final UpdateOfferUseCase update;
    private final DeleteOfferUseCase delete;

    public OfferController(GetOffersByGameUseCase getByGame, CreateOfferUseCase create,
                           UpdateOfferUseCase update, DeleteOfferUseCase delete) {
        this.getByGame = getByGame;
        this.create = create;
        this.update = update;
        this.delete = delete;
    }

    @GetMapping("/game/{gameId}")
    public List<OfferResponse> byGame(@PathVariable String gameId) {
        return getByGame.execute(gameId).stream().map(OfferResponse::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OfferResponse create(@RequestBody OfferRequest body) {
        return OfferResponse.from(create.execute(body.toCommand()));
    }

    @PutMapping("/{id}")
    public OfferResponse update(@PathVariable String id, @RequestBody OfferRequest body) {
        return OfferResponse.from(update.execute(id, body.toCommand()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        delete.execute(id);
    }
}
