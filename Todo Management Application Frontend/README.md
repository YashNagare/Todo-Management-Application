# Todo Management Application Frontend

React, TypeScript, and Vite frontend for the Todo Management Application.

## Run locally

1. Start the backend from `Todo Management Application Backend`:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

   The backend must be able to connect to its configured PostgreSQL database.
2. Start the frontend from this folder:

   ```powershell
   npm install
   npm run dev
   ```
3. Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

Vite proxies `/api` requests to `http://localhost:8080` during development.

## Features

- Register and log in using the backend authentication API.
- Create, list, edit, complete, and delete todos.
- Set status, priority, and optional due dates.
- Browse the backend's paginated task list.

The short-lived access token stays in memory and expires according to the
backend response; reloading the page requires logging in again.

## Scripts

- `npm run dev` — start the development server.
- `npm run build` — type-check and create a production build.
- `npm run lint` — lint with Oxlint.
- `npm run preview` — preview the production build locally.
