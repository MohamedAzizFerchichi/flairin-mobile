import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, Lock, Mail } from "lucide-react-native";
import { NavigationProp } from "@react-navigation/native";
import Button from "../components/Button";
import { signInToSupabaseWithGoogle } from "../lib/googleAuth";
import { supabase } from "../lib/supabase";
import {
  gradients,
  palette,
  radii,
  shadows,
  spacing,
} from "../theme";

interface LoginScreenProps {
  navigation: NavigationProp<any>;
}

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const { width } = useWindowDimensions();
  const frameWidth = Math.min(width - spacing.xl * 2, 440);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      const result = await signInToSupabaseWithGoogle();

      if (result === "cancelled") {
        return;
      }
    } catch (error: any) {
      Alert.alert("Google Sign-In", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert("Error", error.message);
      }
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <LinearGradient colors={gradients.hero} style={styles.canvas}>
        <View style={[styles.orb, styles.orbOne]} />
        <View style={[styles.orb, styles.orbTwo]} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.frame, { width: frameWidth }]}>
            <View style={styles.formPanel}>
              <Text style={styles.formEyebrow}>Welcome back</Text>
              <Text style={styles.formTitle}>Sign in to your account</Text>
              <Text style={styles.formSubtitle}>
                Continue with Google or use your email and password.
              </Text>

              <TouchableOpacity
                style={styles.googleButton}
                onPress={handleGoogleLogin}
                disabled={loading}
                activeOpacity={0.92}
              >
                <View style={styles.googleIconWrap}>
                  <Text style={styles.googleIcon}>G</Text>
                </View>
                <Text style={styles.googleButtonText}>Continuer avec Google</Text>
                <ArrowRight size={18} color={palette.ink} />
              </TouchableOpacity>

              <View style={styles.helperCard}>
                <Text style={styles.helperText}>
                  Google sign-in is available for visitor accounts and keeps the
                  native in-app account picker flow.
                </Text>
              </View>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or use email</Text>
                <View style={styles.dividerLine} />
              </View>

              <Text style={styles.fieldLabel}>Email</Text>
              <View style={styles.inputShell}>
                <Mail size={18} color={palette.inkSoft} />
                <TextInput
                  style={styles.input}
                  placeholder="name@example.com"
                  placeholderTextColor={palette.inkSoft}
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                />
              </View>

              <Text style={styles.fieldLabel}>Password</Text>
              <View style={styles.inputShell}>
                <Lock size={18} color={palette.inkSoft} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor={palette.inkSoft}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <TouchableOpacity style={styles.ghostLink}>
                <Text style={styles.ghostLinkText}>Forgot password?</Text>
              </TouchableOpacity>

              <Button
                title="Se connecter"
                onPress={handleEmailLogin}
                loading={loading}
                style={styles.primaryButton}
              />

              <TouchableOpacity
                style={styles.switchRow}
                onPress={() => navigation.navigate("Register")}
              >
                <Text style={styles.switchText}>No account yet?</Text>
                <Text style={styles.switchCta}>Create one</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.ink,
  },
  canvas: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  orb: {
    position: "absolute",
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  orbOne: {
    top: 120,
    right: -40,
    width: 200,
    height: 200,
  },
  orbTwo: {
    bottom: 80,
    left: -30,
    width: 160,
    height: 160,
  },
  frame: {
    alignSelf: "center",
    justifyContent: "center",
  },
  formPanel: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    backgroundColor: palette.surfaceStrong,
    borderRadius: radii.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    ...shadows.card,
  },
  formEyebrow: {
    color: palette.accentStrong,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: spacing.xs,
  },
  formTitle: {
    color: palette.ink,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800",
    marginBottom: spacing.xs,
  },
  formSubtitle: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  googleButton: {
    minHeight: 58,
    backgroundColor: palette.surface,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: palette.lineStrong,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...shadows.soft,
  },
  googleIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: palette.accentSoft,
  },
  googleIcon: {
    color: palette.accentStrong,
    fontSize: 18,
    fontWeight: "800",
  },
  googleButtonText: {
    flex: 1,
    color: palette.ink,
    fontSize: 15,
    fontWeight: "700",
    marginHorizontal: spacing.md,
  },
  helperCard: {
    marginTop: spacing.md,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceTint,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: palette.line,
  },
  helperText: {
    color: palette.inkMuted,
    fontSize: 13,
    lineHeight: 20,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: palette.line,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    color: palette.inkSoft,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  fieldLabel: {
    color: palette.ink,
    fontSize: 13,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  inputShell: {
    minHeight: 56,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    marginLeft: spacing.sm,
    color: palette.ink,
    fontSize: 15,
    paddingVertical: spacing.md,
  },
  ghostLink: {
    alignSelf: "flex-end",
    marginBottom: spacing.lg,
  },
  ghostLinkText: {
    color: palette.accentStrong,
    fontSize: 13,
    fontWeight: "700",
  },
  primaryButton: {
    marginBottom: spacing.lg,
  },
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  switchText: {
    color: palette.inkMuted,
    fontSize: 14,
  },
  switchCta: {
    marginLeft: spacing.xs,
    color: palette.ink,
    fontSize: 14,
    fontWeight: "800",
  },
});
