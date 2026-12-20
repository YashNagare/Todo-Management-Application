# Todo Management Application

A full-stack todo management application with a Spring Boot REST API and a
React + TypeScript frontend.

## Repository layout

```text
Todo-Management-Application/
├── .github/                              # Repository-specific Copilot agents
├── Todo Management Application Backend/  # Spring Boot, Java 21, PostgreSQL
└── Todo Management Application Frontend/ # React, TypeScript, Vite
```

## Prerequisites

- Java 21
- Node.js and npm
- PostgreSQL

## Backend

The backend uses Flyway to manage the database schema. Create a PostgreSQL
database, then set the connection details and a private Base64-encoded JWT
signing key in the PowerShell session used to run the application:

```powershell
$env:DB_URL = 'jdbc:postgresql://localhost:5432/ToDo%20Management%20Application'
$env:DB_USERNAME = 'postgres'
$env:DB_PASSWORD = '<your-local-database-password>'

$jwtBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($jwtBytes)
$env:JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
$rng.Dispose()

Set-Location 'Todo Management Application Backend'
.\mvnw.cmd spring-boot:run
```

The JWT secret must decode from Base64 to at least 32 bytes. Do not commit
database credentials or production JWT secrets.

The integration tests use a separate database configuration. Set
`TEST_DB_URL`, `TEST_DB_USERNAME`, and `TEST_DB_PASSWORD` before running:

```powershell
.\mvnw.cmd test
```

## Frontend

In a second terminal:

```powershell
Set-Location 'Todo Management Application Frontend'
npm ci
npm run dev
```

Open the local URL printed by Vite. During development, Vite proxies `/api`
requests to the backend at `http://localhost:8080`.

Useful frontend checks:

```powershell
npm run lint
npm run build
```

## SonarQube

The root `sonar-project.properties` configures one SonarQube project to analyze
the Java backend and TypeScript frontend together. Backend coverage is produced
by JaCoCo during Maven's `verify` phase; the frontend is analyzed for issues
without coverage until frontend tests and a coverage reporter are added.

Create a SonarQube project with the key `todo-management-application` in the
`yashnagare` organization. The GitHub Actions workflow builds and tests both
applications, then authenticates with GitHub OIDC and submits the analysis on
pushes to `main` and pull requests. Configure the SonarQube GitHub OIDC
connection for the repository; the workflow does not use a `SONAR_TOKEN`
secret or `SONAR_HOST_URL` variable.

To run analysis locally, install SonarScanner CLI and configure authentication
for your SonarQube instance, then run:

```powershell
Set-Location 'Todo Management Application Backend'
.\mvnw.cmd verify
Set-Location '..\Todo Management Application Frontend'
npm ci
npm run lint
npm run build
Set-Location '..'
sonar-scanner
```

## Branch and commit workflow

- Keep `main` as the stable branch.
- Create focused branches such as `feature/todo-filters` or
  `fix/auth-error-handling` for future changes.
- Use concise Conventional Commit messages, for example
  `feat(frontend): add todo filters` or `fix(backend): validate JWT issuer`.
- Push feature branches and open pull requests into `main`.
