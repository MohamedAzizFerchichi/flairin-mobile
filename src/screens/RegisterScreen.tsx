import React, { useState } from "react";
import {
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
import { ArrowRight, Lock, Mail, User } from "lucide-react-native";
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

interface RegisterScreenProps {
  navigation: NavigationProp<any>;
}

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const { width } = useWindowDimensions();
  const frameWidth = Math.min(width - spacing.xl * 2, 440);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoogleRegister = async () => {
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

  const handleEmailRegister = async () => {
    if (!email || !password || !displayName) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName,
          },
        },
      });

      if (authError) {
        Alert.alert("Error", authError.message);
        return;
      }

      if (authData.user) {
        const { error: profileError } = await supabase.from("profiles").insert({
          user_id: authData.user.id,
          display_name: displayName,
          role: "visitor",
        });

        if (profileError) {
          console.error("Profile creation error:", profileError);
        }
      }

      Alert.alert(
        "Success",
        "Account created. Check your inbox to verify your email.",
        [{ text: "OK", onPress: () => navigation.navigate("Login") }],
      );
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
              <Text style={styles.formEyebrow}>Create profile</Text>
              <Text style={styles.formTitle}>Open your visitor account</Text>
              <Text style={styles.formSubtitle}>
                Start with Google or create an email account for the mobile app.
              </Text>

              <TouchableOpacity
                style={styles.googleButton}
                onPress={handleGoogleRegister}
                disabled={loading}
                activeOpacity={0.92}
              >
                <View style={styles.googleIconWrap}>
                  <Text style={styles.googleIcon}>G</Text>
                </View>
                <Text style={styles.googleButtonText}>Continuer avec Google</Text>
                <ArrowRight size={18} color={palette.ink} />
              </TouchableOpacity>

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or continue with email</Text>
                <View style={styles.dividerLine} />
              </View>

              <Text style={styles.fieldLabel}>Display name</Text>
              <View style={styles.inputShell}>
                <User size={18} color={palette.inkSoft} />
                <TextInput
                  style={styles.input}
                  placeholder="How should Flairin show your name?"
                  placeholderTextColor={palette.inkSoft}
                  value={displayName}
                  onChangeText={setDisplayName}
                />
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
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={palette.inkSoft}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              <Text style={styles.fieldLabel}>Confirm password</Text>
              <View style={styles.inputShell}>
                <Lock size={18} color={palette.inkSoft} />
                <TextInput
                  style={styles.input}
                  placeholder="Repeat your password"
                  placeholderTextColor={palette.inkSoft}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                />
              </View>

              <View style={styles.helperCard}>
                <Text style={styles.helperText}>
                  Visitor accounts can browse content, save favorites, and follow
                  creators after sign-in.
                </Text>
              </View>

              <Button
                title="Creer mon compte"
                onPress={handleEmailRegister}
                loading={loading}
                style={styles.primaryButton}
              />

              <TouchableOpacity
                style={styles.switchRow}
                onPress={() => navigation.navigate("Login")}
              >
                <Text style={styles.switchText}>Already have an account?</Text>
                <Text style={styles.switchCta}>Sign in</Text>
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
    paddingVertical: spacing.xl,
  },
  orb: {
    position: "absolute",
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  orbOne: {
    top: 80,
    left: -10,
    width: 200,
    height: 200,
  },
  orbTwo: {
    right: -20,
    bottom: 120,
    width: 180,
    height: 180,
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
    padding: spacing.md,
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
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "800",
    marginBottom: spacing.xs,
  },
  formSubtitle: {
    color: palette.inkMuted,
    fontSize: 14,
    lineHeight: 19,
    marginBottom: spacing.md,
  },
  googleButton: {
    minHeight: 50,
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
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing.md,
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
    minHeight: 48,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.line,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    marginLeft: spacing.sm,
    color: palette.ink,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
  helperCard: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceTint,
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: palette.line,
  },
  helperText: {
    color: palette.inkMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  primaryButton: {
    marginBottom: spacing.sm,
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
