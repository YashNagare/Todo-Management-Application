package org.example.TodoManagementApplication.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class RequestLoggingFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(RequestLoggingFilter.class);

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        long startTime = System.nanoTime();
        boolean failed = false;
        try {
            filterChain.doFilter(request, response);
        } catch (IOException | ServletException | RuntimeException exception) {
            failed = true;
            throw exception;
        } finally {
            long durationMillis = (System.nanoTime() - startTime) / 1_000_000;
            int status = failed ? HttpServletResponse.SC_INTERNAL_SERVER_ERROR : response.getStatus();
            if (status >= 500) {
                logger.error("HTTP {} {} completed with status {} in {} ms",
                        request.getMethod(), request.getRequestURI(), status, durationMillis);
            } else if (status >= 400) {
                logger.warn("HTTP {} {} completed with status {} in {} ms",
                        request.getMethod(), request.getRequestURI(), status, durationMillis);
            } else {
                logger.info("HTTP {} {} completed with status {} in {} ms",
                        request.getMethod(), request.getRequestURI(), status, durationMillis);
            }
        }
    }
}
