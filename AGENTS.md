# Repository Guidelines

## Product Overview

- The app helps lifters calculate barbell + plate loading. Users pick their barbell weight and available plates, save those defaults in their profile, then input a target weight to see the recommended bar + plates per side (e.g., 135 = 45 bar + 2x45 per side).
- UX goals: visually striking, fast to use, and clear at a glance.

## Project Structure & Module Organization

- `app/` contains the Expo Router screens (`app/index.tsx` is the entry screen, `_layout.tsx` sets navigation layout).
- `components/` holds shared UI components used across screens.
- `assets/` stores app images and icons (e.g., `assets/images/`).
- Config and tooling live at the repo root: `app.json`, `tsconfig.json`, `eslint.config.js`, and `package.json`.
- There is no dedicated test directory in this repo at the moment.

## Build, Test, and Development Commands

- `pnpm install` installs dependencies.
- `pnpm run start` starts the Expo dev server.
- `pnpm run android` launches the Android target.
- `pnpm run ios` launches the iOS target.
- `pnpm run web` launches the web target.
- `pnpm run lint` runs the Expo ESLint configuration.

## Coding Style & Naming Conventions

- Language: TypeScript + React Native (Expo).
- Indentation: 2 spaces (match existing files).
- Components: PascalCase for component names; files follow Expo Router conventions (e.g., `index.tsx`, `_layout.tsx`).
- Place reusable UI in `components/` and keep screens in `app/`.
- Keep styles co-located with components (inline `style` props or `StyleSheet`).
- Icons: use SF Symbols for all icons throughout the app.
  - Example: prefer a shared wrapper like `components/Icon.tsx` that renders SF Symbols via `@expo/vector-icons` (e.g., `MaterialCommunityIcons`-style maps are not allowed).
- Linting: use `pnpm run lint` before PRs.

## Platform Support

- iOS only. Avoid Android/web compatibility logic and platform fallbacks.
- Accessibility: always support Dynamic Type (iOS). Use scalable text styles and avoid hard-coded font sizes without accommodating system font scaling.

## Testing Guidelines

- No test framework is configured. If adding tests, document the framework and add a `test` script in `package.json`.
- Prefer colocating test files next to the component (e.g., `app/MyScreen.test.tsx`) if a framework is introduced.

## Commit & Pull Request Guidelines

- No commit message convention is documented in this repo; use clear, imperative messages (e.g., "Add plate selection UI").
- PRs should include a short description, testing notes, and screenshots or screen recordings for UI changes.
- Link related issues if they exist.

## Configuration Notes

- Expo config lives in `app.json`; update it for app name, icons, or splash changes.
- Avoid adding new native modules without verifying Expo compatibility.

## Check the result

Check the plate breakdown against the target weight. For a 45 lb bar and a 135 lb target, expect one 45 lb plate per side. Reopen the app to check changes to saved defaults.
