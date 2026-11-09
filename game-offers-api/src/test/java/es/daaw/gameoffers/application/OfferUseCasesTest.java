package es.daaw.gameoffers.application;

import es.daaw.gameoffers.domain.GameOffer;
import es.daaw.gameoffers.domain.InvalidOfferException;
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
        GameOffer saved = create.execute(
                new OfferCommand("game-1", "Steam", new BigDecimal("19.99"), "https://store.steampowered.com/app/1"));

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getStore()).isEqualTo("Steam");
        assertThat(saved.getPrice()).isEqualByComparingTo("19.99");
        assertThat(repo.data).hasSize(1);
    }

    @Test
    void noCreaOfertaConPrecioNegativo() {
        OfferCommand cmd = new OfferCommand("game-1", "Steam", new BigDecimal("-5"), "https://example.com");

        assertThatThrownBy(() -> create.execute(cmd))
                .isInstanceOf(InvalidOfferException.class)
                .hasMessageContaining("negativo");
        assertThat(repo.data).isEmpty();
    }

    @Test
    void consultaPorJuegoDevuelveSoloSusOfertas() {
        create.execute(new OfferCommand("game-1", "Steam", new BigDecimal("10"), "https://a.com"));
        create.execute(new OfferCommand("game-2", "GOG", new BigDecimal("12"), "https://b.com"));
        create.execute(new OfferCommand("game-1", "Epic", new BigDecimal("9.5"), "https://c.com"));

        List<GameOffer> offers = getByGame.execute("game-1");

        assertThat(offers).hasSize(2).allMatch(o -> o.getGameId().equals("game-1"));
        assertThat(offers).extracting(GameOffer::getStore).containsExactlyInAnyOrder("Steam", "Epic");
    }

    @Test
    void actualizarOfertaInexistenteFalla() {
        UpdateOfferUseCase update = new UpdateOfferUseCase(repo);
        OfferCommand cmd = new OfferCommand("game-1", "Steam", BigDecimal.ONE, "https://a.com");

        assertThatThrownBy(() -> update.execute("no-existe", cmd)).isInstanceOf(OfferNotFoundException.class);
    }
}
