/**
 * Firebase Initialization
 * Uses @react-native-firebase v23+ subpackage imports (modular API)
 * The native layer auto-initializes from google-services.json
 *
 * IMPORTANT: This requires native modules and will:
 * - Work in development/production builds (eas build)
 * - FAIL in Expo Go (no native modules available)
 */

let auth: any = null;
let db: any = null;
let initError: string | null = null;

try {
  // Use subpackage imports directly — they connect to the native-initialized app
  const authModule = require("@react-native-firebase/auth");
  const firestoreModule = require("@react-native-firebase/firestore");

  const authFn = authModule.default || authModule;
  const firestoreFn = firestoreModule.default || firestoreModule;

  auth = authFn();
  db = firestoreFn();
  console.log("✅ Firebase initialized successfully");
} catch (error) {
  initError =
    error instanceof Error ? error.message : "Firebase initialization failed";
  console.error("❌ Firebase initialization error:", initError);
}

export { auth, db, initError };
