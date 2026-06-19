# PDR-00 — App Skeleton (Phase 0)

## Objective

Ship a runnable, navigable Android app shell that proves out the architectural foundation: tab navigation, theme system, auth, data layer, state stores, and API client. No feature modules yet — only their placeholder stubs. Validates every cross-cutting decision before any single module is built.

## Scope

In:
- NativeTabs shell with 5 tabs (Home, Timeline, Notes, Tasks, Finance)
- Hub dashboard with placeholder tiles for all 21 modules
- Profile/Settings reachable from Hub top-bar avatar
- Auth flow: login (email/password + OAuth), callback, sign-out
- Theme system with light/dark + manual override
- Supabase client with SecureStore adapter
- React Query client with offline-read persister
- Zustand stores (theme override, quick-add draft, module filter)
- API client (fetch wrapper for Next.js routes with JWT)
- Tailwind v4 + NativeWind v5 styling
- Core UI primitives (Card, Button, Screen, EmptyState)

Out (deferred):
- Per-module business logic, screens, queries
- Push notifications (Phase 0.5)
- Any of the 21 module migrations (Phase 1+)

## Mobile Implementation Strategy

### Folder Structure (final for skeleton)

```
src/
├── app/                          # Expo Router — routes ONLY
│   ├── _layout.tsx               # Providers + NativeTabs shell
│   ├── (home)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx             # Hub dashboard
│   │   ├── profile.tsx           # Profile + theme + sign-out
│   │   └── settings.tsx          # About
│   ├── (timeline)/{_layout,index}.tsx
│   ├── (notes)/{_layout,index}.tsx
│   ├── (tasks)/{_layout,index}.tsx
│   ├── (finance)/{_layout,index}.tsx
│   └── auth/{_layout,login,callback}.tsx
├── modules/
│   └── manifest.ts               # 21-module registry (Hub tile source)
├── core/
│   ├── config/env.ts             # EXPO_PUBLIC_* reader
│   ├── auth/{supabase,use-session,auth-service}.ts
│   ├── api/client.ts             # fetch wrapper for Next.js
│   ├── storage/secure-store.ts   # SecureStore adapter
│   ├── query/client.ts           # RQ client + offline persister + NetInfo
│   ├── stores/{theme-store,quick-add-draft}.ts
│   └── ui/{card,button,screen,index}.tsx
├── tw/{index,image,animated}.tsx # NativeWind CSS-wrapped primitives
├── hooks/{use-color-scheme,use-theme}.ts
├── constants/theme.ts            # Design tokens (colors, spacing, type)
├── components/app-tabs.tsx       # NativeTabs declaration
└── global.css                    # Tailwind v4 imports + theme
```

### Key Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Navigation | `NativeTabs` with 5 tabs (5-tab Material 3 cap) | Native Android feel; no JS approximation |
| Styling | Tailwind v4 + NativeWind v5 via `react-native-css` | CSS-wrapped RN primitives; utility-first |
| Data layer | TanStack Query v5 (one cache, both backends) | Single invalidation system across Supabase-direct and Next.js HTTP |
| Auth | Supabase Auth + SecureStore | Same identity as web; JWT forwarded to Next.js for API auth |
| Client state | Zustand | Matches Next.js codebase; small bundle; React 19 compatible |
| Icons | Material Symbols (md prop) + SF Symbols (sf prop) | Native per-platform |
| Theme | Light/dark via `useColorScheme` + Zustand override | User preference + system sync |
| API | `expo/fetch` wrapper with auto JWT, retry on 5xx, no retry on 401/403/404 | Skill guidance |

### Providers (in `app/_layout.tsx`, order matters)

1. `GestureHandlerRootView` — outer wrapper
2. `SafeAreaProvider` — safe area context
3. `QueryClientProvider` — RQ cache
4. `ThemeProvider` (React Navigation) — navigation theme for headers
5. `Gate` (custom) — auth check; redirects to `/auth/login` if unauthenticated
6. `AppTabs` (NativeTabs) — tab navigator

## Acceptance Criteria

- [x] Project bootstraps without errors (`npm install`)
- [x] TypeScript compiles cleanly (`tsc --noEmit` passes)
- [x] App boots on Android via Expo Go
- [x] NativeTabs renders 5 tabs at the bottom with Material 3 styling
- [x] Each tab shows a "Phase N — ModuleName" placeholder card
- [x] Hub shows all 21 module tiles (2-column grid) with category filter chips
- [x] Tapping a module tile navigates to its tab (when tab exists) or shows "Coming soon"
- [x] Profile is reachable from the Hub top-bar avatar (modal presentation)
- [x] Profile shows: account email, theme override (system/light/dark), sign-out button
- [x] Login screen shows email/password + OAuth buttons (Google/Apple/GitHub)
- [x] Login redirects to Hub on success, back to Login on failure
- [x] Theme override changes persist via Zustand (relaunch shows same mode)
- [x] Light/dark switches correctly on system theme change
- [x] No console errors during normal navigation

## Risks

| Risk | Mitigation |
|---|---|
| NativeWind v5 preview API changes | Lock to `5.0.0-preview.4`; pin React/RN versions |
| SecureStore unavailable on Expo Go | Use fallback to AsyncStorage for tokens (deferred; not implemented in v0) |
| `predictiveBackGestureEnabled: false` blocks Android 14+ predictive back | Keep disabled for v0; revisit when Material 3 tab transitions stabilize |
| 5-tab cap feels limiting | Hub serves as overflow for the other 16 modules; documented in CONTEXT.md |
| Material Symbols icons may not render on all Android API levels | Fall back to SF Symbols; documented |

## Dependencies

### Production (added in this phase)

- `@supabase/supabase-js`
- `@tanstack/react-query` + `@tanstack/react-query-devtools`
- `@tanstack/query-async-storage-persister`
- `@react-native-async-storage/async-storage`
- `@react-native-community/netinfo`
- `expo-secure-store`
- `expo-haptics`
- `expo-notifications` (config only; logic in Phase 0.5)
- `zustand`
- `react-hook-form` + `@hookform/resolvers`
- `zod`
- `dayjs`
- `clsx`
- `tailwind-merge`
- `nativewind@5.0.0-preview.4`
- `react-native-css@3.0.7`
- `tailwindcss@^4`
- `@tailwindcss/postcss`

### Pre-existing in skeleton template

- `expo`, `expo-router`, `expo-image`, `expo-symbols`, `expo-status-bar`, `expo-system-ui`, `expo-glass-effect`, `expo-linking`, `expo-font`, `expo-splash-screen`, `expo-web-browser`, `expo-constants`
- `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`, `react-native-worklets`
- `@expo/ui`
- `react`, `react-native`, `react-native-web`

## Verification Commands

```bash
npm run typecheck    # passes
npm run lint         # passes
npm run start        # Expo Go / dev server boots
npm run android      # builds and launches on Android emulator/device
```

## Next Phase

After skeleton lands and is verified on a real Android device:
- **Phase 0.5 — Push Notifications** (must come first per locked decision)
- **Phase 1 — Timeline** (primary creation UX, validates optimistic updates + Supabase-direct)
- See `docs/pdr/01-push-notifications.md` and `docs/pdr/02-timeline.md` (to be created).

## Out of Scope (deferred)

- EAS Build / OTA workflow (separate PDR when first build is needed)
- Observability / Sentry (defer until first module ships with real users)
- Tests (defer to a later meta-PDR — decide Jest+RTL vs Maestro vs both per module)
- iOS (not a v1 target per locked decision)
- Charts (Phase 3 — Finance)
- Drag-and-drop (Phase 4 — Tasks)
