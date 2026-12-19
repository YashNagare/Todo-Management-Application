package org.example.TodoManagementApplication.exception;

public class InvalidTodoQueryException extends RuntimeException {

    public InvalidTodoQueryException(String message) {
        super(message);
    }
}
