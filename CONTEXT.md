# Life OS

Life OS is a personal command-center mobile app — one surface for tasks, finance, journal, timeline, and the rest of the user's life data. This context covers the cross-cutting language used by every module.

## Language

**Home**:
The authenticated home screen at `(app)/index.tsx`, reached at the route `/`. Composes five sections in spec order: Personalized Greeting, Today's Focus, Life Overview (4 mini-cards: Tasks/Habits/Goals/Finance), Quick Actions (5 rounded buttons: Add Task / Add Habit / Log Expense / Journal / Quick Note), and Latest Activity (last 4-5 StoryCards from `/api/timeline/story` over the last 3 days). Each section owns its TanStack Query, loading state, error state, and skeleton — independent failures don't break the Home. Pull-to-refresh fires `refetch()` on every active query. The Home opens to the personalized greeting instantly (session-derived, no fetch) and sections fill in as data arrives.
_Avoid_: Hub (deprecated — renamed for consistency with the BottomNav "Home" tab label). Dashboard (deprecated — superseded when the Home screen was redesigned from sparse placeholder to the five-section dashboard). Home tab (the BottomNav uses "Home" as a tab label; "Home" is also the canonical name for the screen itself — same name, no distinction needed).

**Home Greeting**:
The first row of the Home, showing a time-of-day greeting (`Good morning/afternoon/evening/night`) followed by the user's first name (derived from `session.user.user_metadata.full_name` first segment, falling back to `name`, then `email.split('@')[0]`, then "there"). A sub-line motivational message varies by time bucket: morning "Ready to make today productive?", afternoon "Stay focused on what matters", evening "Wrap up the day's work", night "Wind down with a quick review". The current date (`Sunday, June 21`) and day-of-week badge sit on the right. A `🔥 Nd streak` badge appears only when `currentStreak > 0` (hidden entirely when 0, no empty slot). No weather — there is no weather API and stubbing a temperature would feel cheap.

**Today's Focus**:
The second section of the Home. A large card showing the user's Main Goal and Top 3 Priorities for the day. Main Goal = first `active` goal sorted by `deadline asc` (closest deadline first), falling back to most recently updated. Top 3 Priorities = open tasks with `status: todo`, sorted by `priority` (`p1 > p2 > p3 > p4 > p5`), then `dueDate asc` (null due dates last). Each task row shows a priority-colored dot + title + due label (`Today` / `Overdue · Jun 21` / `Jun 25`). A progress bar visualizes the main goal's `progress` field (animated 0→N% over 600ms via Reanimated). The card's `Continue` CTA pushes to `/tasks?focus=today`, which sets the Tasks screen's status filter to `todo` and shows a "Today's focus" banner with `due today` + `overdue` counts above the list.
_Avoid_: Daily plan (the user's spec included "Daily Plan Timeline"; deferred — no backend for it).

**Home Life Overview**:
The third section of the Home. Four mini-cards (Tasks/Habits/Goals/Finance) arranged in a 2-column grid. Each card shows the headline number, a breakdown line, and a small month label, with a tap target that pushes to the module root (`/tasks`, `/habits`, `/goals`, `/finance/transactions`). Tasks card shows `total` + `todo · in_progress · done`. Habits card shows `completedToday/totalHabits` + `Nd streak` if streak > 0. Goals card shows active count + summary line. Finance card shows formatted `monthlySpending` + `savingsRate%` + transaction count.

**Home Quick Action**:
The fourth section of the Home. A horizontal-scroll row of five rounded buttons: Add Task (→ `/tasks?focus=today&new=1`), Add Habit (→ `/habits?new=1`), Log Expense (→ `/finance?new=1`), Journal (→ `/journal?new=1`), Quick Note (→ `/quick-note`). Each button has a 92-wide card with a colored icon tile + label. Tapping fires `expo-haptics` light impact and animates the card to 0.94 scale on press-in (Reanimated spring).

**Home Latest Activity**:
The fifth section of the Home. A card listing the most recent 4-5 StoryCards from `/api/timeline/story` filtered to the last 3 days (rangeDays default 3). Each row shows a source-color dot (journal=violet, mood=pink, habit=teal, travel=orange, timeline=blue) + title + relative time (`12m` / `3h` / `yesterday` / `2d` / `MMM D`). Tapping a row or the `See all` link pushes to `/timeline?tab=story`. When the array is empty the card shows a centered "Nothing yet" placeholder with a hint to log journal/habits/events.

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

**Timeline**:
The personal life-history stream on the mobile side, at the route `/timeline`. Backed by the same Next.js API (`/api/timeline`, `/api/timeline/[id]`, `/api/timeline/story`) that the web app uses. Mirrors the web's `/timeline` page — same data, same views — using the Next.js API as the single source of truth. The BottomNav routes to `/timeline`; the active tab is held in the `?tab=` query param so the URL stays the source of truth, matching the web's URL shape.
_Avoid_: Activity log, History (overloaded — the lucide icon is `History` but the surface is "Timeline").

**Timeline Event**:
A single moment or recurring moment in the user's life. Stored in the web's `timeline_events` table (also readable directly via Supabase, but mobile goes through the Next.js API to stay in lockstep with the web). Has `title`, optional `description`, `eventDate` (ISO timestamp), `category`, `importance`, `recurrence`, optional `color`, optional `icon`, `isPinned`, optional activity-tracking fields (`activityType`, `tags`, `startTime`, `endTime`, `durationMinutes`, `mood`, `energy`, `location`), and optional `linkedEntityId` / `linkedEntityType`. Soft-deleted via `deletedAt` (the API hides them).
_Avoid_: Activity (overloaded — used for sub-type within a Timeline Event), Entry.

**Timeline Category**:
One of `personal | career | education | health | finance | travel | relationships | business | entertainment | custom`. Each maps to a fixed color (blue/violet/teal/green/yellow/orange/pink/indigo/grape/gray) and a fixed icon in the mobile UI. Distinct from the Finance `Category` concept — Timeline Category classifies a life moment, not a Transaction.
_Avoid_: Tag (Tags are a free-form string list on Timeline Events, separate from Category).

**Timeline Importance**:
One of `critical | high | medium | low`. Drives the color of the importance badge on `EventCard`. Default for new events is `medium`.
_Avoid_: Priority (overloaded with the Finance ordering concept).

**Timeline Recurrence**:
One of `none | daily | weekly | monthly | yearly`. When not `none`, the API computes the `nextOccurrence` from `eventDate` forward to the first future date; `computeDuration` and `getPrimaryUnit` use that next occurrence so "X years remaining" always means time to the next instance.
_Avoid_: Repeat, Schedule.

**Duration Breakdown**:
A pure, client-safe shape `{ years, months, weeks, days, hours, minutes, totalDays, isPast }` derived from an event's effective date (eventDate for one-off, nextOccurrence for recurring). `getPrimaryUnit()` returns the largest non-zero unit plus the label `Since` (past) or `Remaining` (future). All Timeline views that show "X years" use this — never hard-code the unit.

**Story Day**:
A date-keyed bucket of `StoryCard`s returned by `/api/timeline/story`. Each card carries `source: "journal" | "mood" | "habit" | "travel" | "timeline"`, `type`, `title`, optional `description`, `timestamp`, `date`, and a `metadata` bag. The Story tab renders one `DayHeader` per `StoryDay` and a vertical stack of `StoryCard`s under it. The mobile Story tab calls the Next.js API directly so journal/mood/habit/travel data flows without each of those modules existing on mobile yet.

**Timeline Tab**:
One of seven values of the `?tab=` URL param: `today | cards | timeline | calendar | pinned | insights | story`. Default when no `?tab=` is set: `today` (matches the web). The mobile renders the seven tabs as a horizontal scrollable strip at the top of the screen; `story` is the leftmost tab, `insights` the rightmost. Tab state lives in the URL — switching tabs updates `?tab=` via `router.setParams`; the screen reads it via `useLocalSearchParams`.

**Quick Add**:
The collapsed-row input at the top of the Timeline screen. Tapping it expands a single-line `TextInput` plus activity-type chips, start-time, mood chips (1-5), energy chips (1-5), and location. Submitting `POST /api/timeline` with the inferred category. `inferCategory()` keyword-matches the title against English verbs ("eat/walk/code/...") and defaults to `personal`. Mirrors the web's `QuickAdd` exactly.
_Avoid_: FAB (Quick Add is inline at the top, not a floating action button).

**Notes**:
The note-taking surface on mobile at the route `/notes`. Backed by the same Next.js API (`/api/notes`, `/api/notes/[id]`) that the web app uses — same data, same schema. The Home Life Overview's "Notes" card (→ `/notes`) and the Drawer's "Notes" entry both route here. v1 ships list + search + category filter + create + edit + delete (soft) — no folders, no tags UI, no pin/archive UI, no rich-text editor. Plain `TextInput multiline` only. v1 ships list + search + category filter + create + edit + delete (soft) — no folders, no tags UI, no pin/archive UI, no rich-text editor. Plain `TextInput multiline` only.
_Avoid_: Documents (Notes is the canonical name; the web also calls them Notes).

**Note**:
A free-form note written by the User. Has `title` (max 300 chars, required), optional `content` (plain text up to 50k chars), `category` (one of `personal | work | study | ideas | journal`), plus web-only fields passed through unchanged (`excerpt`, `coverImage`, `tags`, `isPinned`, `status`, `folderId`, `reminderDate`, `priority`, `contentJson`, `createdAt`, `updatedAt`, `deletedAt`). Soft-deleted via `deletedAt`; the API hides them by default. Mobile's `stripMarkdown()` helper strips markdown from `excerpt`/`content` for preview rendering.
_Avoid_: Memo (web uses "Note"; the web does not have a separate Memo concept).

**Note Category**:
One of `personal | work | study | ideas | journal`. Each maps to a fixed color (purple/blue/teal/yellow/pink) and a fixed display name. Distinct from Timeline Category — Note Category classifies a thought, not a life moment.
_Avoid_: Note Type, Note Kind.

**Tasks**:
The task-management surface on mobile at the route `/tasks`. Backed by the same Next.js API (`/api/tasks`, `/api/tasks/[id]`) that the web app uses. The Home Life Overview's "Tasks" card (→ `/tasks`) and the Drawer's "Tasks" entry both route here. v1 ships list + create + edit + delete (soft) + status toggle (tap checkbox to flip todo ↔ done) + search + status/priority filters + priority p1-p5 colored bars + due date. No projects, no labels, no subtasks, no recurrence UI, no drag-and-drop, no focus mode.
_Avoid_: Todos (Todos implies a stripped-down checklist; Tasks is the canonical surface with status workflow).

**Task**:
A todo-item with a status workflow. Has `title` (required, max 500), optional `description` (plain text up to 10k), `status` (`todo | in_progress | done | cancelled | archived` — only the first three rendered in v1), `priority` (`p1 | p2 | p3 | p4 | p5`, mapped to Urgent/High/Medium/Low/None), optional `dueDate` (ISO timestamp), plus web-only fields passed through unchanged (`projectId`, `parentId`, `descriptionJson`, `startDate`, `estimatedMinutes`, `actualMinutes`, `recurrence`, `recurrenceEndDate`, `order`, `completedAt`, `createdAt`, `updatedAt`, `deletedAt`). Soft-deleted via `deletedAt`.
_Avoid_: TodoItem, ChecklistItem.

**Task Status**:
One of `todo | in_progress | done` rendered in v1 (the API also accepts `cancelled | archived` but the v1 UI doesn't expose them). Maps to fixed colors (blue/orange/green). The status toggle on a Task row cycles `todo ↔ done` and `in_progress ↔ done`; to reach `in_progress` from `todo` the user opens the edit sheet.
_Avoid_: State, Stage.

**Task Priority**:
One of `p1 | p2 | p3 | p4 | p5`. p1 is highest urgency (red), p5 is "none" (gray). Each maps to a fixed color: p1=red, p2=orange, p3=yellow, p4=blue, p5=gray. Rendered as a 3px left border on each TaskRow and as colored pills in the picker.
_Avoid_: Importance, Urgency (web uses "priority" with these p-codes; mobile mirrors exactly).

**Journal**:
The reflection surface on mobile at the route `/journal`. Backed by the same Next.js API (`/api/journal`, `/api/journal/[id]`) that the web app uses. The Home Quick Action's "Journal" button (→ `/journal?new=1`) and the Drawer's "Journal" entry both route here. v1 ships list + create + edit + delete (soft) + mood picker (7 moods with emoji) + reflection score (1-10) + search + mood filter. No tags, no isPrivate toggle, no eventDate UI, no AI insights, no streak counter, no linked-timeline-event creation. Plain `TextInput multiline` only.
_Avoid_: Diary (web uses "Journal"; mobile mirrors).

**Journal Entry**:
A personal reflection written by the User. Has `title` (required, max 300), optional `content` (plain text up to 50k), optional `mood` (one of `happy | sad | neutral | anxious | stressed | motivated | excited`), optional `reflectionScore` (integer 1-10, with 1 being lowest reflection and 10 being deepest), plus web-only fields passed through unchanged (`tags`, `isPrivate`, `eventDate`, `createdAt`, `updatedAt`, `deletedAt`). Soft-deleted via `deletedAt`. Mobile's `stripMarkdown()` helper strips markdown from `content` for preview rendering.
_Avoid_: Note (Notes are different — Journal Entries carry mood + reflectionScore, Notes carry category).

**Mood**:
One of `happy | sad | neutral | anxious | stressed | motivated | excited`. Maps to a fixed emoji + fixed color: 😊/yellow, 😢/indigo, 😐/gray, 😰/orange, 😫/red, 🔥/lime, 🎉/violet. Rendered as a `MoodChip` badge on each JournalRow and as tappable emoji buttons in the `MoodPicker`.
_Avoid_: Feeling, Emotion.

**Reflection Score**:
An integer 1-10 measuring the depth of self-reflection in a Journal Entry. Default `null` (not set). Rendered as a colored circular badge `N/10` on JournalRow and as 10 numbered pills (color-graded red→blue) in the picker. No special meaning beyond the user's own calibration.
_Avoid_: Rating, Stars.

**Travel**:
The trip-planning surface on mobile at the route `/travel`. Backed by the same Next.js API (`/api/travel/trips`, `/api/travel/trips/[id]`) that the web app uses. The Drawer's "Travel" entry routes here. v1 ships Trips only — list + create + edit + delete (soft) + status filter + search. No wishlist, visited places, journals, photos, expenses, or restaurants (those are sub-tables in the web's `travel_*` schema, deferred to a future phase).
_Avoid_: Trips app, Vacation.

**Trip**:
A travel plan written by the User. Has `title` (required), `destination` (required), optional `country`, optional `startDate` / `endDate` (ISO timestamps), `status` (one of `planning | booked | in_progress | completed | cancelled` — only the first four rendered in v1), plus web-only fields passed through unchanged (`coverImage`, `budget`, `currency`, `travelers`, `notes`, `createdAt`, `updatedAt`, `deletedAt`). Soft-deleted via `deletedAt`. Sorted by `startDate asc` (upcoming first; null dates last).
_Avoid_: Journey, Itinerary.

**Trip Status**:
One of `planning | booked | in_progress | completed | cancelled`. Maps to fixed colors: planning=gray, booked=blue, in_progress=orange, completed=green, cancelled=red. Rendered as a `StatusChip` badge on each `TripRow` and as a 4-option segmented control (`StatusPicker`) in the form. `cancelled` is API-accepted but hidden from v1 UI.
_Avoid_: Phase, State.

**Knowledge Vault**:
The learning-journal surface on mobile at the route `/knowledge`. Backed by the same Next.js API (`/api/knowledge`, `/api/knowledge/[id]`) that the web app uses. The Home Life Overview's "Knowledge Vault" card (→ `/finance/transactions` — TODO: rewire to `/knowledge` in v1) and the Drawer's "Knowledge Vault" entry both route here. v1 ships list + create + edit + delete (soft) + search + difficulty picker. No tags, no mastery/confidence levels, no reviewStatus, no keyTakeaways/examples/resources/learningSource/resourceUrl/nextActions, no entry-to-entry links, no favorites (those are deferred).
_Avoid_: Library (overloaded — the web's tab is also called "Library" but is the list view).

**Knowledge Entry**:
A learning captured by the User. Has `title` (required, max 300), `subject` (required, max 100, free-form text like "Mathematics" / "React"), `dateLearned` (required, ISO timestamp, defaults to now on create), optional `summary` (plain text up to 5k), optional `detailedNotes` (plain text up to 50k), `difficultyLevel` (one of `beginner | intermediate | advanced`, default `beginner`), plus web-only fields passed through unchanged (`subcategory`, `keyTakeaways`, `examples`, `resources`, `tags`, `learningSource`, `resourceUrl`, `masteryLevel`, `confidenceScore`, `timeSpent`, `reviewStatus`, `lastReviewedAt`, `nextActions`, `createdAt`, `updatedAt`, `deletedAt`). Soft-deleted via `deletedAt`. Mobile's `stripMarkdown()` helper strips markdown from `summary` for preview rendering. Search is server-side via `?query=` and matches against title/summary/detailedNotes.
_Avoid_: Article, Learning.

**Difficulty**:
One of `beginner | intermediate | advanced`. Maps to fixed colors: beginner=green, intermediate=yellow, advanced=red. Rendered as a `DifficultyBadge` on each `KnowledgeRow` and as a 3-option segmented control (`DifficultyPicker`) in the form. Defaults to `beginner` on create.
_Avoid_: Level, Complexity.

**Music**:
The music module on mobile at the route `/music/memories`. Backed by the same Next.js API (`/api/music/memories`, `/api/music/memories/[id]`) that the web app uses. The Drawer's "Music" group exposes a single "Memories" entry that routes here. v1 ships Music Memories only — list + create + edit + delete (soft) + search + free-form mood + memory date. No Spotify OAuth, no MusicBrainz, no listening history, no albums/tracks/artists table CRUD, no journal/Mood/Collections/Notes/Ratings/Favorites sub-tables (each is a separate `music_*` table on the web — deferred). Cross-module song/artist links are stored as `trackId`/`albumId`/`artistId` strings in the type system for future use; not in v1 UI.
_Avoid_: Tracks (Music in v1 is about memories, not streaming tracks).

**Music Memory**:
A user-authored reflection about a song, album, artist, or music moment. Has `contextText` (required, plain text up to 5000), optional `title` (plain text up to 200), optional `mood` (free-form short string like "nostalgic", "energized"), optional `memoryDate` (ISO timestamp), plus web-only fields passed through unchanged (`trackId`, `albumId`, `artistId`, `photoUrls`, `linkedEventId`, `createdAt`, `updatedAt`). Search is server-side via `?query=` and matches against title + contextText.
_Avoid_: Song review (a Music Memory is broader than a review — it can be about a moment, not just a track).

**Mood** (Music Memory):
The free-form mood label on a Music Memory. A short string (up to 50 chars) entered as text — no predefined picker. Examples: "nostalgic", "energized", "melancholy".
_Avoid_: Feeling (Music uses "mood"; the journal module has its own Mood enum which is different).

**Memory Date** (Music Memory):
The optional ISO timestamp marking when the memory happened. Distinct from `createdAt` (when the entry was recorded). `createdAt` always reflects system time; `memoryDate` is user-set and can be in the past.
_Avoid_: Created at, Timestamp.

**Quick Note**:
A fast-capture surface for the Notes module. Lives at the route `/quick-note` (one of the 5 BottomNav tabs; the icon is `Zap`). Tap the tab → the form is already visible with title autoFocused. Fill in (title required, content optional, category preset to `personal`), tap the ✓ — the note is POSTed to `/api/notes` and the user is navigated back to the previous screen. Zero intermediate screens, zero navigation inside the form. Reuses `notesApi.create` from the Notes module — no separate schema, type, or API surface.
_Avoid_: Composer (Quick Note is a path to the Notes module, not a separate note model).

**Habits**:
The habit-tracker surface on mobile at the route `/habits`. Backed by the same Next.js API (`/api/habits`, `/api/habits/[id]`, `/api/habits/[id]/completions`, `/api/habits/[id]/completions/[completionId]`) that the web app uses. The Drawer's "Habits" entry routes here. v1 ships list + create + edit + delete (soft) + mark complete / uncomplete (today) + category filter. No analytics dashboard, no heatmap, no streak chart, no insights page (those routes exist on the web but the v1 UI doesn't render them — deferred to a future phase).
_Avoid_: Routines (Routines is a separate web module; Habits is per-day completion tracking).

**Habit**:
A recurring behavior the User wants to track. Has `title` (required, max 200), optional `description` (plain text up to 5000), optional `category` (one of 9 enums below), `frequency` (one of `daily | weekly | monthly`, default `daily`). Completion is a separate entity — a `HabitCompletion` row keyed by `habitId` + `completedDate` (YYYY-MM-DD). Soft-deleted via `deletedAt`.
_Avoid_: Task (Tasks are one-off todos; Habits are repeating check-ins).

**Habit Category**:
One of `health | fitness | reading | learning | productivity | mindfulness | finance | social | creative`. Each maps to a fixed color: health=green, fitness=orange, reading=blue, learning=purple, productivity=teal, mindfulness=cyan, finance=yellow, social=pink, creative=red. Rendered as a `CategoryChip` badge on each `HabitRow` and as colored pills in the `HabitCategoryPicker`.
_Avoid_: Tag (Tags are a free-form concept on the web's `habit_tags` table; v1 doesn't expose tags).

**Habit Frequency**:
One of `daily | weekly | monthly`. Drives how often the habit is "expected" to be completed. `daily` expects 7 completions per week; `weekly` expects 1 per week; `monthly` expects 1 per month. Rendered as a `FrequencyPicker` segmented control in the form.
_Avoid_: Recurrence (Frequency is about expected cadence, not recurrence rule).

**Habit Completion**:
A timestamped record that a Habit was done on a specific date. Keyed by `(habitId, completedDate)` (YYYY-MM-DD). One completion per habit per day — toggling completion twice on the same day is a no-op. Mobile shows "Mark done today" / "Mark as not done today" via a checkbox on the HabitRow.
_Avoid_: Streak, Log (Completion is the atomic unit; streaks are computed from completions).

**Goal**:
A long-lived objective the user is working toward. Keyed by `id` (uuid). Has: title (required), description (optional), type (`short-term` or `long-term`), status (`draft | active | completed | cancelled`), progress (0-100 int), deadline (optional ISO datetime), category (one of 8 fixed values), startDate, completionDate, optional `linkedEntityType`/`linkedEntityId`, optional `reward`, and an `aiSuggested` flag. Rendered as a `GoalCard` with status chip + type chip + title + description + progress bar + inline milestone sub-list.
_Avoid_: Project (Project implies a finite container; a Goal can live indefinitely).

**Goal Status**:
One of `draft | active | completed | cancelled`. Rendered as a `StatusChip` on cards, as pills in `StatusFilterBar` (top of list), and as a 4-button `StatusPicker` segmented control in the form. Filter bar shows only `draft | active | completed` (cancelled hidden from v1 UI but accepted by API). The full status set is exposed in the form so users can switch a goal to `cancelled` or `completed` directly.
_Avoid_: Phase, Stage.

**Goal Type**:
One of `short-term | long-term`. Drives a 2-button `TypePicker` segmented control in the form and a small uppercase tag on the `GoalCard`. Default on creation is `short-term`. Distinguishes time-scale, not priority.
_Avoid_: Priority (Goals don't carry priority in v1; consider using Task priority for triage).

**Goal Category**:
One of 8 fixed values: `personal | career | education | health | finance | relationships | business | creative`. Drives the `CategoryPicker` chip grid in the form and the `GoalCard` accent border color. Optional — `null` is allowed. Distinct from Notes category (Notes uses its own 5-value vocabulary).
_Avoid_: Tag (Tags are free-form; Categories are closed vocabulary).

**Goal Milestone**:
A sub-task scoped to a single Goal. Keyed by `id` (uuid) + `goalId` (fk). Has title (required), `completed` boolean, `order` int (sort index), optional `targetDate`. Rendered inline under each goal as a `MilestoneRow` (checkbox + title + delete ×). Toggling the checkbox hits `PATCH /api/goals/[id]/milestones/[milestoneId]`. Adding a milestone opens an inline input row at the bottom of the goal's milestone list. Deleted milestones hit `DELETE /api/goals/[id]/milestones/[milestoneId]`. Mobile shows the count `completed/total` next to the "Milestones" label.
_Avoid_: Subtask (Tasks live in the Tasks module; Goals have their own structured Milestone sub-table).

## Flagged ambiguities

None currently.