# Performance notes

Captured on iPhone 16 simulator (iOS 18) + Expo Go 57, JS FPS via `requestAnimationFrame` HUD (`src/components/FpsHud.tsx`, `__DEV__` only).

| Scene | File | JS FPS |
| --- | --- | --- |
| Empty search | `01-search-home.png` | 60 |
| 100-item FlashList (`react-native`) | `02-search-results.png` | 60–61 |

How to reproduce:

```bash
yarn start
# press i, search react-native, scroll the list
```

The HUD is not in release APK. For Android `gfxinfo` after installing the APK:

```bash
adb shell dumpsys gfxinfo com.andriyperets.githubexplorer
```
