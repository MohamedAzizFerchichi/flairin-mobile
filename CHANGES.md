# Changes — UI Redesign & Google Auth Integration

## Overview

Major visual overhaul of the Flairin mobile app with a new warm, editorial design system and native Google Sign-In integration replacing the previous Expo Go proxy-based approach.

---

## New Files

### `src/theme.ts`
Centralized design-token file defining the app's visual language:
- **Palette** — warm canvas/surface tones (`#f4efe6`, `#fffaf2`), dark ink (`#122033`), orange accent (`#f26a3d`), teal/sea, gold, and semantic colors (danger, success).
- **Spacing, Radii, Shadows** — consistent spacing scale, rounded corner presets, and soft shadow definitions used across all screens.

### `src/lib/googleAuth.ts`
Native Google Sign-In module using `@react-native-google-signin/google-signin`:
- Detects Expo Go and blocks unsupported environments with clear error messages.
- Configures Google Sign-In with web/iOS client IDs from app config.
- Handles session clearing so the account chooser is always shown.
- Provides developer-friendly error messages for SHA-1 / fingerprint mismatches on Android.
- Exchanges the Google ID token with Supabase auth.

### `src/types/expo-constants.d.ts`
Type augmentation for Expo Constants to support typed access to custom `extra` config fields.

---

## Modified Files

### `app.config.js`
- Added Google Services file detection (`google-services.json`, `GoogleService-Info.plist`) for native builds.
- Computed iOS URL scheme from the Google iOS client ID.
- Registered `@react-native-google-signin/google-signin` Expo plugin.
- Updated deep-link scheme from `linkcreator` → `flairin`.
- Set real EAS project ID.
- Changed brand color from purple (`#667eea`) → dark ink (`#122033`).

### `package.json`
- Bumped `@react-native-google-signin/google-signin` to `^11.0.1`.
- Added `babel-preset-expo` and `expo-dev-client` dependencies.

### `App.tsx`
- Minor import/setup adjustments for the new auth flow.

### `src/contexts/AuthContext.tsx`
- Extended context to support the new Google auth helper.

### `src/navigation/AppNavigator.tsx`
- Refactored navigator structure and screen options to align with the new theme (colors, header styles, transitions).

### `src/components/Button.tsx`
- Replaced hard-coded colors with `palette` tokens.
- Updated padding, border-radius, and shadow to use shared `spacing`, `radii`, and `shadows` values.

### `src/components/EmptyState.tsx`
- Adopted theme tokens for typography and spacing.

### `src/components/LoadingSpinner.tsx`
- Switched spinner color to theme accent.

### `src/screens/LoginScreen.tsx` & `src/screens/RegisterScreen.tsx`
- Full visual redesign using the new palette and spacing system.
- Integrated native Google Sign-In button flow.

### `src/screens/ExploreScreen.tsx`
- Redesigned explore/feed layout with the warm editorial aesthetic.
- Updated card styles, typography, and spacing.

### `src/screens/ContentDetailScreen.tsx` & `src/screens/CreatorProfileScreen.tsx`
- Applied new theme throughout detail and profile views.
- Improved layout and visual hierarchy.

### `src/lib/supabase.ts`
- Minor adjustments to Supabase client configuration.

---

## Summary of Impact

| Area | Files changed | Lines changed |
|------|--------------|---------------|
| Theme & tokens | 1 new | ~60 |
| Google Auth | 1 new | ~120 |
| Config | 3 | ~50 |
| Components | 3 | ~60 |
| Screens | 5 | ~1,800 |
| Navigation | 1 | ~90 |
| **Total** | **16 modified + 3 new** | **~2,300 net** |
