# Life OS

Life OS is a personal command-center mobile app — one surface for tasks, finance, journal, timeline, and the rest of the user's life data. This context covers the cross-cutting language used by every module.

## Language

**Hub**:
The authenticated home screen at `(app)/index.tsx`, reached at the route `/`. Shows the user's headline stats (tasks, habits, goals, events) and quick links to every module.
_Avoid_: Dashboard (deprecated — renamed for consistency with PDR-00). Home tab (the BottomNav uses "Home" as a tab label; "Hub" is the canonical name for the screen itself).

**Authentication**:
The act of proving identity, currently via Supabase Auth email + password. A user is either authenticated (has a live session) or not.
_Avoid_: Login (implementation verb, not a noun).

**Authorization**:
In this app, authorization is single-tier: a signed-in user has access to all of `(app)/*`. There are no roles, no per-route scopes on the client. Per-user data scoping is enforced by Supabase RLS, not by the client.
_Avoid_: Permissions, roles, tiers.

**Session**:
The Supabase Auth session object held by the client — an access token (1h) plus a refresh token (≥30 days). Persisted to device SecureStore so it survives kill/relaunch. Auto-refreshed in the background before the access token expires.
_Avoid_: Token (token is a part of a session, not the whole thing).

**Gate**:
The route-level auth check that lives in `(app)/_layout.tsx`. While the session is being resolved on cold start, it shows the native splash. If no session is found and dev auto-login is not applicable, it redirects to `/sign-in`. If a session exists, it renders the protected stack.
_Avoid_: AuthGuard, AuthWrapper, RequireAuth (those names suggest HOCs; the Gate is a layout, not a wrapper).

**Auto-login (dev)**:
A development-only flow fired by the Gate when `EXPO_PUBLIC_APP_ENV === "development"` and no session is in SecureStore. Uses `EXPO_PUBLIC_DEV_EMAIL` / `EXPO_PUBLIC_DEV_PASSWORD` to call `signInWithPassword` automatically before rendering anything. Never reachable in production builds.
_Avoid_: Dev bypass, dev login, test login.

**Sign-out**:
The action that calls `supabase.auth.signOut()`, clears the SecureStore entry, invalidates the cookie cache, and routes to `/sign-in`. Surfaced as a button at the bottom of the MobileDrawer.
_Avoid_: Logout (kept as an alias if needed for UI; "Sign out" matches Supabase's API name).

**Finance**:
The personal finance tracker on the mobile side. Backed by the same Next.js API (`/api/expenses/*`) that the web app uses. Lives under `(app)/finance/*` with a horizontal tab strip exposing six sub-routes: Dashboard (`/finance`), Transactions (`/finance/transactions`), Budgets (`/finance/budgets`), Accounts (`/finance/accounts`), Subscriptions (`/finance/subscriptions`), Analytics (`/finance/analytics`).
_Avoid_: Expenses (the web project calls it "Expenses"; on mobile, "Finance" is the canonical surface name).

**Financial Account**:
A financial institution account or wallet owned by the User. Examples: bank, credit card, cash, digital wallet. Each Account has a type from `account_type` (`checking` | `savings` | `credit` | `cash` | `wallet` | `investment`), a balance, and a default currency of NPR. Distinct from the User identity concept.
_Avoid_: Wallet (overloaded with the `account_type: wallet` value), Bank (too narrow — covers only one type).

**Transaction**:
A money movement scoped to the User. Has a `type` (`expense` | `income` | `transfer`), an `amount`, an optional `merchant`, an optional `categoryId`, an optional `accountId`, an optional `paymentMethod`, a `transactionDate`, and a `recurrence`. Created/edited via QuickAdd and EditTransactionModal.
_Avoid_: Expense (refers only to one of the three types), Entry (too generic).

**Budget**:
A spending limit set by the User for a specific Category over a period (`weekly` | `monthly` | `yearly` | `custom`). Tracks `amount`, `spent` (computed from Transactions), and `remaining`. Surfaced in the Budgets tab.
_Avoid_: Limit, Cap (the canonical name comes from the web project).

**Subscription**:
A Transaction whose `recurrence` is not `none`. The Subscriptions tab shows these grouped by merchant with the next-billing date computed from the recurrence period.
_Avoid_: Recurring transaction (the canonical name on mobile), Billing cycle.

**Category**:
A Transaction classification (e.g. "Food & Dining", "Transportation"). Defaults are seeded for new users; Users can add custom ones. Category icons are stored as Lucide icon names (`Coins`, `Car`, `ShoppingBag`, etc.) and rendered at runtime.
_Avoid_: Tag (Tags are a separate many-to-many concept on the web project; mobile does not yet expose tags).

**Payment Method**:
One of `cash`, `debit_card`, `credit_card`, `bank_transfer`, `digital_wallet`, `upi`, `paypal`, `crypto`. Stored as the snake_case string on the Transaction.
_Avoid_: Payment type, Method.

## Flagged ambiguities

None currently.