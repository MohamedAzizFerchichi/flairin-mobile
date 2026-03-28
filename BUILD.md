# Build Instructions

## For Development

### Using Expo Go (Fastest)
```bash
npm start
# Scan QR code with Expo Go app
```

### Local Development Build
```bash
# iOS (requires Mac)
npx expo run:ios

# Android
npx expo run:android
```

## For Production Builds

### Prerequisites
```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo
eas login
```

### Build for iOS

```bash
# Configure project (first time only)
eas build:configure

# Build for iOS
eas build --platform ios --profile production

# Or build for simulator
eas build --platform ios --profile development
```

### Build for Android

```bash
# Build APK
eas build --platform android --profile production

# Build AAB (for Google Play)
eas build --platform android --profile production
```

### Build Both Platforms
```bash
eas build --platform all --profile production
```

## Local Builds (Alternative)

### Android APK
```bash
# Create Android build
npx expo build:android

# Or with local credentials
expo build:android -t apk --release-channel production
```

### iOS IPA (Mac only)
```bash
# Create iOS build
npx expo build:ios

# Or with local credentials
expo build:ios -t archive --release-channel production
```

## Build Profiles

The project includes three build profiles in `eas.json`:

1. **development** - For testing with development client
   - Includes DevTools
   - Can run on simulator/emulator
   - Uses internal distribution

2. **preview** - For internal testing
   - Production-like build
   - No simulator/emulator support
   - APK for Android, IPA for iOS
   - Uses internal distribution

3. **production** - For store submission
   - Optimized and minified
   - Ready for App Store / Google Play
   - AAB for Android by default

## Quick Build Commands

```bash
# Development build for testing
eas build --profile development --platform android

# Preview APK for sharing with testers
eas build --profile preview --platform android

# Production build for store
eas build --profile production --platform android

# iOS production build
eas build --profile production --platform ios
```

## Android Build (Manual)

If you prefer local Android builds:

```bash
# Generate Android project
npx expo prebuild --platform android

# Build with Gradle
cd android
./gradlew assembleRelease

# APK will be in: android/app/build/outputs/apk/release/
```

## iOS Build (Manual - Mac only)

```bash
# Generate iOS project
npx expo prebuild --platform ios

# Open in Xcode
open ios/linkcreatormobile.xcworkspace

# Build using Xcode or CLI
xcodebuild -workspace ios/linkcreatormobile.xcworkspace \
  -scheme linkcreatormobile \
  -configuration Release
```

## Environment Variables for Builds

Create `.env.production` for production builds:
```bash
SUPABASE_URL=https://nfnikvbjskckrsyewoqa.supabase.co
SUPABASE_ANON_KEY=your-key-here
GOOGLE_WEB_CLIENT_ID=your-id
GOOGLE_IOS_CLIENT_ID=your-id
GOOGLE_ANDROID_CLIENT_ID=your-id
```

## Troubleshooting

### Build fails with dependency errors
```bash
rm -rf node_modules
npm install
eas build --clear-cache
```

### Android build issues
```bash
# Clean and rebuild
cd android
./gradlew clean
cd ..
npx expo prebuild --clean
```

### iOS build issues (Mac)
```bash
cd ios
pod deintegrate
pod install
cd ..
npx expo prebuild --clean
```

## Distribution

### TestFlight (iOS)
```bash
eas submit --platform ios --latest
```

### Google Play (Android)
```bash
eas submit --platform android --latest
```

### Internal Distribution
- Use EAS Build's internal distribution
- Share install links with testers
- Or use services like Firebase App Distribution

## Build Optimization

The app is configured with:
- Hermes engine for Android (better performance)
- Optimized bundle size
- Proper splash screens
- App icons for both platforms
- Deep linking support

## Next Steps After Build

1. Test the build thoroughly
2. Submit to stores
3. Set up OTA updates with `expo-updates`
4. Configure push notifications
5. Set up analytics and crash reporting
