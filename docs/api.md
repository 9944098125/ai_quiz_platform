# QuizGen AI — Backend REST API Reference

Base URL: `http://localhost:5000/api`

## Response & Error Format

All endpoints return a consistent JSON envelope:

**Success:**
```json
{
  "success": true,
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 }
}
```
*(The `meta` object is included on paginated endpoints.)*

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  }
}
```

Error codes: `BAD_REQUEST`, `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `AI_PROVIDER_ERROR`, `INTERNAL_ERROR`.

Authentication uses `Authorization: Bearer <jwt_token>` obtained from `POST /api/users/onboard`.

---

## Health

### `GET /api/health`
- **Auth:** Public
- **Response `200`:**
  ```json
  {
    "status": "UP",
    "message": "Quiz Platform API is running",
    "database": "connected",
    "timestamp": "2026-11-28T10:00:00.000Z"
  }
  ```

---

## Users (Onboarding Dialog & Profile)

### `POST /api/users/onboard`
Creates a user from the onboarding dialog and issues a signed JWT.
- **Auth:** Public
- **Body:**
  ```json
  { "username": "alex_dev", "preferredTopic": "JavaScript" }
  ```
- **Response `201`:** `{ success: true, data: { user, token } }`
- **Errors:** `400 VALIDATION_ERROR`, `409 CONFLICT` (username already taken)

### `GET /api/users/me`
- **Auth:** Required
- **Response `200`:** `{ success: true, data: { user } }`

### `PATCH /api/users/me`
- **Auth:** Required
- **Body:** `{ "username"?: string, "preferredTopic"?: string | null }`
- **Response `200`:** `{ success: true, data: { user } }`

---

## Quizzes & AI Generation

### `POST /api/quizzes/generate`
Generates a structured quiz via the configured `LLMProvider` (OpenRouter or Mock), validates all questions/options with Zod, persists to MongoDB, and returns a safe public DTO **without** `correctAnswer` or `explanation`.
- **Auth:** Required (stricter AI rate limit: 15 requests / 15 min)
- **Body:**
  ```json
  { "topic": "JavaScript Promises", "difficulty": "medium", "questionCount": 5 }
  ```
  - `difficulty`: `"easy" | "medium" | "hard"`
  - `questionCount`: `5 | 10 | 15`
- **Response `201`:** `{ success: true, data: { quiz } }`

### `GET /api/quizzes`
Lists paginated quiz summaries for Explore and My Quizzes.
- **Auth:** Optional (`?mine=true` requires authentication)
- **Query:** `page` (default `1`), `limit` (default `10`, max `50`), `topic`, `difficulty`, `mine` (`"true" | "false"`)
- **Response `200`:** `{ success: true, data: { quizzes }, meta }`

### `GET /api/quizzes/:id`
Returns quiz questions without answer keys or explanations.
- **Auth:** Required
- **Response `200`:** `{ success: true, data: { quiz } }`

### `DELETE /api/quizzes/:id`
Deletes a quiz owned by the authenticated user.
- **Auth:** Required (`403 FORBIDDEN` if not the owner)
- **Response `200`:** `{ success: true, data: { message: "Quiz deleted successfully" } }`

---

## Attempts & Server-Side Scoring

### `POST /api/attempts`
Grades submitted answers on the server, saves the immutable attempt, and reveals authoritative answers and explanations.
- **Auth:** Required
- **Body:**
  ```json
  {
    "quizId": "65f000000000000000000020",
    "answers": [
      { "questionId": "65f000000000000000000040", "selectedAnswer": "let" }
    ],
    "timeSpentSeconds": 45
  }
  ```
  *(Pass `selectedAnswer: null` or omit unanswered questions on timer expiration.)*
- **Response `201`:** `{ success: true, data: { attempt } }` (includes `score`, `totalQuestions`, `correctCount`, `incorrectCount`, `percentage`, and `review[]`)

### `GET /api/attempts/history`
Returns paginated past attempts for the authenticated user (newest first).
- **Auth:** Required
- **Query:** `page` (default `1`), `limit` (default `10`, max `50`)
- **Response `200`:** `{ success: true, data: { attempts }, meta }`

### `GET /api/attempts/:id`
Returns a single saved attempt with question-by-question review.
- **Auth:** Required (`403 FORBIDDEN` if not the owner)
- **Response `200`:** `{ success: true, data: { attempt } }`

---

## Dashboard & Leaderboard

### `GET /api/dashboard`
Returns aggregated statistics, last 5 recent attempts, and last 10 chronological performance trend points.
- **Auth:** Required
- **Response `200`:**
  ```json
  {
    "success": true,
    "data": {
      "stats": {
        "totalAttempts": 4,
        "averageScore": 82.5,
        "bestScore": 100,
        "totalQuizzesCreated": 2
      },
      "recentAttempts": [],
      "performanceTrend": []
    }
  }
  ```

### `GET /api/leaderboard`
Returns global user rankings aggregated across all completed attempts.
- **Auth:** Optional (when authenticated, marks `isCurrentUser: true` on the caller's row)
- **Query:** `page` (default `1`), `limit` (default `20`, max `50`)
- **Transparent Ranking Rule:**
  1. Highest `averageScore` (descending, rounded to 1 decimal place)
  2. Highest `bestScore` (descending)
  3. Highest `totalAttempts` (descending)
  4. `usernameLower` (ascending alphabetical tie-breaker)
- **Response `200`:** `{ success: true, data: { rankingRule, entries }, meta }`
