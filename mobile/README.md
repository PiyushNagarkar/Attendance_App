# Attendly Campus mobile check-in

This Expo app is for student sign-in and QR attendance. The existing Vite website remains the admin and teacher portal. Student check-ins use Firebase App Check backed by Google Play Integrity on Android and Apple App Attest (with DeviceCheck fallback) on iPhone. The mobile app stores its account token and device binding ID in Android Keystore-backed storage / iOS Keychain storage.

## Required account and platform setup

The app source is prepared, but production attestation cannot issue tokens until the owner configures Firebase and app-signing accounts:

1. Create or choose a Firebase project. Add Android and Apple apps with package/bundle ID `com.piyush.attendlycampus`.
2. Download `google-services.json` and `GoogleService-Info.plist` into this folder. These files are ignored by Git and must not be committed.
3. In Firebase Console → App Check, register the Android app with **Play Integrity** and the Apple app with **App Attest** (DeviceCheck fallback is configured in code). Use the **debug** provider for development builds and register each development device's debug token in Firebase.
4. In Google Play Console / Google Cloud, link the Android application to the Google Cloud project used by Play Integrity. For Apple production builds, configure the App Attest capability for the Apple app ID. EAS builds require the owner's Expo account and signing credentials.
5. Create a Firebase service account for backend verification. Grant **Firebase App Check Token Verifier** for one-time-token replay protection. Upload the JSON as a Render secret file, for example `/etc/secrets/firebase-service-account.json`.
6. Add these Render variables after the app IDs are registered:

   ```text
   FIREBASE_SERVICE_ACCOUNT_PATH=/etc/secrets/firebase-service-account.json
   APP_CHECK_ALLOWED_APP_IDS=<Android Firebase App ID>,<Apple Firebase App ID>
   APP_CHECK_ENFORCED=true
   ```

   `APP_CHECK_ALLOWED_APP_IDS` contains the two Firebase App IDs shown in Firebase project settings, comma-separated. Never put the service-account JSON or private key in Git.

## Install and build

From this `mobile` folder:

```sh
npm install
npx expo install --check
npx eas-cli login
npx eas-cli init
npx eas-cli build --profile development --platform android
npx eas-cli build --profile development --platform ios
```

Use the EAS build links to install development builds on physical phones. Native App Check providers do not work in Expo Go; development builds use Firebase's debug provider. After Firebase setup and device testing, build the `production` profile for store/TestFlight distribution.

The app currently uses the production backend URL. To point a development build at another backend, set `EXPO_PUBLIC_API_URL` before building. For example, create a local `.env` from `.env.example` and edit the URL.

## Safe rollout order

1. Configure Firebase app IDs and debug providers.
2. Install backend dependencies and add the Render secret file plus `APP_CHECK_ALLOWED_APP_IDS`, leaving `APP_CHECK_ENFORCED=false` temporarily.
3. Build and test Android and iPhone apps with real Firebase App Check tokens.
4. Set `APP_CHECK_ENFORCED=true` only when students are ready to check in through the mobile app. This enforcement affects only `POST /student/check-in`; admin and teacher website APIs remain available. Student attendance scans from the old website will then be rejected.
5. If a student's account was previously bound to a web-browser ID, reset it once through the admin-only `POST /admin/users/{user_id}/reset-device` endpoint, then have the student sign in and scan from their phone. New device bindings remain until an admin resets them.

App Check proves that a request comes from an app registered in this Firebase project and passes the platform's integrity provider. The separate SecureStore ID limits an account to its first registered phone in normal use. Neither signal proves physical classroom presence; the existing QR rotation, enrollment check, GPS geofence, and teacher review continue to handle that.
