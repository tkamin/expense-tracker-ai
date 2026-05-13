# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Development server (with auto-reload)
npm run dev

# Production build
npm run build

# Run built app
npm start

# Linting
npm run lint

# Database
npx prisma migrate dev          # Run pending migrations + create new ones
npx prisma studio              # Open Prisma Studio UI to browse data

# Shortcuts in package.json
npm run db:migrate              # Alias for `prisma migrate dev`
npm run db:studio               # Alias for `prisma studio`
```

## Architecture

**Server-first with islands of interactivity:**

- **Server components** (`app/page.tsx`, `app/expenses/page.tsx`) fetch all expenses directly via Prisma and pass as props to client components. No API routes, no fetch waterfalls.
- **Server actions** (`lib/actions.ts`) handle all mutations: `createExpense()`, `updateExpense()`, `deleteExpense()`. Each validates input, writes to the DB, then calls `revalidatePath()` to refresh both pages.
- **Client components** (marked with `'use client'`) manage interactivity: modal state, filters, charts, delete confirm. They call server actions and use `useTransition()` for pending UI.
- **Filtering & search** done client-side in `components/ExpensesView.tsx` over the full result set (acceptable for personal expense tracker with <5k rows).

## Key Files & Patterns

**Data layer:**
- `lib/db.ts` — Prisma client singleton (prevents hot-reload duplication in dev)
- `lib/actions.ts` — Server actions with hand-rolled validation (no Zod; input is tiny)
- `prisma/schema.prisma` — SQLite schema (Expense model with date/category indexes)

**Pages (server components, no state):**
- `app/page.tsx` — Dashboard: fetches expenses, renders summaries + charts
- `app/expenses/page.tsx` — Expenses list: fetches expenses, renders `<ExpensesView />`

**Interactive components (`'use client'`):**
- `components/ExpensesView.tsx` — Owns filter state + form modal state; coordinates mutations
- `components/ExpenseFormModal.tsx` — Add/edit form with validation feedback
- `components/ExpenseFilters.tsx` — Search, category, date range inputs
- `components/ExpenseList.tsx` — Table (desktop) / card list (mobile) with edit/delete buttons
- Charts: `CategoryPieChart.tsx`, `MonthlyBarChart.tsx` (recharts)

## Editing Expenses

When modifying expense CRUD:
- Client-side validation in form (`ExpenseFormModal.tsx`) is UX only — server actions (`lib/actions.ts`) are the source of truth
- Both pages auto-revalidate after mutations via `revalidatePath('/')` + `revalidatePath('/expenses')`
- To add a new field: update `prisma/schema.prisma`, run `npx prisma migrate dev`, update types in `lib/types.ts` and form inputs

## Database

- **SQLite** at `prisma/dev.db` (committed to git—it's dev-only and tiny)
- Categories stored as strings (not an enum); validated app-side against `CATEGORIES` tuple
- No multi-user or auth; all expenses are global
- To inspect: run `npm run db:studio` or use any SQLite client on `prisma/dev.db`

## Styling

- **Tailwind CSS** with no custom config extensions
- **lucide-react** for icons (no emojis in production code)
- **Color scheme:** slate background, indigo primary, per-category accents (orange/blue/purple/pink/red)
- Cards use rounded-xl with soft borders + shadow-sm (no heavy shadows)

## Common Edits

**Add a new expense field** (e.g., `tags`):
1. Update `prisma/schema.prisma` (add column to Expense model)
2. Run `npx prisma migrate dev --name add_tags`
3. Update `lib/types.ts` (add to ExpenseInput, ExpenseView)
4. Update `lib/actions.ts` (validation + Prisma write)
5. Update `components/ExpenseFormModal.tsx` (form input)
6. Optional: update `components/ExpenseList.tsx` (display)

**Modify a filter**:
- All filter state lives in `ExpensesView.tsx` as React state
- Filtered list computed via `useMemo()` based on search/category/dates
- To server-side filtering: move filter logic into `app/expenses/page.tsx` as search params, drop client-side filtering

**Add a chart or statistic**:
- Charts use **recharts** + live on the dashboard (`app/page.tsx`)
- Summary cards in `components/SummaryCards.tsx` (pure functions, no state)
- All data passed from server → client as props
