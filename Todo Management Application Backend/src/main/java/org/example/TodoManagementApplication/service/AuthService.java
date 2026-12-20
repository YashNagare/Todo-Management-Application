package org.example.TodoManagementApplication.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.example.TodoManagementApplication.dto.request.LoginRequest;
import org.example.TodoManagementApplication.dto.request.RegisterRequest;
import org.example.TodoManagementApplication.dto.response.AccessTokenResponse;
import org.example.TodoManagementApplication.dto.response.RegisteredUserResponse;
import org.example.TodoManagementApplication.exception.EmailAlreadyRegisteredException;
import org.example.TodoManagementApplication.entity.User;
import org.example.TodoManagementApplication.repository.UserRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
    }

    @Transactional
    public RegisteredUserResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new EmailAlreadyRegisteredException();
        }

        User user = new User(request.name().trim(), email, passwordEncoder.encode(request.password()));
        User savedUser = userRepository.saveAndFlush(user);
        logger.info("Account registered: userId={}", savedUser.getId());
        return new RegisteredUserResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public AccessTokenResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(normalizeEmail(request.email()))
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }
        logger.info("User authenticated: userId={}", user.getId());
        return jwtTokenService.issueFor(user);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
