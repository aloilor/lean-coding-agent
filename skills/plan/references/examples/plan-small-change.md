# Plan: orders-list-json-output

Status: Approved (user approval in chat, 2026-11-20)

## Objective

Let scripts consume `orders list` output without parsing the human table.
Done means `orders list --json` prints the same orders as the table, as a JSON
array on stdout, and the default table output is unchanged.

## Evidence And Decisions

- `customers list` already supports `--json` through `formatOutput()` in
  `src/cli/output.ts`; `orders list` (`src/cli/commands/orders-list.ts`) prints
  with `printTable()` directly.
- The README documents `--json` as a global convention for list commands.
- Decision: JSON output applies the same filters as the table; archived orders
  stay excluded (Q1).
- Assumption: JSON field names match the `Order` type, as `customers list` does.

## Approaches Considered

Single viable approach: route `orders list` through the existing
`formatOutput()` helper. A separate serializer would duplicate the documented
convention for no benefit.

## Open Questions

None.

## Scope And Boundaries

- Included: `--json` flag on `orders list`, help text, README example.
- Non-goals: `--json` for other commands; changing table columns.
- Constraints: none beyond Interfaces And Contracts.
- New dependencies: None

## Acceptance Criteria

| ID | Criterion | How verified |
| --- | --- | --- |
| AC-1 | `orders list --status open --json` prints a JSON array of the orders the table would show | `npm test -- orders-list`: new JSON case passes |
| AC-2 | `orders list` without the flag prints the unchanged table | `npm test -- orders-list`: existing table cases pass |
| AC-3 | `orders list --help` documents `--json` | `node bin/cli.js orders list --help` lists `--json` |

Broader checks: `npm test -- orders`

## Implementation Steps

1. Add the `--json` option and route output through `formatOutput()` in
   `src/cli/commands/orders-list.ts` (AC-1, AC-2).
2. Add a JSON case to `orders-list.test.ts` (AC-1).
3. Update the help text and README list-commands example (AC-3).

Reference patterns: `src/cli/commands/customers-list.ts` — option declaration
and `formatOutput()` call.

## Interfaces And Contracts (conditional)

```text
orders list [--status <status>] [--json]
```

- `--json` writes only the JSON array to stdout; warnings stay on stderr.
- Preserved: default table output and exit codes; covered by AC-2.

## Implementation Design (conditional)

Not applicable — one existing command adopts an existing helper.

## Work Units

Single unit — three small edits to one command, its test, and its docs.

## Risks (conditional)

Not applicable — additive flag.
