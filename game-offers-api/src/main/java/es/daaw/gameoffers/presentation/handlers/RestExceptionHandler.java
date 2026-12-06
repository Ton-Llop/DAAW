package es.daaw.gameoffers.presentation.handlers;

import es.daaw.gameoffers.application.exceptions.InvalidCredentialsException;
import es.daaw.gameoffers.application.exceptions.OfferNotFoundException;
import es.daaw.gameoffers.domain.exceptions.InvalidOfferException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;
import java.util.stream.Collectors;

/** Manejador global: traduce las excepciones de dominio/aplicación a respuestas HTTP. */
@RestControllerAdvice
public class RestExceptionHandler {

    @ExceptionHandler(InvalidOfferException.class)
    public ResponseEntity<Map<String, String>> handleInvalidOffer(InvalidOfferException ex) {
        return error(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidationErrors(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining("; "));
        return error(HttpStatus.BAD_REQUEST, message);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleBadJson(HttpMessageNotReadableException ex) {
        return error(HttpStatus.BAD_REQUEST, "JSON mal formado");
    }

    @ExceptionHandler(OfferNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleOfferNotFound(OfferNotFoundException ex) {
        return error(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<Map<String, String>> handleInvalidCredentials(InvalidCredentialsException ex) {
        return error(HttpStatus.UNAUTHORIZED, ex.getMessage());
    }

    private static ResponseEntity<Map<String, String>> error(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(Map.of("error", message));
    }
}
