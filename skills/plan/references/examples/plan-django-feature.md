# Plan: customer-order-cancellation

Status: Approved (user approval in chat, 2026-11-26)

## Objective

Let customers cancel their own order shortly after placing it, without
contacting support. Done means a customer can cancel a pending or paid order
within 30 minutes of placing it through the API, stock is released, paid orders
are refunded, and orders outside the window or already shipped cannot be
cancelled.

Originating request: support reports that about 40 tickets a week ask to cancel
an order placed by mistake.

## Evidence And Decisions

- `orders.models.Order` already has `status` with `OrderStatus.CANCELLED`,
  used only by staff in the admin (`orders/admin.py`).
- Business logic lives in service modules, for example
  `orders/services.py::place_order()`; views stay thin.
- `inventory.services.release_stock(order)` and
  `payments.services.refund_payment(order)` exist and are used by the staff
  cancel action.
- Shipping runs in a Celery task (`shipping/tasks.py::ship_order`) that moves
  orders to `SHIPPED`, so a cancel and a shipment can race.
- User decisions:
  - Use the recommended approach below (Q1).
  - Window is 30 minutes from `created_at`, applied to `PENDING` and `PAID` (Q2).
  - Refunds run after the transaction commits; a failed refund is retried by
    the existing payments retry job rather than blocking the cancel (Q3).
  - A request for someone else's order returns `404`, not `403`, so order IDs
    are not confirmed to other users (Q4).

## Approaches Considered

### Recommended: `cancel_order()` service function with row locking

A function in `orders/services.py` locks the order with `select_for_update()`,
checks the window and status, updates the order, releases stock, and schedules
the refund with `transaction.on_commit()`. It follows the existing service-layer
pattern, reuses the staff cancel action's helpers, and the lock closes the
race with `ship_order`. It costs one more service function to keep consistent
with the staff action.

### Alternatives

| Approach | Optimizes for | Costs / risks | Why not chosen |
| --- | --- | --- | --- |
| `Order.cancel()` model method | Django's "fat models" style; logic next to the data | Models would call payments and inventory, inverting the current dependency direction | Conflicts with the project's service-layer convention |
| State machine with `django-fsm` | Declarative, enforced status transitions | New dependency; migrating every existing transition is out of scope | Too broad for one new transition |

## Open Questions

None.

## Scope And Boundaries

- Included: cancel endpoint, service function, `cancelled_at` field, staff
  cancel action switched to the shared service, API docs.
- Non-goals: partial cancellation, cancellation reasons, customer emails.
- Constraints: no change to the order list and detail API responses except the
  new `cancelled_at` field.
- New dependencies: None

## Acceptance Criteria

| ID | Criterion | How verified |
| --- | --- | --- |
| AC-1 | The owner can cancel a `PENDING` or `PAID` order within 30 minutes; the response is `200` with the updated order | `pytest orders/tests/test_cancel_order.py -k success` |
| AC-2 | Cancelling after 30 minutes or when `SHIPPED` returns `409` with code `cancellation_not_allowed` | `pytest orders/tests/test_cancel_order.py -k not_allowed` |
| AC-3 | Another user's order returns `404` | `pytest orders/tests/test_cancel_order.py -k other_user` |
| AC-4 | Stock is released and a paid order's refund is scheduled after commit | `pytest orders/tests/test_cancel_order.py -k side_effects` |
| AC-5 | A cancel racing `ship_order` leaves the order either cancelled or shipped, never both | `pytest orders/tests/test_cancel_order.py -k concurrent` (transactional test) |
| AC-6 | The staff admin action uses the same rules and side effects | `pytest orders/tests/test_admin.py -k cancel` |

Broader checks: `python manage.py makemigrations --check`, `pytest orders shipping`, `ruff check .`

## Implementation Steps

1. Add `Order.cancelled_at` and its migration (AC-1).
2. Add `CancellationNotAllowed` and `cancel_order()` to `orders/services.py`
   (AC-1, AC-2, AC-4, AC-5).
3. Add `OrderCancelView` and route `POST /api/orders/<pk>/cancel/` in
   `orders/api/urls.py` (AC-1, AC-2, AC-3).
4. Switch the admin `cancel_orders` action to `cancel_order()` (AC-6).
5. Document the endpoint in `docs/api/orders.md` (AC-1, AC-2).

Reference patterns: `orders/services.py::place_order()` — transaction handling
and `on_commit` side effects; `orders/api/views.py::OrderDetailView` —
owner-scoped queryset and permission classes.

## Interfaces And Contracts (conditional)

```python
# orders/services.py
class CancellationNotAllowed(Exception):
    def __init__(self, order: Order, reason: str) -> None: ...

def cancel_order(order_id: int, *, by: User, now: datetime | None = None) -> Order:
    """Cancel within the window; raises CancellationNotAllowed or Order.DoesNotExist."""

# orders/models.py (existing model; new field and members)
class Order(models.Model):
    CANCELLATION_WINDOW: ClassVar[timedelta] = timedelta(minutes=30)
    cancelled_at = models.DateTimeField(null=True, blank=True)

    def is_cancellable(self, now: datetime) -> bool: ...

# orders/api/views.py
class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request: Request, pk: int) -> Response: ...
```

- `POST /api/orders/<pk>/cancel/`: `200` with the `OrderSerializer` body; `404`
  when the order does not exist or belongs to someone else; `409` with
  `{ "code": "cancellation_not_allowed", "detail": "<reason>" }`.
- `cancel_order()` raises `Order.DoesNotExist` unless `by` owns the order or is
  staff. Status, `cancelled_at`, and stock change in one transaction; the
  refund runs only after commit.
- Preserved: existing order API fields and staff-only admin access.

## Implementation Design (conditional)

| Component | Action | Responsibility | Dependencies |
| --- | --- | --- | --- |
| `orders/services.py::cancel_order` | Add | Lock the order, enforce window and status rules, apply side effects | `Order`, `inventory.services`, `payments.services` |
| `orders/models.py::Order` | Modify | Hold `cancelled_at` and the window rule in `is_cancellable()` | Django ORM |
| `orders/api/views.py::OrderCancelView` | Add | Map the request to `cancel_order()` and errors to `404` / `409` | `cancel_order`, `OrderSerializer` |
| `orders/admin.py` cancel action | Modify | Delegate to `cancel_order()` | `cancel_order` |

`is_cancellable()` is a pure check on the model; anything with side effects
stays in the service, so models keep not importing other apps.

## Work Units

Single unit — waves could put `cancel_order()` in wave 1 and the view and
admin action in wave 2, but wave 1 holds nearly all the work and risk (locking,
on-commit side effects, the race test), while wave 2 is a thin view and a
one-line admin change. Parallelism would save minutes and add two more workers'
setup cost, plus a hand-off of `orders/tests/test_cancel_order.py`.

## Risks (conditional)

- The admin action now rejects cancels outside the window that staff could do
  before. Accepted by the user (Q2): staff handle exceptions through the existing
  manual refund process. Rollback: revert step 4 alone.
- Refund failures surface only in the payments retry job. Mitigation: the job
  already alerts after three failed attempts.
