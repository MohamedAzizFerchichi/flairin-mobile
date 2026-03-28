# Link Creator Mobile App

A React Native mobile application for Link Creator platform with authentication, content exploration, and creator profiles.

## Features

- 🔐 **Authentication**
  - Email/Password login and registration
  - Google OAuth integration
  - Session management with Supabase

- 🔍 **Explorer**
  - Infinite scroll content feed
  - Like and view content
  - Smooth animations with React Native Reanimated

- 👤 **Creator Profiles**
  - Public creator profiles
  - Follow/unfollow functionality
  - Content grid display
  - Social media links

- 📱 **Content Details**
  - Full content view with images
  - Product showcase
  - Like, share, and follow actions
  - Animated interactions

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Backend**: Supabase
- **Navigation**: React Navigation
- **Animations**: React Native Reanimated
- **Authentication**: Supabase Auth + Google OAuth
- **State Management**: React Context API

## Setup

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Expo Go app on your mobile device (for development)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Add your Google OAuth credentials
   - Supabase credentials are already configured

3. Start the development server:
```bash
npm start
```

4. Scan the QR code with Expo Go app to run on your device

## Google OAuth Setup

To enable Google Sign-In, you need to configure OAuth credentials:

### For Android:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Android type)
5. Add SHA-1 fingerprint
6. Copy the client ID to `.env` as `GOOGLE_ANDROID_CLIENT_ID`

### For iOS:
1. In the same Google Cloud project
2. Create OAuth 2.0 credentials (iOS type)
3. Add your bundle identifier
4. Copy the client ID to `.env` as `GOOGLE_IOS_CLIENT_ID`

### Web Client ID:
1. Create OAuth 2.0 credentials (Web application type)
2. Copy the client ID to `.env` as `GOOGLE_WEB_CLIENT_ID`

## Project Structure

```
src/
├── contexts/          # React contexts (Auth)
├── lib/              # Utilities and configurations
│   └── supabase.ts   # Supabase client
├── navigation/       # Navigation setup
├── screens/          # Screen components
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── ExploreScreen.tsx
│   ├── CreatorProfileScreen.tsx
│   └── ContentDetailScreen.tsx
└── types/            # TypeScript type definitions
```

## Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser

## Features Implemented

### Authentication
- ✅ Email/Password authentication
- ✅ Google OAuth integration
- ✅ Auto session management
- ✅ Protected routes

### Explorer Page
- ✅ Infinite scroll
- ✅ Content cards with animations
- ✅ Like functionality
- ✅ Pull to refresh
- ✅ Navigation to content details

### Creator Profile
- ✅ Profile information display
- ✅ Follow/unfollow functionality
- ✅ Follower/following counts
- ✅ Content grid
- ✅ Social media links
- ✅ Animated transitions

### Content Details
- ✅ Full content display
- ✅ Like and view counts
- ✅ Product showcase
- ✅ Creator information
- ✅ Smooth animations
- ✅ External product links

## API Integration

The app uses the same Supabase backend as the web application:
- Base URL: `https://nfnikvbjskckrsyewoqa.supabase.co`
- Authentication via Supabase Auth
- Real-time updates (can be enabled)

## Customization

### Colors
Main colors are defined in the components:
- Primary: `#667eea`
- Secondary: `#764ba2`
- Accent: `#ff4757`

### Animations
Animations use React Native Reanimated with:
- Spring animations for interactions
- Fade animations for content loading
- Slide animations for navigation

## Troubleshooting

### Google Sign-In Issues
- Verify OAuth credentials are correctly configured
- Check bundle identifiers match
- Ensure Google+ API is enabled in Cloud Console

### Supabase Connection
- Verify Supabase URL and anon key
- Check network connectivity
- Review Supabase dashboard for API status

### Build Errors
```bash
# Clear cache
expo start -c

# Reinstall dependencies
rm -rf node_modules
npm install
```

## Next Steps

Potential enhancements:
- Add search functionality
- Implement notifications
- Add chat/messaging
- Enable video playback
- Add product wishlist
- Implement deep linking
- Add analytics tracking

## License

This project is part of the Link Creator platform.
