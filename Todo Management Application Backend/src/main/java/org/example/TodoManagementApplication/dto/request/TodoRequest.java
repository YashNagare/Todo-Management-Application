package org.example.TodoManagementApplication.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.example.TodoManagementApplication.enums.TodoPriority;
import org.example.TodoManagementApplication.enums.TodoStatus;

import java.time.LocalDate;

public record TodoRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 2000) String description,
        TodoStatus status,
        TodoPriority priority,
        LocalDate dueDate
) {
}
