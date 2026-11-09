package es.daaw.gameoffers.presentation;

import es.daaw.gameoffers.application.OfferNotFoundException;
import es.daaw.gameoffers.application.auth.InvalidCredentialsException;
import es.daaw.gameoffers.domain.InvalidOfferException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

/** Traduce las excepciones de dominio/aplicación a respuestas HTTP. */
@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(InvalidOfferException.class)
    public ResponseEntity<Map<String, String>> invalid(InvalidOfferException e) {
        return error(HttpStatus.BAD_REQUEST, e.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> badJson(HttpMessageNotReadableException e) {
        return error(HttpStatus.BAD_REQUEST, "JSON mal formado");
    }

    @ExceptionHandler(OfferNotFoundException.class)
    public ResponseEntity<Map<String, String>> notFound(OfferNotFoundException e) {
        return error(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<Map<String, String>> unauthorized(InvalidCredentialsException e) {
        return error(HttpStatus.UNAUTHORIZED, e.getMessage());
    }

    private static ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("error", message));
    }
}
