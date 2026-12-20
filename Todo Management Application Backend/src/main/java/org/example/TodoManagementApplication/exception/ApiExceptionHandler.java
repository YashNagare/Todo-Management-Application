package org.example.TodoManagementApplication.exception;

import jakarta.persistence.EntityNotFoundException;
import org.example.TodoManagementApplication.exception.EmailAlreadyRegisteredException;
import org.example.TodoManagementApplication.exception.InvalidTodoQueryException;
import org.example.TodoManagementApplication.exception.TodoNotFoundException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(EmailAlreadyRegisteredException.class)
    public ResponseEntity<ProblemDetail> handleEmailAlreadyRegistered(EmailAlreadyRegisteredException exception) {
        logger.warn("Registration request rejected: email is already registered");
        return problem(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> handleDataIntegrityViolation() {
        logger.warn("Request rejected because it conflicts with stored data");
        return problem(HttpStatus.CONFLICT, "The request conflicts with an existing record");
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ProblemDetail> handleBadCredentials() {
        logger.warn("Authentication request rejected: invalid credentials");
        return problem(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    @ExceptionHandler({TodoNotFoundException.class, EntityNotFoundException.class})
    public ResponseEntity<ProblemDetail> handleNotFound(RuntimeException exception) {
        logger.warn("Requested resource was not found: {}", exception.getClass().getSimpleName());
        return problem(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(InvalidTodoQueryException.class)
    public ResponseEntity<ProblemDetail> handleInvalidTodoQuery(InvalidTodoQueryException exception) {
        logger.warn("Todo query rejected");
        return problem(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ProblemDetail> handleUnexpectedException(Exception exception) {
        if (exception instanceof ErrorResponse errorResponse) {
            if (errorResponse.getStatusCode().is4xxClientError()) {
                logger.warn("Request rejected: exceptionType={}", exception.getClass().getSimpleName());
            } else {
                logger.error("Application request failed: exceptionType={}", exception.getClass().getSimpleName(), exception);
            }
            return ResponseEntity.status(errorResponse.getStatusCode()).body(errorResponse.getBody());
        }

        logger.error("Unexpected application error", exception);
        return problem(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred");
    }

    private ResponseEntity<ProblemDetail> problem(HttpStatus status, String detail) {
        return ResponseEntity.status(status).body(ProblemDetail.forStatusAndDetail(status, detail));
    }
}
