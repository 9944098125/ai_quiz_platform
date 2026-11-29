# QuizGen AI

Full-stack AI-powered quiz platform built as a `pnpm` monorepo with React, Vite, TypeScript, Node.js, Express 5, and MongoDB/Mongoose.

## Workspace Structure

- `apps/backend` — Express 5 + TypeScript + Mongoose REST API & AI quiz generation service
- `apps/frontend` — React 19 + Vite + TypeScript frontend
- `docs/api.md` — Backend API endpoints and payload specifications
- `docs/architecture.md` — Architecture and security overview

## Prerequisites

- Node.js >= 20
- `pnpm` (`pnpm@12.18.0`)
- MongoDB (Atlas or local instance)
- OpenRouter API key (or `LLM_PROVIDER=mock` for offline development)

## Quick Start

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure backend environment:**
   Copy `apps/backend/.env.example` to `apps/backend/.env` and set your values (`MONGO_URI`, `JWT_SECRET`, `LLM_API_KEY`, etc.).

3. **Run development servers:**
   ```bash
   pnpm dev
   ```
   Or run individually:
   ```bash
   pnpm dev:backend
   pnpm dev:frontend
   ```

## Scripts & Quality Checks

From the repository root:

- `pnpm lint` — Lint frontend and backend
- `pnpm typecheck` — Typecheck frontend and backend
- `pnpm build` — Build both applications
- `pnpm test` — Run unit and route tests
- `pnpm check` — Run `lint`, `typecheck`, `build`, and `test`
- `pnpm --filter backend test:integration` — Run real MongoDB (`mongodb-memory-server`) + Supertest integration tests
