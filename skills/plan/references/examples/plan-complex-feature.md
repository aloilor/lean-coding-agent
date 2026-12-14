# Plan: public-api-rate-limiting

Status: Awaiting approval

## Objective

Stop a single API client from degrading the public API for everyone else.
Done means each API key is limited to a configurable number of requests per
minute across all API instances, over-limit requests get `429` with
`Retry-After`, and well-behaved clients see no change.

Originating request: "add rate limiting to the API" (support ticket SUP-212
describes one integration flooding `/v1/orders`).

## Evidence And Decisions

- The API runs as 3 instances behind a load balancer (`deploy/compose.prod.yml`);
  any per-process counter would allow 3x the limit.
- Redis is already a production dependency for sessions (`src/infra/redis.ts`).
- Authentication middleware resolves the API key before routing
  (`src/http/middleware/auth.ts`), so the key is available to a later middleware.
- User decisions:
  - Use the recommended approach below, including its new dependency (Q1).
  - Limit per API key, not per IP: customers share NAT gateways (Q2).
  - Default 600 requests/minute, overridable per key in the `api_keys` table (Q3).
  - `/health` and `/v1/webhooks/*` are exempt (Q4).
  - If Redis is unreachable, allow requests and log a warning (fail open), because
    an outage of the limiter must not become an API outage (Q5). Recorded in
    `docs/adr/0007-rate-limiter-fails-open.md`.
- `GLOSSARY.md` now defines "rate-limit key".
- Assumption: the 600/minute default (Q3) has not been checked against current
  per-key traffic; see Risks.

## Approaches Considered

### Recommended: Redis-backed limiter middleware using `rate-limiter-flexible`

An Express middleware after authentication counts requests per API key in the
existing Redis. Counts are shared by all instances, the library is widely used
and maintained, and it already implements atomic fixed and sliding windows. It
costs one new dependency and a Redis round trip per request (sub-millisecond on
the current network).

### Alternatives

| Approach | Optimizes for | Costs / risks | Why not chosen |
| --- | --- | --- | --- |
| In-memory limiter per instance | No network hop, no dependency | Effective limit multiplies with instance count; resets on deploy | Fails the cross-instance requirement |
| Hand-written Redis counter (`INCR` + `EXPIRE`) | No new dependency | Re-implements windowing and atomicity the library already tests | More code and risk than one established dependency |
| Limit at the load balancer | Zero application code | The load balancer cannot see API keys, only IPs | Contradicts the per-key decision (Q2) |

## Open Questions

None.

## Scope And Boundaries

- Included: limiter middleware, per-key override column, `429` responses with
  `Retry-After` and `RateLimit-*` headers, metrics counter, API docs update.
- Non-goals: per-endpoint limits, billing tiers, an admin UI for overrides.
- Constraints: added latency stays under 5 ms p99; no change for exempt routes.
- New dependencies: `rate-limiter-flexible` — existing code has no windowed
  limiter, and a hand-written one would duplicate tested library behavior.
  Accepted as Q1.

## Acceptance Criteria

| ID | Criterion | How verified |
| --- | --- | --- |
| AC-1 | A flooding client's 601st request within a minute gets `429` with `Retry-After` | `npm test -- rate-limit` |
| AC-2 | The limit is shared across instances | `npm run test:integration -- rate-limit-multi`: two instances share one counter |
| AC-3 | A per-key override in `api_keys.rate_limit_per_minute` replaces the default | `npm test -- rate-limit` |
| AC-4 | `/health` and `/v1/webhooks/*` are never limited | `npm test -- rate-limit` |
| AC-5 | With Redis unreachable, requests succeed and a warning is logged | `npm test -- rate-limit` |
| AC-6 | Under-limit responses carry `RateLimit-Limit` and `RateLimit-Remaining` | `npm test -- rate-limit` |
| AC-7 | Added latency stays under 5 ms p99 | `npm run bench -- /v1/orders` compared with the pre-change run |

Broader checks: `npm test -- test/http test/data`, `npm run lint`

## Implementation Steps

1. Add the nullable `rate_limit_per_minute` column with a migration (AC-3).
2. Add `rateLimit` middleware in `src/http/middleware/rate-limit.ts` and mount it
   after `auth` in `src/http/app.ts`, skipping exempt routes (AC-1, AC-4, AC-6).
3. Handle limiter errors by allowing the request and logging (AC-5).
4. Add integration tests with two app instances sharing one test Redis (AC-2).
5. Benchmark before and after the change (AC-7).
6. Document limits and headers in `docs/api/rate-limits.md` (AC-1, AC-6).

Reference patterns: `src/http/middleware/auth.ts` — middleware shape, error
responses via `httpError()`; `src/infra/redis.ts` — shared client and test setup.

## Interfaces And Contracts (conditional)

```ts
// src/http/middleware/rate-limit.ts
export interface RateLimitOptions {
  defaultPerMinute: number;
  exempt: RegExp[];
}

export function rateLimit(
  redis: RedisClient,
  apiKeys: ApiKeyRepository,
  options: RateLimitOptions,
): RequestHandler;

// src/data/api-keys.ts (existing class; one new method)
export class ApiKeyRepository {
  constructor(db: Database);
  findByToken(token: string): Promise<ApiKey | null>; // unchanged
  rateLimitPerMinute(apiKeyId: string): Promise<number | null>; // null: use the default
}
```

- Over-limit requests get `429` with `Retry-After` and the existing error schema
  `{ error: { code: "rate_limited", message } }`.
- `rateLimit` never rejects a request because the limiter failed; it logs and continues.
- Preserved: response bodies and status codes for under-limit traffic; exempt
  routes unchanged.

## Implementation Design (conditional)

| Component | Action | Responsibility | Dependencies |
| --- | --- | --- | --- |
| `src/http/middleware/rate-limit.ts` | Add | Resolve the key's limit, consume a point, set headers, return `429` | `rate-limiter-flexible`, `src/infra/redis.ts`, `ApiKeyRepository` |
| `ApiKeyRepository` (`src/data/api-keys.ts`) | Modify | Expose the per-key override, `null` when unset | Database |
| `src/http/app.ts` | Modify | Mount the middleware after `auth` | Middleware |

Flow: `auth` sets `req.apiKey` → `rateLimit` skips exempt paths and consumes a
point for `req.apiKey.id` → under limit: set headers, continue; over limit: `429`;
limiter error: log, continue. The library is used directly; a wrapper interface
would add an abstraction with a single implementation.

## Work Units

| Unit | ACs | Owns (files) | Wave | Uses contracts | Verification |
| --- | --- | --- | --- | --- | --- |
| U-1 | AC-3 | `migrations/*_add_rate_limit_per_minute.ts`, `src/data/api-keys.ts`, `test/data/api-keys.test.ts` | 1 | `ApiKeyRepository.rateLimitPerMinute` | `npm test -- api-keys` passes |
| U-2 | AC-1, AC-3, AC-4, AC-5, AC-6 | `src/http/middleware/rate-limit.ts`, `test/http/rate-limit.test.ts`, `src/http/app.ts`, `package.json`, `package-lock.json`, `docs/api/rate-limits.md` | 1 | `rateLimit`, `RateLimitOptions`, `ApiKeyRepository.rateLimitPerMinute` (stubbed) | `npm test -- rate-limit` passes |
| U-3 | AC-2, AC-7 | `test/integration/rate-limit-multi.test.ts` | 2 | All of the above | `npm run test:integration -- rate-limit-multi` passes; `npm run bench -- /v1/orders` within 5 ms p99 of the pre-change run |

Split justification: the repository method and the middleware meet only at the
fixed `rateLimitPerMinute` signature, so U-1 and U-2 share no files and run in
parallel; U-2's unit tests stub the repository. U-3 needs both the migrated
column and the mounted middleware, so it runs in wave 2.

## Risks (conditional)

- Wrong default locks out heavy legitimate clients. Mitigation: ship with metrics
  and review the top 10 keys' traffic before release. Rollback: set
  `RATE_LIMIT_ENABLED=false`.
- Fail-open lets abuse through during a Redis outage; accepted in ADR-0007.
