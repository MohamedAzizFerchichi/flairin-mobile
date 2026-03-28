# Link Creator Mobile - Quick Start Guide

## Installation

1. **Navigate to the mobile app directory:**
   ```bash
   cd /home/medaziz/Documents/Freelance/chaclink/link-creator-mobile
   ```

2. **Run the setup script:**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

   Or manually install:
   ```bash
   npm install
   cp .env.example .env
   ```

3. **Configure Google OAuth (Optional):**
   - Edit `.env` file
   - Add your Google OAuth credentials
   - See README.md for detailed instructions

4. **Start the development server:**
   ```bash
   npm start
   ```

5. **Run on your device:**
   - Install Expo Go app on your mobile device
   - Scan the QR code displayed in the terminal
   - The app will load on your device

## Testing Without Google OAuth

The app works perfectly fine with just email/password authentication. Google OAuth is optional. You can:

1. Start the app with `npm start`
2. Use the Register screen to create an account
3. Use the Login screen to sign in
4. Explore content, profiles, and features

## Features Available

✅ **Authentication**
- Email/Password login and registration
- Google OAuth (when configured)
- Session persistence

✅ **Explorer**
- Browse content with infinite scroll
- Like content
- View content details
- Pull to refresh

✅ **Creator Profiles**
- View creator information
- Follow/unfollow creators
- See creator's content
- Access social media links

✅ **Content Details**
- View full content
- See product information
- Like and share
- View creator profile

## Development Commands

```bash
# Start Expo development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Clear cache and restart
npm start -- -c
```

## Troubleshooting

**Port already in use:**
```bash
# Kill the process using port 19000
killall -9 node
npm start
```

**Dependencies issues:**
```bash
rm -rf node_modules
npm install
```

**Expo Go not connecting:**
- Ensure both computer and mobile device are on the same network
- Try scanning the QR code again
- Restart Expo Go app

## Using with Your Web App Supabase

The mobile app is already configured to use the same Supabase instance as your web app:
- URL: `https://nfnikvbjskckrsyewoqa.supabase.co`
- All data is shared between web and mobile
- User accounts work on both platforms

## Next Steps

After the app is running:
1. Create an account or login
2. Browse the Explorer page
3. Like content and follow creators
4. View content details
5. Check creator profiles

For more detailed information, see the main README.md file.
