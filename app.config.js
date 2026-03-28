import 'dotenv/config';

export default {
  expo: {
    name: "Flairin mobile",
    slug: "Flairin-mobile",
    owner: "fritchou",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#667eea"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.flairin.mobile",
      infoPlist: {
        NSCameraUsageDescription: "Allow Flairin to access your camera to take photos.",
        NSPhotoLibraryUsageDescription: "Allow Flairin to access your photo library to select photos."
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#667eea"
      },
      package: "com.flairin.mobile",
      permissions: [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    scheme: "linkcreator",
    extra: {
      eas: {
        projectId: "your-project-id-here"
      },
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
      googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID,
      googleIosClientId: process.env.GOOGLE_IOS_CLIENT_ID,
      googleAndroidClientId: process.env.GOOGLE_ANDROID_CLIENT_ID,
      // Add this to help with Expo Go OAuth
      useProxy: true,
    },
    plugins: [
      "expo-web-browser"
    ]
  }
};
