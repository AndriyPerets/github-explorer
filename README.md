# GitHub Repos Explorer

Take-home for **Senior React Native Engineer**. Cross-platform TypeScript app that searches public GitHub repositories, renders a high-performance results list, and opens a detail screen.

Timebox: built as a 4–6 hour production slice, not a demo dump of every library.

## Setup

Node **22.13+** or **24+** (React Native 0.86 does not officially support Node 23).

```bash
cp .env.example .env   # optional: EXPO_PUBLIC_GITHUB_TOKEN
npm install
npm run start          # then press i / a, or scan the QR with Expo Go
```

iOS simulator: `npm run ios`  
Android emulator: `npm run android`

Typecheck: `npm run typecheck`

### Optional GitHub token

Unauthenticated Search API is **10 requests/minute**. A classic PAT in `EXPO_PUBLIC_GITHUB_TOKEN` raises that to 30/min. The app already debounce-searches (400ms) and caches for 5 minutes so a token is optional for review.

## APK

Preview profile produces an installable APK via EAS:

```bash
npm i -g eas-cli
eas login
eas build -p android --profile preview
```

Attach the artifact to a GitHub Release, or drop the URL in this README.

Local release APK (needs JDK 17 and Android SDK):

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# android/app/build/outputs/apk/release/app-release.apk
```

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
| **Expo SDK 57 + RN 0.86 New Architecture** | Same React Native the assignment asks for, with a path to APK (`prebuild` / EAS) and faster iteration than a raw CLI app. |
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

- **List:** FlashList v2 + `memo` rows. Layout styles are static; only colors are applied per theme. Avatars use `recyclingKey={repo.id}`.
- **Network:** 400ms debounce, `staleTime` 5 min, abort via `signal`, no refetch-on-focus spam (Search API budget).
- **Memory:** persist only successful queries; 100-item pages instead of mounting a `ScrollView` of Views.
- **Startup:** no custom fonts, no splash work beyond Expo defaults, providers are small.

### How to capture metrics for review

1. iOS: `npm run ios` → React Native DevTools → Performance.
2. Scroll the `react-native` results list; look for JS FPS near 60 and no long commit spikes on bind.
3. Android: same via DevTools, or `adb shell dumpsys gfxinfo com.andriyperets.githubexplorer`.

I did not paste synthetic screenshots. Numbers from a reviewer's device are the ones that matter; the code is set up so those traces stay clean.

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
- Flipper/DevTools captures checked into `docs/perf/` after a release APK run

## Comments

Non-obvious decisions are commented at the call site (page size = 100 because the brief requires it; Zod at the boundary; no `estimatedItemSize` on FlashList v2). The rest is named so it does not need narration.
