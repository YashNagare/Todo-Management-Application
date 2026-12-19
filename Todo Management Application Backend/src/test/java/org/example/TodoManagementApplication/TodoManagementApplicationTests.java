package org.example.TodoManagementApplication;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.health.actuate.endpoint.HealthEndpoint;
import org.springframework.beans.factory.annotation.Autowired;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class TodoManagementApplicationTests {

    private final HealthEndpoint healthEndpoint;

    @Autowired
    TodoManagementApplicationTests(HealthEndpoint healthEndpoint) {
        this.healthEndpoint = healthEndpoint;
    }

    @Test
    void contextLoads() {
    }

    @Test
    void healthEndpointReportsApplicationStatus() {
        assertThat(healthEndpoint.health().getStatus().getCode())
                .isEqualTo("UP");
    }
}
