# Development Setup

This project is a monorepo containing a frontend (`artifacts/astral`) and a backend (`artifacts/api-server`).

## Prerequisites

- Node.js (v18+)
- pnpm (`npm install -g pnpm`)
- PostgreSQL (v16+)

## Installation

1.  Install dependencies:
    ```bash
    pnpm install
    ```

## Running the Project

You need to run the backend and frontend in separate terminals.

### Backend

1.  Navigate to the backend directory:
    ```bash
    cd artifacts/api-server
    ```
2.  Set environment variables and run:
    - **Windows (PowerShell):**
        ```powershell
        $env:PORT=5000; $env:NODE_ENV='development'; $env:DATABASE_URL='postgresql://user:password@localhost:5432/dbname'; pnpm run dev
        ```
    - **Linux/macOS:**
        ```bash
        PORT=5000 NODE_ENV=development DATABASE_URL=postgresql://user:password@localhost:5432/dbname pnpm run dev
        ```

    *Note: You must provide a valid `DATABASE_URL` for a running PostgreSQL instance.*

### Frontend

1.  Navigate to the frontend directory:
    ```bash
    cd artifacts/astral
    ```
2.  Set environment variables and run:
    - **Windows (PowerShell):**
        ```powershell
        $env:PORT=8080; $env:BASE_PATH='/'; pnpm run dev
        ```
    - **Linux/macOS:**
        ```bash
        PORT=8080 BASE_PATH=/ pnpm run dev
        ```

The frontend will be available at `http://localhost:8080`. API requests are proxied to `http://localhost:5000`.
