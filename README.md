# Hong Kong School Info (香港學校資訊)

A modern, bilingual (English / 繁體中文) cross-platform directory for Hong Kong schools powered by official **Education Bureau (EDB)** open data — built with **Expo**, **React Native**, **Expo Router**, **TypeScript**, and **Zustand**.

[![Expo SDK 54](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![React Native 0.81](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zustand](https://img.shields.io/badge/State-Zustand%205-443E38)](https://zustand-demo.pmnd.rs/)

---

## Screenshots 介面預覽

<table>
  <tr>
    <td align="center"><b>Explore (Light / EN)</b></td>
    <td align="center"><b>探索頁 (深色 / 繁體中文)</b></td>
    <td align="center"><b>School Details 學校詳情</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/explore-light.png" alt="Explore screen in light mode (English)" width="240" /></td>
    <td align="center"><img src="docs/screenshots/explore-dark-zh.png" alt="Explore screen in dark mode (Traditional Chinese)" width="240" /></td>
    <td align="center"><img src="docs/screenshots/detail-light.png" alt="School detail screen" width="240" /></td>
  </tr>
  <tr>
    <td align="center"><b>Side-by-Side Compare 雙校對比</b></td>
    <td align="center"><b>Settings 設定 (Dark Mode)</b></td>
    <td align="center"></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/compare-light.png" alt="Side-by-side school comparison screen" width="240" /></td>
    <td align="center"><img src="docs/screenshots/settings-dark.png" alt="Settings screen in dark mode" width="240" /></td>
    <td></td>
  </tr>
</table>

---

## Features 核心功能

- **Smart Bilingual Search & Multi-Criteria Filtering（智能雙語搜尋與 6 維度篩選）**
  - Search across English & Chinese school names, districts, categories, addresses, and official school numbers simultaneously.
  - Filter by **School Level** (Primary, Secondary, Kindergarten, KG-cum-CCC), **District**, **Finance Type**, **Students Gender**, **Session**, and **Religion**.
- **Offline-First EDB Data Cache（離線快取與自動回退）**
  - Fetches the official Hong Kong EDB school directory (~3,468 schools), deduplicates and normalizes fields, validates coordinates, and caches locally in `AsyncStorage` (24-hour TTL) with pull-to-refresh and offline fallback.
- **School Detail Page & Quick Actions（原生堆疊詳情頁與一鍵操作）**
  - Displays both English and Traditional Chinese school names, complete EDB metadata, and an interactive location map.
  - One-tap **Call**, **Website**, **Directions** (Apple Maps / Google Maps), **Share**, **Save**, and **Compare**.
- **Side-by-Side Comparison（雙校並排對比）**
  - Compare any two schools side by side with a **Highlight Differences** toggle, slot **Swap**, quick-pick from saved schools, tappable phone/website links, and mini location maps.
- **Interactive Map Explorer（互動地圖探索）**
  - Browse schools geographically by level and district (`react-native-maps` on iOS/Android, with an OpenStreetMap web fallback so `npm run web` works seamlessly).
- **Dedicated Saved Shortlist（獨立收藏清單）**
  - Offline-persisted favorites with live tab badge counts, search filtering, and one-tap compare.
- **Adaptive Theme & Instant Language Toggle（深淺色主題與即時語言切換）**
  - Supports **System / Light / Dark** appearance modes and instant **English / 繁體中文** switching persisted across launches.

---

## Tech Stack 技術棧

| Layer | Technology |
| --- | --- |
| Framework | Expo SDK 54 (`expo ~54.0.32`), React Native `0.81.5`, React `19.1.0` |
| Language | TypeScript (`strict: true`) |
| Routing | Expo Router (`~6.0.24`) — File-based Bottom Tabs + Native Stack |
| State & Persistence | Zustand `5.x` + `@react-native-async-storage/async-storage` |
| Maps | `react-native-maps` (iOS/Android) + OpenStreetMap embed (`SchoolMap.web.tsx`) |
| Icons & Safe Area | `@expo/vector-icons` (`Ionicons`), `react-native-safe-area-context` |
| Data Source | Official Hong Kong EDB Open Data (`SCH_LOC_EDB.json`) |

---

## Project Structure 專案結構

```text
.
├── app/                         # Expo Router file-based routes
│   ├── _layout.tsx              # Root Stack, SafeAreaProvider, StatusBar, initial EDB fetch
│   ├── (tabs)/
│   │   ├── _layout.tsx          # 5-tab navigation with live Saved & Compare badges
│   │   ├── index.tsx            # Explore: bilingual search, quick level chips, FilterSheet
│   │   ├── map.tsx              # Map Explorer: district/level pins & preview card
│   │   ├── compare.tsx          # Side-by-side comparison with diff highlighting
│   │   ├── favorites.tsx        # Offline Saved schools shortlist
│   │   └── settings.tsx         # Theme, Language, EDB cache sync & About
│   └── school/
│       └── [id].tsx             # Native stack School Detail screen
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── CompareReplaceModal.tsx
│   │   ├── EmptyState.tsx
│   │   ├── FilterSheet.tsx
│   │   ├── SchoolCard.tsx
│   │   ├── SchoolMap.tsx        # Native react-native-maps implementation
│   │   └── SchoolMap.web.tsx    # Web OpenStreetMap fallback
│   ├── i18n/
│   │   └── translations.ts      # Strongly-typed EN / 繁體中文 dictionary
│   ├── services/
│   │   └── edbApi.ts            # EDB fetcher, normalizer, deduplicator & 24h cache
│   ├── store/
│   │   ├── usePreferencesStore.ts # Persisted theme, language, favorites & compare slots
│   │   └── useSchoolStore.ts    # Schools dataset, indexed lookup & filter facets
│   ├── theme/
│   │   ├── tokens.ts            # Light / Dark design tokens
│   │   └── useAppTheme.ts       # System-aware theme resolver
│   ├── types/
│   │   └── school.ts            # TypeScript interfaces
│   └── utils/
│       └── schoolHelpers.ts     # Filter engine, facet builder, call/maps/share helpers
├── docs/screenshots/            # App preview screenshots
├── app.json                     # Expo app & router configuration
├── metro.config.js              # Metro resolver config for Web compatibility
└── tsconfig.json                # Strict TypeScript config with @/* alias
```

---

## Getting Started 快速開始

### Prerequisites 環境需求
- Node.js `>= 20`
- npm `>= 10`
- Expo Go app (iOS / Android) or Android Studio / Xcode simulator

### Installation & Run 安裝與啟動

```bash
# Install dependencies
npm install

# Start Expo dev server (scan QR code with Expo Go)
npm start

# Launch directly on a specific platform
npm run web
npm run android
npm run ios

# Run TypeScript type checking
npm run typecheck
```

---

## Data Source 資料來源

School directory records are sourced live from the **Education Bureau (EDB), The Government of the Hong Kong Special Administrative Region**:

- [EDB School Location & Information JSON](https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json)

---

## Background 專案背景

Originally created for **COMP3130SEF — Mobile Application Programming** (*Hong Kong School Info App*), and modernized in `v2.0.0` with TypeScript, Expo Router, Zustand, offline caching, multi-criteria filtering, map exploration, web support, and a refreshed design system.
