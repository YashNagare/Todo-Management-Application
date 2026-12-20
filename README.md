<div align="center">

# Daymark

### A calm, focused workspace for planning your day

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.java.com/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.1-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-087EA4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

**Todo Management Application** is a full-stack task manager built with a secure Spring Boot API and a modern React interface.

[Features](#features) · [Tech Stack](#tech-stack) · [Quick Start](#quick-start) · [API](#api-overview) · [Project Structure](#project-structure)

</div>

---

<div align="center">
  <img src="Todo%20Management%20Application%20Frontend/src/assets/hero.png" alt="Daymark interface artwork" width="420" />
</div>

## Why Daymark

Daymark keeps planning simple while giving every task enough structure to be useful:

- **Capture** titles and detailed descriptions
- **Prioritize** work with `LOW`, `MEDIUM`, `HIGH`, or `URGENT`
- **Organize** tasks by `TODO`, `IN_PROGRESS`, or `COMPLETED`
- **Plan** each task with an optional due date
- **Find** work quickly with search and priority filters
- **Navigate** large lists through backend pagination
- **Secure** every task behind account-based JWT authentication

## Features

| Workspace | Account | API |
|---|---|---|
| Create, edit, and delete tasks | Register and log in | RESTful JSON endpoints |
| Set status, priority, and due date | Session-aware frontend auth | Bearer token security |
| Search and filter the task list | Automatic session expiration | Request validation |
| View tasks in a calendar | Secure logout | Consistent API errors |

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite 8
- Native CSS
- Oxlint

### Backend

- Java 21
- Spring Boot 4.2.1
- Spring Security and OAuth2 Resource Server
- Spring Data JPA
- PostgreSQL
- Flyway database migrations
- Springdoc OpenAPI

## Architecture

```text
Browser
   │
   │  HTTP /api/v1/*
   ▼
React + Vite Frontend
   │
   │  Vite development proxy
   ▼
Spring Boot REST API
   │
   ├── Spring Security + JWT
   ├── JPA repositories
   └── Flyway migrations
              │
              ▼
         PostgreSQL
```

## Quick Start

### Prerequisites

Make sure you have:

- Java 21
- Node.js 20 or newer
- npm
- PostgreSQL

### 1. Create the database

Create a PostgreSQL database named `ToDo Management Application`.

The backend uses the `todo_app` schema and Flyway creates and migrates its tables automatically.

### 2. Configure the backend

Set database credentials and generate a secure JWT signing key in PowerShell:

```powershell
$env:DB_URL = 'jdbc:postgresql://localhost:5432/ToDo%20Management%20Application'
$env:DB_USERNAME = 'postgres'
$env:DB_PASSWORD = '<your-local-database-password>'

$jwtBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($jwtBytes)
$env:JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
$rng.Dispose()

$env:JWT_ISSUER = 'todo-management-api'
$env:JWT_ACCESS_TOKEN_TTL = '15m'
```

> Never commit database passwords or production JWT secrets. The JWT secret must decode to at least 32 bytes.

Start the API:

```powershell
Set-Location '.\Todo Management Application Backend'
.\mvnw.cmd spring-boot:run
```

The API will be available at **http://localhost:8080**.

### 3. Start the frontend

Open a second terminal:

```powershell
Set-Location '.\Todo Management Application Frontend'
npm ci
npm run dev
```

Open the local URL printed by Vite. During development, frontend requests under `/api` are proxied to `http://localhost:8080`.

## Environment Variables

| Variable | Required | Default | Description |
|---|---:|---|---|
| `DB_URL` | Yes | `jdbc:postgresql://localhost:5432/ToDo%20Management%20Application` | PostgreSQL JDBC URL |
| `DB_USERNAME` | Yes | `postgres` | Database username |
| `DB_PASSWORD` | Yes | — | Database password |
| `JWT_SECRET` | Yes | — | Base64-encoded signing key with at least 32 decoded bytes |
| `JWT_ISSUER` | No | `todo-management-api` | JWT issuer |
| `JWT_ACCESS_TOKEN_TTL` | No | `15m` | Access-token lifetime |
| `TEST_DB_URL` | Tests | — | PostgreSQL URL used by integration tests |
| `TEST_DB_USERNAME` | Tests | — | Integration-test database username |
| `TEST_DB_PASSWORD` | Tests | — | Integration-test database password |

## API Overview

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Create an account |
| `POST` | `/api/v1/auth/login` | Exchange credentials for an access token |

### Tasks

All task endpoints require `Authorization: Bearer <access-token>`.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/todos` | Create a task |
| `GET` | `/api/v1/todos` | List paginated tasks |
| `GET` | `/api/v1/todos/{id}` | Get one task |
| `PUT` | `/api/v1/todos/{id}` | Replace a task |
| `DELETE` | `/api/v1/todos/{id}` | Delete a task |

The list endpoint supports `page`, `size`, `sortBy`, and `sortDir` query parameters.

### Developer Endpoints

- Swagger UI: **http://localhost:8080/swagger-ui.html**
- Health: **http://localhost:8080/actuator/health**

## Quality Checks

### Frontend

```powershell
Set-Location '.\Todo Management Application Frontend'
npm run lint
npm run build
```

### Backend

Configure `TEST_DB_URL`, `TEST_DB_USERNAME`, and `TEST_DB_PASSWORD`, then run:

```powershell
Set-Location '.\Todo Management Application Backend'
.\mvnw.cmd test
```

## Project Structure

```text
Todo-Management-Application/
├── .github/
│   └── agents/                 # Repository-specific coding agents
├── Todo Management Application Backend/
│   ├── src/main/java/          # API, security, services, and persistence
│   ├── src/main/resources/    # Configuration and Flyway migrations
│   └── src/test/java/         # Spring integration tests
└── Todo Management Application Frontend/
    ├── public/                 # Static assets
    └── src/
        ├── features/auth/      # Login and registration
        ├── features/todos/     # Task workspace and API client
        └── assets/             # Interface artwork
```

> This project is primarily a personal learning project for exploring full-stack development with Spring Boot and React.

---

<div align="center">
  Built for small steps and steady progress.
</div>
