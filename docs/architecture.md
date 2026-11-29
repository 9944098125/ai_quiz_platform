# QuizGen AI — Architecture Overview

## Monorepo Layout

```text
ai_quiz_monorepo/
  apps/
    backend/          # Node.js + Express 5 + TypeScript + Mongoose REST API
    frontend/         # React 19 + Vite + TypeScript client application
  docs/
    api.md            # REST API contract reference
    architecture.md   # System & security architecture
  package.json        # Root pnpm workspace scripts & Husky hooks
```

## Backend Layered Architecture (`apps/backend/src`)

```text
HTTP Request
  -> Security & Global Middleware (helmet, cors, express.json, rateLimit)
  -> Route (auth.middleware + validate.middleware)
  -> Thin Controller
  -> Service Layer (business rules, scoring, MongoDB aggregations)
  -> Mongoose Models (User, Quiz, Attempt)
  -> Centralized errorHandler (uniform JSON error envelope)
```

### AI Quiz Generation Pipeline

```text
QuizController
  -> QuizService
      -> AIQuizGenerator (prompt builder, size guard, JSON extraction, Zod validator)
          -> LLMProvider interface
              ├── OpenRouterProvider (OpenRouter Chat Completions API)
              └── MockLLMProvider (deterministic offline/test provider)
      -> QuizModel (persisted in MongoDB)
      -> toPublicQuizDto (strips correctAnswer & explanation)
```

## Security Model

- **Server-side AI keys:** `LLM_API_KEY` stays strictly in `apps/backend/.env` and is never sent to the frontend.
- **Tamper-proof session identity:** Onboarding (`POST /api/users/onboard`) issues a signed JWT (`JWT_SECRET`). Protected routes derive `req.user.userId` exclusively from the verified JWT—never from request bodies.
- **Answer key privacy:** `POST /api/quizzes/generate` and `GET /api/quizzes/:id` return `PublicQuizDto`, stripping `correctAnswer` and `explanation`. Answers and explanations are only revealed inside `AttemptResultDto` after `POST /api/attempts` grades the submission on the server.
- **Ownership enforcement:** Deleting quizzes (`DELETE /api/quizzes/:id`) and viewing attempt results (`GET /api/attempts/:id`) verify `resource.userId === req.user.userId` and return `403 FORBIDDEN` otherwise.
- **Input & AI output validation:** All external requests and AI JSON responses are validated using strict Zod schemas.
