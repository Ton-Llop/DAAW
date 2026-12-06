package es.daaw.gameoffers.domain.entities;

import es.daaw.gameoffers.domain.exceptions.InvalidOfferException;

import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;

class GameOfferTest {

    private static final BigDecimal PRICE = new BigDecimal("9.99");

    @Test
    void precioCeroEsValido() {
        assertThatNoException().isThrownBy(() -> GameOffer.create("g", "Steam", BigDecimal.ZERO, "https://a.com"));
    }

    @Test
    void reglasDeDominio() {
        assertThatThrownBy(() -> GameOffer.create("g", "Steam", new BigDecimal("-0.01"), "https://a.com"))
                .isInstanceOf(InvalidOfferException.class);
        assertThatThrownBy(() -> GameOffer.create(" ", "Steam", PRICE, "https://a.com"))
                .isInstanceOf(InvalidOfferException.class);
        assertThatThrownBy(() -> GameOffer.create("g", "", PRICE, "https://a.com"))
                .isInstanceOf(InvalidOfferException.class);
        assertThatThrownBy(() -> GameOffer.create("g", "Steam", null, "https://a.com"))
                .isInstanceOf(InvalidOfferException.class);
        assertThatThrownBy(() -> GameOffer.create("g", "Steam", PRICE, "ftp://a.com"))
                .isInstanceOf(InvalidOfferException.class);
        assertThatThrownBy(() -> GameOffer.create("g", "Steam", new BigDecimal("1.999"), "https://a.com"))
                .isInstanceOf(InvalidOfferException.class);
    }
}
