import fs from "node:fs";
import "dotenv/config";

const googleIosClientId = process.env.GOOGLE_IOS_CLIENT_ID;
const googleIosUrlScheme = googleIosClientId
  ? `com.googleusercontent.apps.${googleIosClientId.replace(".apps.googleusercontent.com", "")}`
  : undefined;
const googleServicesFile = fs.existsSync("./google-services.json")
  ? "./google-services.json"
  : undefined;
const googleServiceInfoPlist = fs.existsSync("./GoogleService-Info.plist")
  ? "./GoogleService-Info.plist"
  : undefined;

export default {
  expo: {
    name: "Flairin mobile",
    slug: "Flairin-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#122033"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.flairin.mobile",
      ...(googleServiceInfoPlist
        ? { googleServicesFile: googleServiceInfoPlist }
        : {}),
      infoPlist: {
        NSCameraUsageDescription: "Allow Flairin to access your camera to take photos.",
        NSPhotoLibraryUsageDescription: "Allow Flairin to access your photo library to select photos."
      }
    },
    android: {
      ...(googleServicesFile ? { googleServicesFile } : {}),
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#122033"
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
    scheme: "flairin",
    extra: {
      eas: {
        projectId: "49876a25-692a-4183-9ada-fedb1138dbb7"
      },
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
      googleWebClientId: process.env.GOOGLE_WEB_CLIENT_ID,
      googleIosClientId: process.env.GOOGLE_IOS_CLIENT_ID,
      googleAndroidClientId: process.env.GOOGLE_ANDROID_CLIENT_ID,
    },
    plugins: [
      "expo-web-browser",
      [
        "@react-native-google-signin/google-signin",
        googleIosUrlScheme ? { iosUrlScheme: googleIosUrlScheme } : {},
      ],
    ]
  }
};
