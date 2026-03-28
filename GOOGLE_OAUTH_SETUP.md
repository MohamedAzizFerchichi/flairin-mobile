# Configuration Google OAuth - Guide Complet

Ce guide explique comment créer et configurer les trois identifiants Google OAuth nécessaires pour votre application mobile.

## Prérequis

- Un compte Google
- Accès à [Google Cloud Console](https://console.cloud.google.com)
- Les informations de votre application (package Android, bundle iOS)

---

## Étape 1 : Utiliser le projet Google Cloud existant

✅ **Votre projet existe déjà : "gen-lang-client-0641007332"**

1. Allez sur [Google Cloud Console](https://console.cloud.google.com/apis/credentials?project=gen-lang-client-0641007332)
2. Sélectionnez le projet **"gen-lang-client-0641007332"** dans le sélecteur en haut
3. Vous avez déjà un client Web OAuth 2.0 nommé **"flairin"**

---

## Étape 2 : Configurer l'écran de consentement OAuth

1. Dans Google Cloud Console, allez dans **APIs & Services** → **OAuth consent screen**
2. Sélectionnez **"External"** (pour le développement et les utilisateurs externes)
3. Cliquez sur **"Create"**

### Remplissez les informations :

- **App name** : Flairin (ou LinkCreator Mobile)
- **User support email** : Votre email
- **Developer contact information** : Votre email
- **App logo** : (Optionnel)

4. Cliquez sur **"Save and Continue"**
5. **Scopes** : Cliquez sur **"Save and Continue"** (pas besoin d'ajouter de scopes pour l'instant)
6. **Test users** : Ajoutez votre email et ceux des testeurs
7. Cliquez sur **"Save and Continue"**
8. Vérifiez le résumé et cliquez sur **"Back to Dashboard"**

---

## Étape 3 : Utiliser l'ID Client Web existant

✅ **Vous avez déjà un client Web nommé "flairin"**

### 3.1 Récupérer le Client ID existant

1. Allez dans **APIs & Services** → **Credentials**
2. Trouvez le client **"flairin"** (Type: Application Web)
3. Cliquez sur le nom pour voir les détails
4. **Copiez le Client ID complet** (commence par `52890389927-...`)

### 3.2 Vérifier/Ajouter les URIs de redirection

**Name** : flairin

**Authorized JavaScript origins** :
```
http://localhost:19006
https://localhost:19006
```

**Authorized redirect URIs** :
```
https://auth.expo.io/@VOTRE-USERNAME/VOTRE-APP-SLUG
http://localhost:19006
```

> **Note** : Remplacez `VOTRE-USERNAME` et `VOTRE-APP-SLUG` par vos valeurs Expo
> - Username : votre nom d'utilisateur Expo
> - App slug : trouvé dans `app.json` sous la clé `"slug"`

4. Cliquez sur **"Save"** si vous avez modifié les URIs
5. **Copiez le Client ID complet** (format : `52890389927-xxxxxxx.apps.googleusercontent.com`)

### 3.3 Ajouter dans .env

```env
GOOGLE_WEB_CLIENT_ID=52890389927-xxxxxxx.apps.googleusercontent.com
```

> **Note** : Remplacez `xxxxxxx` par le reste de votre Client ID réel visible dans la console

---

## Étape 4 : Créer l'ID Client Android

### 4.1 Trouver le package name Android

✅ **Votre package Android : `com.flairin.mobile`**

Vous pouvez le vérifier dans `app.json` :
```json
{
  "expo": {
    "android": {
      "package": "com.flairin.mobile"
    }
  }
}
```

OU dans `android/app/src/main/AndroidManifest.xml` :
```xml
<manifest package="com.flairin.mobile">
```

### 4.2 Obtenir le SHA-1 fingerprint

**Pour le debug keystore** (développement) :

```bash
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

OU utilisez cette commande plus simple :

```bash
keytool -keystore ~/.android/debug.keystore -list -v
```
Mot de passe : `android`

**Pour le release keystore** (production) :

```bash
keytool -list -v -keystore /chemin/vers/votre/keystore.jks -alias votre-alias
```

Dans le résultat, cherchez et copiez la ligne **SHA1** :
```
Certificate fingerprints:
     SHA1: AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD
     SHA256: ...
```

📋 **Copiez uniquement la valeur SHA1** (sans "SHA1:")

### 4.3 Créer l'ID client Android

1. Allez dans **APIs & Services** → **Credentials** dans le projet **gen-lang-client-0641007332**
2. Cliquez sur **"Create Credentials"** → **"OAuth client ID"**
3. Sélectionnez **"Android"**
4. Remplissez le formulaire :

**Type d'application** : Android (déjà sélectionné)

**Nom** : `Flairin` (ou `flairin-android`)
- Ce nom sert uniquement à identifier le client dans la console

**Nom du package** : `com.flairin.mobile`
- ⚠️ IMPORTANT : Utilisez exactement `com.flairin.mobile` (pas `com.example`)

**Empreinte numérique du certificat SHA-1** : Collez le SHA-1 obtenu à l'étape 4.2
- Format : `AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD`

4. Cliquez sur **"Create"**
5. **Copiez le Client ID** qui apparaît

### 4.4 Ajouter dans .env

```env
GOOGLE_ANDROID_CLIENT_ID=votre-android-client-id.apps.googleusercontent.com
```

### 4.5 Télécharger google-services.json (Important pour Android)

1. Dans Google Cloud Console, cliquez sur votre client Android
2. Téléchargez le fichier **google-services.json**
3. Placez-le dans : `android/app/google-services.json`

---

## Étape 5 : Créer l'ID Client iOS

### 5.1 Trouver le Bundle ID iOS

✅ **Votre bundle iOS : `com.flairin.mobile`**

Vous pouvez le vérifier dans `app.json` :
```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.flairin.mobile"
    }
  }
}
```

OU dans Xcode : Target → General → Bundle Identifier

### 5.2 Créer l'ID client iOS

1. Allez dans **APIs & Services** → **Credentials** dans le projet **gen-lang-client-0641007332**
2. Cliquez sur **"Create Credentials"** → **"OAuth client ID"**
3. Sélectionnez **"iOS"**
4. Remplissez le formulaire :

**Name** : `Flairin` (ou `flairin-ios`)

**Bundle ID** : `com.flairin.mobile`
- ⚠️ IMPORTANT : Utilisez exactement `com.flairin.mobile`

4. Cliquez sur **"Create"**
5. **Copiez le Client ID** qui apparaît

### 5.3 Ajouter dans .env

```env
GOOGLE_IOS_CLIENT_ID=votre-ios-client-id.apps.googleusercontent.com
```

### 5.4 Télécharger GoogleService-Info.plist (Important pour iOS)

1. Dans Google Cloud Console, cliquez sur votre client iOS
2. Téléchargez le fichier **GoogleService-Info.plist**
3. Placez-le dans : `ios/LinkCreator/GoogleService-Info.plist`
4. Ajoutez-le au projet Xcode si nécessaire

---

## Étape 6 : Vérification finale

Votre fichier `.env` doit maintenant ressembler à :

```env
SUPABASE_URL=https://nfnikvbjskckrsyewoqa.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
GOOGLE_WEB_CLIENT_ID=123456789-abc123.apps.googleusercontent.com
GOOGLE_IOS_CLIENT_ID=123456789-xyz789.apps.googleusercontent.com
GOOGLE_ANDROID_CLIENT_ID=123456789-def456.apps.googleusercontent.com
```

---

## Étape 7 : Tester l'intégration

### Pour Expo Go (développement rapide)

```bash
npx expo start -c
```

Utilisez le **Web Client ID** avec `useProxy: true` dans AuthSession.

### Pour builds natifs (Android)

```bash
npx expo run:android
```

### Pour builds natifs (iOS)

```bash
npx expo run:ios
```

### Pour EAS Build (production)

```bash
eas build --platform android
eas build --platform ios
```

---

## Troubleshooting

### Erreur "OAuth client not found"
- Vérifiez que vous utilisez le bon Client ID pour chaque plateforme
- Vérifiez que le package/bundle ID correspond exactement

### Erreur "Invalid SHA-1"
- Régénérez le SHA-1 avec la commande keytool
- Pour production, utilisez le SHA-1 du keystore de release

### Erreur "Redirect URI mismatch"
- Vérifiez que l'URI de redirection est bien configurée dans Google Cloud Console
- Format Expo : `https://auth.expo.io/@username/app-slug`

### Google Sign-In ne fonctionne pas sur Android
- Assurez-vous que `google-services.json` est dans `android/app/`
- Vérifiez que le SHA-1 du keystore est bien ajouté
- Rebuild l'app après l'ajout du fichier

---

## Ressources utiles

- [Google Cloud Console](https://console.cloud.google.com)
- [Expo AuthSession Documentation](https://docs.expo.dev/versions/latest/sdk/auth-session/)
- [Google Sign-In for Android](https://developers.google.com/identity/sign-in/android/start)
- [Google Sign-In for iOS](https://developers.google.com/identity/sign-in/ios/start)

---

## Notes importantes

⚠️ **Sécurité** :
- Ne commitez jamais les fichiers `google-services.json` ou `GoogleService-Info.plist` dans un repository public
- Ajoutez-les à `.gitignore`
- Pour la production, utilisez des keystores sécurisés avec des mots de passe forts

📝 **Pour chaque environnement** :
- Développement : utilisez le SHA-1 du debug keystore
- Production : créez un nouveau client Android avec le SHA-1 du release keystore

🔄 **Après modification** :
- Toute modification des Client IDs nécessite un rebuild de l'application
- Redémarrez Metro bundler : `npx expo start -c`
