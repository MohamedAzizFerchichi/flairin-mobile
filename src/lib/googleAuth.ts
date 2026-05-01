import Constants from "expo-constants";
import { Platform } from "react-native";
import { supabase } from "./supabase";

let isConfigured = false;

type GoogleSigninModule = typeof import("@react-native-google-signin/google-signin");

function isExpoGo() {
  const appOwnership = (Constants as { appOwnership?: string | null })
    .appOwnership;
  const executionEnvironment = (
    Constants as { executionEnvironment?: string | null }
  ).executionEnvironment;

  return appOwnership === "expo" || executionEnvironment === "storeClient";
}

function configureGoogleSignin() {
  if (isConfigured) {
    return;
  }

  const { GoogleSignin } = getGoogleSigninModule();
  const webClientId = Constants.expoConfig?.extra?.googleWebClientId;

  if (!webClientId) {
    throw new Error("Missing GOOGLE_WEB_CLIENT_ID in app config.");
  }

  GoogleSignin.configure({
    webClientId,
    iosClientId: Constants.expoConfig?.extra?.googleIosClientId,
  });

  isConfigured = true;
}

function getGoogleSigninModule(): GoogleSigninModule {
  return require("@react-native-google-signin/google-signin");
}

async function clearGoogleSession() {
  if (isExpoGo()) {
    return;
  }

  configureGoogleSignin();
  const { GoogleSignin } = getGoogleSigninModule();
  const currentUser = await GoogleSignin.getCurrentUser();

  if (!currentUser) {
    return;
  }

  // Clear the cached native Google session so signIn() shows the chooser again.
  await GoogleSignin.signOut();
}

function isDeveloperError(error: unknown) {
  const code = String(
    (error as { code?: string | number } | undefined)?.code ?? "",
  );
  const message = String(
    (error as { message?: string } | undefined)?.message ?? "",
  ).toLowerCase();

  return code === "10" || message.includes("developer_error");
}

function createDeveloperError() {
  const androidPackageName = Constants.expoConfig?.android?.package;

  if (Platform.OS !== "android") {
    return new Error("Google sign-in is not configured correctly for this app.");
  }

  return new Error(
    `Google sign-in is not configured for this Android build. Verify the Android OAuth client for package ${androidPackageName} includes this build's signing SHA-1 fingerprint. If this app was installed from an EAS development build, use the EAS signing SHA-1 instead of the local debug keystore fingerprint, then rebuild the development app.`,
  );
}

export async function signInToSupabaseWithGoogle(): Promise<
  "success" | "cancelled"
> {
  if (isExpoGo()) {
    throw new Error(
      "Google sign-in requires a development build or production app. Expo Go is not supported.",
    );
  }

  configureGoogleSignin();
  const { GoogleSignin, statusCodes } = getGoogleSigninModule();

  try {
    await GoogleSignin.hasPlayServices({
      showPlayServicesUpdateDialog: true,
    });

    await clearGoogleSession();

    const userInfo = await GoogleSignin.signIn();

    if (!userInfo.idToken) {
      throw new Error(
        "Google did not return an ID token. Check GOOGLE_WEB_CLIENT_ID in your Expo config.",
      );
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: userInfo.idToken,
    });

    if (error) {
      throw error;
    }

    return "success";
  } catch (error: any) {
    if (error?.code === statusCodes.SIGN_IN_CANCELLED) {
      return "cancelled";
    }

    if (error?.code === statusCodes.IN_PROGRESS) {
      throw new Error("Google sign-in is already in progress.");
    }

    if (error?.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error(
        "Google Play Services is not available or needs an update.",
      );
    }

    if (isDeveloperError(error)) {
      throw createDeveloperError();
    }

    throw error;
  }
}

export async function signOutFromGoogle(): Promise<void> {
  try {
    await clearGoogleSession();
  } catch {
    // Supabase logout should still complete even if Google had no cached session.
  }
}
