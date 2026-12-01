Act as a senior fullstack engineer

# Spec: change the quantity of an order line

## Story

A shop that buys from us wholesale is preparing an order. While the order is still a draft, their buyer
can change how many units of a product they want. Products are sold in packs (for example, balls come in
packs of 6), so the quantity must be a whole number of packs.

## API (Task 1)

`PATCH /orders/{orderId}/lines/{lineId}` with body `{ "quantity": <number> }`

Check in this order and stop at the first failure:

| # | When | Status | Body |
|---|---|---|---|
| 1 | The order or the line does not exist | 404 | `{ "error": "NOT_FOUND" }` |
| 2 | The order status is not `draft` | 409 | `{ "error": "ORDER_NOT_EDITABLE" }` |
| 3 | `quantity` is missing, not a whole number, or outside 1 to 999 (a string like `"12"` is not valid) | 422 | `{ "error": "INVALID_QUANTITY" }` |
| 4 | `quantity` is not a multiple of the line's `packSize` | 422 | `{ "error": "NOT_PACK_MULTIPLE" }` |
| 5 | Everything is valid | 200 | the whole updated order |

Acceptance criteria:
- On success, the line has the new quantity and `totalCents` is recalculated for the whole order.
- A rejected request changes nothing: the order looks exactly as before.

## Screen (Task 2)

`QuantityEditor` in `src/ui/QuantityEditor.tsx` lets the buyer change one line.

- A number input labelled **Quantity**, starting at the line's current quantity, and a **Save** button.
- Clicking **Save** calls `onSave` with the typed quantity as a number.
- While `onSave` has not finished, the **Save** button is disabled, so the buyer cannot send twice.
- If `onSave` returns `{ ok: false, error }`, show this message in an element with `role="alert"`:
  - `INVALID_QUANTITY`: "Enter a whole number from 1 to 999."
  - `NOT_PACK_MULTIPLE`: "Quantity must be a multiple of {packSize}." (with the line's pack size, for example 6)
  - `ORDER_NOT_EDITABLE`: "This order can no longer be changed."
  - any other code: "Something went wrong. Please try again."
- If it returns `{ ok: true }`, show "Saved" in an element with `role="status"`, and no error.


Change the quantity of an order line

Our team writes a short spec before building a feature. `SPEC.md` is the spec for this one: a buyer
changes how many units of a product they want in a draft wholesale order. Your job is to build it from
the spec: the API endpoint (Node.js and Express) and a small React screen, both in TypeScript.

You may use your usual AI tool; we will watch how you use it. Please think out loud.

## Start

```
npm install
npm test
```

`npm test` should show 1 passed test.

## Files

- `SPEC.md`: what to build. Read it first.
- `src/api/app.ts`: the Express app. `src/api/store.ts`: sample orders. `src/api/types.ts`: types.
- `src/ui/QuantityEditor.tsx`: the screen.
- `tests/`: your tests, if you want to write some.

## Tasks: 15 minutes in total (in any order)

1. **The endpoint (about 9 minutes).** Implement `PATCH /orders/{orderId}/lines/{lineId}` in
   `src/api/app.ts`, following the table and acceptance criteria in `SPEC.md`.
2. **The screen (about 6 minutes).** Build `QuantityEditor` following the "Screen" part of `SPEC.md`.

Keep TypeScript strict: no `any` and no `@ts-ignore`.
If you are still on one task two minutes after its time, move to the next one.

At 15 minutes we stop. Then run:

```
npm run check
```

Do not edit the `check` folder.


Technical Requirements notation:

- Use typescript and do not use any ain any case
- Keep the type checkings
- use AGENTS.md guideliness for this feature


Exection workflow:

- analyze the functional requirements.
- Inspect the existing project structure.


/// ============ ////


Act as a senior fullstack engineer

I found some mistakes in your implementation:

- If `onSave` returns `{ ok: false, error }`, show this message in an element with `role="alert"`:

It's not show the "(with the line's pack size, for example 6)" statement.


hendrul@gmail.com