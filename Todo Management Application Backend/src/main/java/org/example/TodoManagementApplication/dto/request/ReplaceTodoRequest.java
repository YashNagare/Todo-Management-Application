package org.example.TodoManagementApplication.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.example.TodoManagementApplication.enums.TodoPriority;
import org.example.TodoManagementApplication.enums.TodoStatus;

import java.time.LocalDate;

public record ReplaceTodoRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 2000) String description,
        @NotNull TodoStatus status,
        @NotNull TodoPriority priority,
        LocalDate dueDate
) {
}
