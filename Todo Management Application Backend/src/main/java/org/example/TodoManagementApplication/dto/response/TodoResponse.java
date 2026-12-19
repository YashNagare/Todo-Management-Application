package org.example.TodoManagementApplication.dto.response;

import org.example.TodoManagementApplication.enums.TodoPriority;
import org.example.TodoManagementApplication.enums.TodoStatus;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TodoResponse(
        UUID id,
        String title,
        String description,
        TodoStatus status,
        TodoPriority priority,
        LocalDate dueDate,
        Instant createdAt,
        Instant updatedAt
) {
}
