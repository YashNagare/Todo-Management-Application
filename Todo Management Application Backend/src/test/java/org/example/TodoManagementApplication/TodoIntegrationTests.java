package org.example.TodoManagementApplication;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class TodoIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void userCanCreateReadReplaceAndDeleteTodo() throws Exception {
        String token = createAccessToken();
        MvcResult createResult = mockMvc.perform(post("/api/v1/todos")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Plan project","description":"First iteration","dueDate":"2027-01-15"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Plan project"))
                .andExpect(jsonPath("$.status").value("TODO"))
                .andExpect(jsonPath("$.priority").value("MEDIUM"))
                .andReturn();
        String todoId = JsonPath.read(createResult.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/v1/todos")
                        .header("Authorization", "Bearer " + token)
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.totalElements").value(1));

        mockMvc.perform(get("/api/v1/todos/{id}", todoId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("First iteration"));

        mockMvc.perform(put("/api/v1/todos/{id}", todoId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title":"Updated plan",
                                  "description":"Second iteration",
                                  "status":"IN_PROGRESS",
                                  "priority":"HIGH",
                                  "dueDate":"2027-02-01"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated plan"))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.priority").value("HIGH"));

        mockMvc.perform(delete("/api/v1/todos/{id}", todoId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/v1/todos/{id}", todoId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void todoOperationsAreScopedToAuthenticatedOwner() throws Exception {
        String ownerToken = createAccessToken();
        String otherUserToken = createAccessToken();
        MvcResult createResult = mockMvc.perform(post("/api/v1/todos")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Private todo"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String todoId = JsonPath.read(createResult.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/v1/todos/{id}", todoId)
                        .header("Authorization", "Bearer " + otherUserToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/v1/todos/{id}", todoId)
                        .header("Authorization", "Bearer " + otherUserToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/v1/todos")
                        .header("Authorization", "Bearer " + otherUserToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isEmpty());
    }

    @Test
    void paginationAndSortFieldsAreBounded() throws Exception {
        String token = createAccessToken();

        mockMvc.perform(get("/api/v1/todos")
                        .header("Authorization", "Bearer " + token)
                        .param("size", "101"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/api/v1/todos")
                        .header("Authorization", "Bearer " + token)
                        .param("sortBy", "user.passwordHash"))
                .andExpect(status().isBadRequest());
    }

    private String createAccessToken() throws Exception {
        String email = "todo-" + UUID.randomUUID() + "@example.com";
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Todo User","email":"%s","password":"Str0ng-password!"}
                                """.formatted(email)))
                .andExpect(status().isCreated());

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"Str0ng-password!"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(loginResult.getResponse().getContentAsString(), "$.accessToken");
    }
}
