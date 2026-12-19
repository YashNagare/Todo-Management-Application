package org.example.TodoManagementApplication.dto.response;

import java.time.Instant;
import java.util.UUID;

public record RegisteredUserResponse(UUID id, String name, String email, Instant createdAt) {
}
