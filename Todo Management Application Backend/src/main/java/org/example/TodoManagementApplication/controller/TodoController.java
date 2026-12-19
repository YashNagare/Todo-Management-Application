package org.example.TodoManagementApplication.controller;

import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.example.TodoManagementApplication.dto.request.ReplaceTodoRequest;
import org.example.TodoManagementApplication.dto.request.TodoRequest;
import org.example.TodoManagementApplication.dto.response.TodoPageResponse;
import org.example.TodoManagementApplication.dto.response.TodoResponse;
import org.example.TodoManagementApplication.service.TodoService;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/todos")
@SecurityRequirement(name = "bearerAuth")
public class TodoController {

    private final TodoService todoService;

    public TodoController(TodoService todoService) {
        this.todoService = todoService;
    }

    @PostMapping
    public ResponseEntity<TodoResponse> create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody TodoRequest request
    ) {
        TodoResponse todo = todoService.create(userId(jwt), request);
        return ResponseEntity.created(URI.create("/api/v1/todos/" + todo.id())).body(todo);
    }

    @GetMapping
    public TodoPageResponse list(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") Sort.Direction sortDir
    ) {
        return todoService.list(userId(jwt), page, size, sortBy, sortDir);
    }

    @GetMapping("/{id}")
    public TodoResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        return todoService.get(userId(jwt), id);
    }

    @PutMapping("/{id}")
    public TodoResponse replace(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID id,
            @Valid @RequestBody ReplaceTodoRequest request
    ) {
        return todoService.replace(userId(jwt), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
        todoService.delete(userId(jwt), id);
        return ResponseEntity.noContent().build();
    }

    private UUID userId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }
}
