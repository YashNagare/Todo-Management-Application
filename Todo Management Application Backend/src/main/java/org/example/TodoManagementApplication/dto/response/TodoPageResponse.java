package org.example.TodoManagementApplication.dto.response;

import java.util.List;

public record TodoPageResponse(
        List<TodoResponse> content,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
}
