package org.example.TodoManagementApplication.exception;

import java.util.UUID;

public class TodoNotFoundException extends RuntimeException {

    public TodoNotFoundException(UUID todoId) {
        super("Todo %s was not found".formatted(todoId));
    }
}
