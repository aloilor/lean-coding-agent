# Review: public-api-rate-limiting

## Verdict

Verdict: PASS
Counts: CRITICAL 0, HIGH 0, MEDIUM 0, LOW 1
Reason: F-1 and F-2 are resolved and verified; F-3 is a non-blocking header
quirk the implementer may fix later.

## Pass Log

| Pass | Reviewed change | Verdict | Checks run by the reviewer |
| --- | --- | --- | --- |
| 1 | Unstaged diff after U-1 to U-3 | FAIL | `npm test -- rate-limit`: 14 passed; flipped the fail-open branch at `rate-limit.ts:41`, tests stayed green |
| 2 | Unstaged diff after the review fix | PASS | `npm test -- rate-limit`: 15 passed; same flip now fails `fails open when Redis is down` |

## Findings

### F-1: [HIGH] Redis outage returns 429 to every client — Resolved

- Location: `src/http/middleware/rate-limit.ts:41`
- Failure: with Redis unreachable, `limiter.consume()` rejects with an `Error`.
  The `catch` treats every rejection as over-limit, so all clients get `429`
  with `Retry-After: NaN`. This contradicts AC-5 and ADR-0007 (fail open).
- Evidence: `rate-limiter-flexible` rejects with a `RateLimiterRes` when over
  the limit and with an `Error` when the store fails. No insurance limiter is
  configured, and nothing upstream catches the rejection.

  ```ts
  } catch (res) {
    res.set('Retry-After', String(Math.ceil(res.msBeforeNext / 1000)));
    return next(httpError(429, 'rate_limited'));
  }
  ```

- Fix: return `429` only for `RateLimiterRes`; for any other error, log a
  warning and call `next()`.
- Blocking: yes

### F-2: [MEDIUM] The AC-5 test cannot fail — Resolved

- Location: `test/http/rate-limit.test.ts:88`
- Failure: `fails open when Redis is down` requests `/health`, which is exempt
  and never reaches the limiter. Inverting the fail-open branch keeps the test
  green, which is how F-1 slipped through.
- Evidence: the exempt list in `src/http/app.ts:23` matches `/health`, so the
  test exercises the exemption, not the failure path.
- Fix: request `/v1/orders` with a Redis stub that rejects, and assert `200`
  plus one warning log.
- Blocking: yes

### F-3: [LOW] `RateLimit-Remaining` is negative on 429 responses — Open

- Location: `src/http/middleware/rate-limit.ts:35`
- Failure: the 602nd request in a window reports `RateLimit-Remaining: -2`.
- Evidence: the header is set from `res.remainingPoints`, which the library
  lets go below zero after the limit; AC-6 covers only under-limit responses.
- Fix: clamp the value with `Math.max(0, …)`.
- Blocking: no

## Coverage

| Check | Status | Evidence |
| --- | --- | --- |
| Correctness | Checked | Built-in `code-review` at `high` raised 3 leads. Adopted F-1. Dropped a stale-override race: the plan accepts one request of staleness. Dropped a "missing await" at `rate-limit.ts:30`: the call is awaited on line 29. |
| Plan fidelity | Checked | AC-1 to AC-7 traced to code and tests; AC-5 failed on pass 1 (F-1, F-2). Only new dependency is `rate-limiter-flexible`, as planned. Implementation matches the planned components and flow. |
| Security | Checked | No secrets or injection sinks in the diff. The limit is keyed by `req.apiKey.id`, set by `auth`, so clients cannot spoof it. Logs include the key ID, not the token. CSRF and XSS do not apply to this JSON API middleware. |
| Tests | Checked | Every AC has a focused test. Pass 1 flip check exposed F-2; pass 2 flip check fails as expected. No tests weakened or skipped. |
| Design | Checked | Middleware is 58 lines with one responsibility; the library is used directly, as planned. No smells found. |
| Documentation | Checked | `docs/api/rate-limits.md` documents limits, `429`, and headers. |

## Out Of Scope

- `src/http/middleware/auth.ts:27` compares API tokens with `===`, which is not
  constant-time. This predates the change; consider a separate fix.
