package es.daaw.gameoffers.application.usecases;

import es.daaw.gameoffers.application.dto.OfferRequest;
import es.daaw.gameoffers.application.dto.OfferResponse;
import es.daaw.gameoffers.application.exceptions.OfferNotFoundException;
import es.daaw.gameoffers.domain.exceptions.InvalidOfferException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class OfferUseCasesTest {

    private InMemoryGameOfferRepository repo;
    private CreateOfferUseCase create;
    private GetOffersByGameUseCase getByGame;

    @BeforeEach
    void setUp() {
        repo = new InMemoryGameOfferRepository();
        create = new CreateOfferUseCase(repo);
        getByGame = new GetOffersByGameUseCase(repo);
    }

    @Test
    void creaOfertaConDatosValidos() {
        OfferResponse saved = create.execute(
                new OfferRequest("game-1", "Steam", new BigDecimal("19.99"), "https://store.steampowered.com/app/1"));

        assertThat(saved.id()).isNotNull();
        assertThat(saved.store()).isEqualTo("Steam");
        assertThat(saved.price()).isEqualByComparingTo("19.99");
        assertThat(repo.data).hasSize(1);
    }

    @Test
    void noCreaOfertaConPrecioNegativo() {
        OfferRequest request = new OfferRequest("game-1", "Steam", new BigDecimal("-5"), "https://example.com");

        assertThatThrownBy(() -> create.execute(request))
                .isInstanceOf(InvalidOfferException.class)
                .hasMessageContaining("negativo");
        assertThat(repo.data).isEmpty();
    }

    @Test
    void consultaPorJuegoDevuelveSoloSusOfertas() {
        create.execute(new OfferRequest("game-1", "Steam", new BigDecimal("10"), "https://a.com"));
        create.execute(new OfferRequest("game-2", "GOG", new BigDecimal("12"), "https://b.com"));
        create.execute(new OfferRequest("game-1", "Epic", new BigDecimal("9.5"), "https://c.com"));

        List<OfferResponse> offers = getByGame.execute("game-1");

        assertThat(offers).hasSize(2).allMatch(o -> o.gameId().equals("game-1"));
        assertThat(offers).extracting(OfferResponse::store).containsExactlyInAnyOrder("Steam", "Epic");
    }

    @Test
    void actualizarOfertaInexistenteFalla() {
        UpdateOfferUseCase update = new UpdateOfferUseCase(repo);
        OfferRequest request = new OfferRequest("game-1", "Steam", BigDecimal.ONE, "https://a.com");

        assertThatThrownBy(() -> update.execute("no-existe", request)).isInstanceOf(OfferNotFoundException.class);
    }

    @Test
    void consultaPorIdDevuelveLaOfertaCreadaOFallaSiNoExiste() {
        GetOfferByIdUseCase getById = new GetOfferByIdUseCase(repo);
        OfferResponse saved = create.execute(
                new OfferRequest("game-1", "Steam", new BigDecimal("10"), "https://a.com"));

        assertThat(getById.execute(saved.id())).isEqualTo(saved);
        assertThatThrownBy(() -> getById.execute("no-existe")).isInstanceOf(OfferNotFoundException.class);
    }
}
