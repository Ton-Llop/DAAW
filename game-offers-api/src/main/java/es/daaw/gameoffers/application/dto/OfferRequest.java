package es.daaw.gameoffers.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

/**
 * Cuerpo JSON de POST/PUT. Aquí se valida el formato de la petición (contrato de la API);
 * las reglas de negocio (precio no negativo, URL http(s)...) las garantiza la entidad GameOffer.
 */
public record OfferRequest(
        @NotBlank String gameId,
        @NotBlank String store,
        @NotNull BigDecimal price,
        @NotBlank String url
) {
}
