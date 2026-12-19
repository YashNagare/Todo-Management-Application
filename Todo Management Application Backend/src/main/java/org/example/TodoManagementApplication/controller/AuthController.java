package org.example.TodoManagementApplication.controller;

import jakarta.validation.Valid;
import org.example.TodoManagementApplication.service.AuthService;
import org.example.TodoManagementApplication.dto.request.LoginRequest;
import org.example.TodoManagementApplication.dto.request.RegisterRequest;
import org.example.TodoManagementApplication.dto.response.AccessTokenResponse;
import org.example.TodoManagementApplication.dto.response.RegisteredUserResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegisteredUserResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public AccessTokenResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }
}
