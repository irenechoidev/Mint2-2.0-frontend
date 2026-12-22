# Mint Two (v2) Frontend — Workspace Rules & UI Brief

## Project Context

- **Goal:** Provide a clean, no-auth local UI for reviewing and confirming parsed receipts (`ReceiptLens` feature) in Mint Two v2.
- **Stack:** React, Vite, Tailwind CSS, OpenAPI-generated DTOs / TypeScript types (paired with the separate `backend` repository).
- **Contract Reference:** Mirror the receipt draft and line-item types from the backend OpenAPI spec (derived from `docs/receipt-extraction-schema.json`).

## Branching & Git Discipline

- Keep changes isolated on feature branches: `feat/no-auth-local-mode` -> `feat/receipt-review-ui`.
- One atomic commit or PR per step. Never commit `.env` files, API URLs with secrets, or sample receipt photos containing card/address PII.

## UI & Integration Guardrails

1. **Local No-Auth Mode:** Bypass login/register route guards and auth redirects so the app boots directly into the accounts and transactions view. Update Axios/fetch interceptors to skip attaching `Authorization` headers in local mode.
2. **Review Before Commit:** Never auto-post parsed receipt data straight to the ledger. Always display the uploaded receipt photo side-by-side with editable merchant, currency, tax split, line-item, and total fields.
3. **Validation Visibility:** Highlight receipts flagged with `status = NEEDS_REVIEW` or non-empty `validation.warnings` (arithmetic mismatches, low-confidence items) so the user can edit values before clicking **Confirm**.
4. **API Alignment:** Call the backend endpoints without duplicating math business logic as the source of truth:
   - `POST /api/v2/receipts/parse` (multipart image upload)
   - `GET /api/v2/receipts/{id}` (fetch staged draft)
   - `POST /api/v2/receipts/{id}/confirm` (commit approved draft to PostgreSQL)

## Execution Order (Frontend)

1. **Step 1:** Remove/bypass login and register route guards, redirects, and JWT interceptors for local home testing.
2. **Step 2:** Add a "Scan Receipt" upload modal accepting `image/jpeg`, `image/png`, and `image/webp`.
3. **Step 3:** Build the side-by-side receipt photo + editable draft form with warning badges and tax/line-item rows.
4. **Step 4:** Wire **Confirm** to `POST /api/v2/receipts/{id}/confirm`, refresh account/transaction views, and add component tests (Vitest / React Testing Library).
