# GitHub Repos Explorer

Take-home for **Senior React Native Engineer**. Cross-platform TypeScript app that searches public GitHub repositories, renders a high-performance results list, and opens a detail screen.

Timebox: built as a 4–6 hour production slice, not a demo dump of every library.

## Setup

Node **22.13+** or **24+** (React Native 0.86 does not officially support Node 23).

```bash
cp .env.example .env   # optional: EXPO_PUBLIC_GITHUB_TOKEN
yarn install           # or: npm install
yarn ios               # Expo Go on the iOS simulator
yarn android           # Expo Go on an Android emulator
```

Or `yarn start` and press `i` / `a`, or scan the QR with Expo Go (SDK 57).

Typecheck: `yarn typecheck`

### Optional GitHub token

Unauthenticated Search API is **10 requests/minute**. A classic PAT in `EXPO_PUBLIC_GITHUB_TOKEN` raises that to 30/min. The app already debounce-searches (400ms) and caches for 5 minutes so a token is optional for review.

## APK

Release APK is attached to [GitHub Releases](https://github.com/AndriyPerets/github-explorer/releases) (`app-release.apk`).

Rebuild locally (JDK 17 + Android SDK):

```bash
yarn apk
# android/app/build/outputs/apk/release/app-release.apk
```

Or EAS: `eas build -p android --profile preview`.

## What it does

1. Search by keyword (`react-native`, chips, free text).
2. Scrollable list: owner avatar, full name, description, stars, language, relative updated time.
3. Detail: owner, stats, full description, license, topics, open-on-GitHub, share.

API (as specified):

`GET https://api.github.com/search/repositories?q={query}&per_page=100`

Page 2+ uses the same endpoint with `page=` for infinite scroll. GitHub caps search at 1,000 hits.

## Stack and why

| Choice | Why |
| --- | --- |
| **Expo SDK 57 + RN 0.86 New Architecture** | Same React Native the assignment asks for, with a path to APK (`prebuild` / Gradle) and faster iteration than a raw CLI app. |
| **TypeScript strict** | `strict`, `noImplicitOverride`, `noUnusedLocals/Parameters`. Zod at the network boundary so runtime JSON cannot silently become `any`. |
| **expo-router** | File-based screens, typed routes, stack for Search → Detail. |
| **TanStack Query** | Request dedupe, cancellation, retries, stale-while-revalidate. Persist to AsyncStorage for offline. |
| **FlashList v2** | Built for New Architecture; no `estimatedItemSize`. Recycles cells for 100-item pages. |
| **expo-image** | Disk+memory cache, `recyclingKey` so avatars do not bleed between recycled rows. |
| **System fonts** | Custom fonts would delay first paint. Startup is part of the score. |

Navigation, styling, and networking are all explicit choices — not a kitchen-sink template.

## Architecture

```
app/                         expo-router screens (thin)
src/
  api/                       GitHub client, Zod schemas, query keys
  features/search            list screen + memoized row
  features/repo-detail       detail screen
  hooks/                     debounce, NetInfo, query wrappers
  providers/                 QueryClient + persistence
  theme/                     light/dark palettes
```

Screens do not call `fetch`. Features own UX; `src/api` owns HTTP and parsing.

## Performance

FlashList v2 + memoized rows + `expo-image` recycling. JS FPS measured on iPhone 16 simulator (Expo Go 57) with an rAF HUD (`src/components/FpsHud.tsx`, `__DEV__` only).

Empty search — **60 FPS**:

![Empty search at 60 FPS](docs/perf/01-search-home.png)

100 results for `react-native` (`per_page=100`) — **60–61 FPS**:

![Search results list at 61 FPS](docs/perf/02-search-results.png)

Notes and how to re-run: [`docs/perf/NOTES.md`](docs/perf/NOTES.md).

## UX / polish

- Light and dark from `userInterfaceStyle: automatic`
- Empty, loading, error, and rate-limit states
- Pull to refresh, infinite scroll footer
- Offline banner + last successful cache
- Rate-limit errors mention reset time and the token escape hatch
- Accessibility labels on search, rows, and primary actions

## What I would do with more time

- GitHub OAuth (or device flow) instead of a static PAT
- README preview on the detail screen (`Accept: application/vnd.github.html`)
- MMKV for persistence (faster than AsyncStorage)
- Maestro e2e: search → open repo → back
- Language / stars filters on top of the search query
- Android `dumpsys gfxinfo` on a physical device after the release APK

## Comments

Non-obvious decisions are commented at the call site (page size = 100 because the brief requires it; Zod at the boundary; no `estimatedItemSize` on FlashList v2). The rest is named so it does not need narration.
