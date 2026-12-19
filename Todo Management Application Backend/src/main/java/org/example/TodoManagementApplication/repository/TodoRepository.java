package org.example.TodoManagementApplication.repository;

import org.example.TodoManagementApplication.entity.Todo;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface TodoRepository extends JpaRepository<Todo, UUID> {

    Page<Todo> findAllByUser_Id(UUID userId, Pageable pageable);

    Optional<Todo> findByIdAndUser_Id(UUID todoId, UUID userId);
}
