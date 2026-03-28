import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import { supabase } from '../lib/supabase';
import { NavigationProp } from '@react-navigation/native';

WebBrowser.maybeCompleteAuthSession();

// Prefer an explicit Expo proxy redirect URI when running in Expo Go
const EXPO_USERNAME = 'fritchou';
const EXPO_SLUG = 'Flairin-mobile';
const PROXY_REDIRECT_URI = `https://auth.expo.io/@${EXPO_USERNAME}/${EXPO_SLUG}`;
const computedRedirectUri = AuthSession.makeRedirectUri();
const redirectUri = computedRedirectUri && computedRedirectUri.startsWith('https') ? computedRedirectUri : PROXY_REDIRECT_URI;

interface RegisterScreenProps {
  navigation: NavigationProp<any>;
}

export default function RegisterScreen({ navigation }: RegisterScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: Constants.expoConfig?.extra?.googleAndroidClientId,
    iosClientId: Constants.expoConfig?.extra?.googleIosClientId,
    webClientId: Constants.expoConfig?.extra?.googleWebClientId,
    redirectUri,
    responseType: 'id_token',
    scopes: ['openid', 'profile', 'email'],
  });

  React.useEffect(() => {
    console.log('[Auth] redirectUri (computed):', redirectUri);
    console.log('[Auth] request.redirectUri:', request?.redirectUri);
    console.log('[Auth] makeRedirectUri() default:', AuthSession.makeRedirectUri());
  }, [request]);

  React.useEffect(() => {
    if (response) {
      console.log('[AuthResponse] type:', response.type);
      if ('params' in response) {
        console.log('[AuthResponse] params:', response.params);
      }
      if ('authentication' in response) {
        console.log('[AuthResponse] authentication:', response.authentication);
      }
    }
  }, [response]);

  React.useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      handleGoogleSignUp(authentication?.idToken);
    }
  }, [response]);

  const handleGoogleSignUp = async (idToken: string | undefined) => {
    if (!idToken) return;

    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: idToken,
      });

      if (error) {
        Alert.alert('Error', error.message);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailRegister = async () => {
    if (!email || !password || !displayName) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      setLoading(true);
      
      // Sign up the user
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
        Alert.alert('Error', authError.message);
        return;
      }

      // Create profile as visitor by default
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            user_id: authData.user.id,
            display_name: displayName,
            role: 'visitor',
          });

        if (profileError) {
          console.error('Profile creation error:', profileError);
        }
      }

      Alert.alert(
        'Success',
        'Account created! Please check your email to verify your account.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <LinearGradient
          colors={['#667eea', '#764ba2']}
          style={styles.gradient}
        >
          <View style={styles.brandSection}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoIcon}>⭐</Text>
            </View>
            <Text style={styles.brandTitle}>Compte Visiteur</Text>
            <Text style={styles.brandSubtitle}>Créez votre compte gratuit pour découvrir les meilleures recommandations</Text>
          </View>

          <View style={styles.formContainer}>
            <TouchableOpacity
              style={styles.googleButton}
              onPress={() => promptAsync()}
              disabled={!request || loading}
            >
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.googleButtonText}>Continuer avec Google</Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OU PAR EMAIL</Text>
              <View style={styles.dividerLine} />
            </View>

            <Text style={styles.sectionTitle}>👤 Informations personnelles</Text>
            
            <Text style={styles.inputLabel}>Nom d'affichage *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Votre nom"
                placeholderTextColor="#999"
                value={displayName}
                onChangeText={setDisplayName}
              />
            </View>

            <Text style={styles.inputLabel}>Email *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="votre@email.com"
                placeholderTextColor="#999"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={styles.inputLabel}>Mot de passe *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#999"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <Text style={styles.inputLabel}>Confirmer le mot de passe *</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor="#999"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </View>

            <View style={styles.benefitsBox}>
              <Text style={styles.benefitsTitle}>Avec votre compte visiteur :</Text>
              <Text style={styles.benefitItem}>• Accès gratuit à tous les contenus</Text>
              <Text style={styles.benefitItem}>• Création de listes de favoris</Text>
              <Text style={styles.benefitItem}>• Notifications des nouvelles offres</Text>
              <Text style={styles.benefitItem}>• Accès aux offres exclusives</Text>
            </View>

            <TouchableOpacity
              style={styles.registerButton}
              onPress={handleEmailRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.registerButtonText}>Créer mon compte gratuit</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signInLink}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.signInText}>
                Déjà un compte ?{' '}
                <Text style={styles.signInTextBold}>Se connecter</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  gradient: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: '#f8f9fa',
  },
  brandSection: {
    alignItems: 'center',
    marginTop: 50,
    marginBottom: 30,
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoIcon: {
    fontSize: 32,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  brandSubtitle: {
    fontSize: 13,
    color: '#6c757d',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 40,
  },
  googleButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dadce0',
    marginBottom: 16,
  },
  googleIcon: {
    fontSize: 20,
    fontWeight: 'bold',
    marginRight: 12,
    color: '#4285f4',
  },
  googleButtonText: {
    color: '#3c4043',
    fontSize: 15,
    fontWeight: '500',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e9ecef',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#6c757d',
    fontSize: 11,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 16,
    marginTop: 8,
  },
  inputLabel: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 8,
    fontWeight: '500',
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 14,
    fontSize: 15,
    color: '#212529',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  benefitsBox: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
  },
  benefitsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  benefitItem: {
    fontSize: 13,
    color: '#495057',
    marginBottom: 6,
    lineHeight: 20,
  },
  registerButton: {
    backgroundColor: '#2c3e50',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  signInLink: {
    alignItems: 'center',
  },
  signInText: {
    color: '#6c757d',
    fontSize: 14,
  },
  signInTextBold: {
    color: '#667eea',
    fontWeight: 'bold',
  },
});
