declare module 'expo-constants' {
  interface ExpoConfigShape {
    scheme?: string;
    extra?: {
      supabaseUrl?: string;
      supabaseAnonKey?: string;
      googleWebClientId?: string;
      googleIosClientId?: string;
      googleAndroidClientId?: string;
      [key: string]: unknown;
    };
    android?: {
      package?: string;
    };
  }

  interface ConstantsShape {
    appOwnership?: string | null;
    executionEnvironment?: string | null;
    expoConfig?: ExpoConfigShape | null;
  }

  const Constants: ConstantsShape;
  export default Constants;
}
