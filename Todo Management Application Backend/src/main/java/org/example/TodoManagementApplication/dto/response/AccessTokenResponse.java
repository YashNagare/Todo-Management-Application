package org.example.TodoManagementApplication.dto.response;

public record AccessTokenResponse(String accessToken, String tokenType, long expiresIn) {
}
