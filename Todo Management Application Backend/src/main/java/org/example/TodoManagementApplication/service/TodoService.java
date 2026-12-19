package org.example.TodoManagementApplication.service;

import jakarta.persistence.EntityNotFoundException;
import org.example.TodoManagementApplication.dto.request.ReplaceTodoRequest;
import org.example.TodoManagementApplication.dto.request.TodoRequest;
import org.example.TodoManagementApplication.dto.response.TodoPageResponse;
import org.example.TodoManagementApplication.dto.response.TodoResponse;
import org.example.TodoManagementApplication.entity.Todo;
import org.example.TodoManagementApplication.enums.TodoPriority;
import org.example.TodoManagementApplication.enums.TodoStatus;
import org.example.TodoManagementApplication.exception.InvalidTodoQueryException;
import org.example.TodoManagementApplication.exception.TodoNotFoundException;
import org.example.TodoManagementApplication.repository.TodoRepository;
import org.example.TodoManagementApplication.entity.User;
import org.example.TodoManagementApplication.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.UUID;

@Service
public class TodoService {

    private static final Set<String> SORTABLE_FIELDS =
            Set.of("createdAt", "updatedAt", "dueDate", "title", "status", "priority");

    private final TodoRepository todoRepository;
    private final UserRepository userRepository;

    public TodoService(TodoRepository todoRepository, UserRepository userRepository) {
        this.todoRepository = todoRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public TodoResponse create(UUID userId, TodoRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("Authenticated user was not found"));
        Todo todo = new Todo(
                user,
                request.title().trim(),
                normalizeDescription(request.description()),
                request.status() == null ? TodoStatus.TODO : request.status(),
                request.priority() == null ? TodoPriority.MEDIUM : request.priority(),
                request.dueDate()
        );
        return toResponse(todoRepository.save(todo));
    }

    @Transactional(readOnly = true)
    public TodoPageResponse list(
            UUID userId,
            int page,
            int size,
            String sortBy,
            Sort.Direction sortDirection
    ) {
        if (page < 0) {
            throw new InvalidTodoQueryException("page must be zero or greater");
        }
        if (size < 1 || size > 100) {
            throw new InvalidTodoQueryException("size must be between 1 and 100");
        }
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new InvalidTodoQueryException("sortBy must be one of " + SORTABLE_FIELDS);
        }

        Page<Todo> todos = todoRepository.findAllByUser_Id(
                userId,
                PageRequest.of(page, size, Sort.by(sortDirection, sortBy))
        );
        return new TodoPageResponse(
                todos.getContent().stream().map(this::toResponse).toList(),
                todos.getNumber(),
                todos.getSize(),
                todos.getTotalElements(),
                todos.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public TodoResponse get(UUID userId, UUID todoId) {
        return toResponse(findOwnedTodo(userId, todoId));
    }

    @Transactional
    public TodoResponse replace(UUID userId, UUID todoId, ReplaceTodoRequest request) {
        Todo todo = findOwnedTodo(userId, todoId);
        todo.replace(
                request.title().trim(),
                normalizeDescription(request.description()),
                request.status(),
                request.priority(),
                request.dueDate()
        );
        return toResponse(todo);
    }

    @Transactional
    public void delete(UUID userId, UUID todoId) {
        todoRepository.delete(findOwnedTodo(userId, todoId));
    }

    private Todo findOwnedTodo(UUID userId, UUID todoId) {
        return todoRepository.findByIdAndUser_Id(todoId, userId)
                .orElseThrow(() -> new TodoNotFoundException(todoId));
    }

    private TodoResponse toResponse(Todo todo) {
        return new TodoResponse(
                todo.getId(),
                todo.getTitle(),
                todo.getDescription(),
                todo.getStatus(),
                todo.getPriority(),
                todo.getDueDate(),
                todo.getCreatedAt(),
                todo.getUpdatedAt()
        );
    }

    private String normalizeDescription(String description) {
        return description == null ? null : description.trim();
    }
}
