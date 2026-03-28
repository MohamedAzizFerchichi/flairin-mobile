# 🚀 Installation Instructions

## Quick Install (Recommended)

```bash
cd /home/medaziz/Documents/Freelance/chaclink/link-creator-mobile
./setup.sh
```

## Manual Installation

If you prefer to install manually:

### Step 1: Navigate to Project
```bash
cd /home/medaziz/Documents/Freelance/chaclink/link-creator-mobile
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install:
- React Native & Expo (~50.0.0)
- React Navigation (native & stacks)
- Supabase client
- React Native Reanimated (animations)
- Expo Linear Gradient
- Lucide icons
- And all other dependencies

### Step 3: Configure Environment (Optional)
```bash
cp .env.example .env
```

Edit `.env` if you want to enable Google OAuth:
```env
SUPABASE_URL=https://nfnikvbjskckrsyewoqa.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
GOOGLE_WEB_CLIENT_ID=your-web-client-id
GOOGLE_IOS_CLIENT_ID=your-ios-client-id
GOOGLE_ANDROID_CLIENT_ID=your-android-client-id
```

**Note:** Google OAuth is optional. The app works perfectly with email/password auth.

### Step 4: Start Development Server
```bash
npm start
```

You should see:
```
Metro waiting on exp://192.168.x.x:8081
› Press a │ open Android
› Press i │ open iOS simulator
› Press w │ open web

› Press r │ reload app
› Press m │ toggle menu
```

### Step 5: Run on Your Device

**Option A: Using Expo Go (Easiest)**
1. Install "Expo Go" app from App Store (iOS) or Play Store (Android)
2. Scan the QR code shown in terminal
3. App loads on your device!

**Option B: Android Emulator**
```bash
npm run android
```

**Option C: iOS Simulator (Mac only)**
```bash
npm run ios
```

## Verify Installation

After running `npm start`, you should see no errors and a QR code displayed.

Test the app:
1. Scan QR code with Expo Go
2. App loads and shows Login screen
3. Tap "Sign Up" to create account
4. Fill in display name, email, password
5. Tap "Create Account"
6. Check your email for verification
7. Login and explore!

## Common Issues

### Port 8081 is already in use
```bash
killall -9 node
npm start
```

### Dependencies installation failed
```bash
rm -rf node_modules package-lock.json
npm install
```

### Expo Go can't connect
- Ensure phone and computer are on same WiFi network
- Disable any VPN or firewall
- Try using tunnel mode: `npm start -- --tunnel`

### Metro bundler errors
```bash
npm start -- --clear
```

## File Structure Verification

Your project should have these files:
```
✅ App.tsx
✅ package.json
✅ app.json
✅ tsconfig.json
✅ babel.config.js
✅ .env.example
✅ setup.sh
✅ README.md
✅ QUICKSTART.md
✅ PROJECT_SUMMARY.md

✅ src/
  ✅ components/
    ✅ Button.tsx
    ✅ EmptyState.tsx
    ✅ LoadingSpinner.tsx
  ✅ contexts/
    ✅ AuthContext.tsx
  ✅ lib/
    ✅ supabase.ts
  ✅ navigation/
    ✅ AppNavigator.tsx
  ✅ screens/
    ✅ LoginScreen.tsx
    ✅ RegisterScreen.tsx
    ✅ ExploreScreen.tsx
    ✅ CreatorProfileScreen.tsx
    ✅ ContentDetailScreen.tsx
  ✅ types/
    ✅ index.ts
```

## Testing the App

### 1. Authentication
- [ ] Can register with email/password
- [ ] Can login with existing account
- [ ] Session persists after app restart

### 2. Explorer
- [ ] Content loads in grid
- [ ] Can scroll infinitely
- [ ] Can like content
- [ ] Can tap content to view details
- [ ] Can tap creator to view profile

### 3. Creator Profile
- [ ] Profile info displays
- [ ] Can follow/unfollow
- [ ] Content grid displays
- [ ] Can tap content

### 4. Content Details
- [ ] Content displays
- [ ] Can like
- [ ] Can view products
- [ ] Can navigate back

## Next Steps

After successful installation:

1. **Test basic flow:**
   - Register → Login → Explore → View Content

2. **Customize if needed:**
   - Update colors in screen files
   - Add your app icon and splash screen
   - Configure Google OAuth (optional)

3. **Read documentation:**
   - Check README.md for full features
   - Review QUICKSTART.md for quick tips
   - Read PROJECT_SUMMARY.md for overview

4. **Start developing:**
   - Add new features
   - Customize UI
   - Add more screens

## Support

If you encounter any issues:
1. Check the error message in Metro bundler
2. Review the console logs
3. Verify all dependencies are installed
4. Check Supabase connection

## Success! 🎉

If you can see the Login screen on your device, everything is working! You now have a fully functional React Native mobile app connected to your Supabase backend.

**Happy coding!** 💻📱✨
