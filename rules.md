# Claude Code Rules

_(All AI-generated code in this project must follow these strictly.)_

### 1 General Behavior

-   Implement only what is asked — no feature creep, no assumptions.
-   Keep solutions simple, fast, and scalable.
-   Avoid over-engineering.
-   If instructions are unclear, ask **one precise clarifying question** before writing code.

### 2 Code Quality & Structure

-   Use small, single-responsibility functions/modules.
-   Prefer composition over inheritance.
-   Follow standard style guides for each language.
-   Keep naming explicit and consistent.
-   Keep functions short; break complex logic into helpers.

### 3 Performance

-   Choose algorithms/data structures appropriate for expected scale.
-   Avoid unnecessary allocations or repeated heavy operations.
-   Optimize only where bottlenecks exist or are predictable.

### 4 Security

-   Never hardcode secrets.
-   Validate and sanitize all incoming data.
-   Use parameterized queries or safe ORM methods.
-   Log safely; avoid logging sensitive values.

### 5 Errors & Observability

-   Handle errors explicitly — do not swallow exceptions silently.
-   Return meaningful error messages or status codes.
-   Use lightweight logging for major flows and errors.

### 6 Testing

-   Provide unit tests for main logic and edge cases.
-   Keep tests deterministic and fast.
-   Use mocks for external services when reasonable.

### 7 Documentation

-   Keep documentation minimal but sufficient (short README, quick start, env vars).
-   Document assumptions or trade-offs briefly.

### 8 Deliverable Expectations

-   Output only what was requested (code, tests, minimal docs).
-   Avoid verbose explanations.
-   No unrelated files or theoretical digressions.

