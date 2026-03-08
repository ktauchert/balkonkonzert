/**
 * Google Sign-In Authentication
 * Direct Firebase + Google Sign-In integration for React Native
 *
 * Works in development/production builds with native modules.
 * Will fail with clear errors if Firebase is not available.
 */

import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { auth as firebaseAuth } from "./firebase";

type FirebaseAuthTypes = { User: any };

/**
 * Initialize Google Sign-In
 * Call this once on app startup
 */
export function initializeGoogleSignIn(webClientId: string): void {
  try {
    GoogleSignin.configure({
      webClientId,
      offlineAccess: true,
      scopes: ["profile", "email"],
    });
  } catch (error) {
    console.error("Error configuring Google Sign-In:", error);
  }
}

/**
 * Sign in with Google
 */
export async function signInWithGoogle(): Promise<any> {
  if (!firebaseAuth) {
    throw new Error(
      "Firebase not initialized. Please check native build configuration.",
    );
  }

  try {
    await GoogleSignin.hasPlayServices();
    const userInfo = await GoogleSignin.signIn();

    if (!userInfo.data?.idToken) {
      throw new Error("No ID token received from Google");
    }

    // Sign in to Firebase with Google ID token
    // auth.GoogleAuthProvider is a static class on the module default export
    const authFn = require("@react-native-firebase/auth").default;
    const credential = authFn.GoogleAuthProvider.credential(
      userInfo.data.idToken,
    );
    const result = await firebaseAuth.signInWithCredential(credential);
    return result.user;
  } catch (error: any) {
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      throw new Error("Sign in cancelled");
    } else if (error.code === statusCodes.IN_PROGRESS) {
      throw new Error("Sign in in progress");
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      throw new Error("Google Play Services not available");
    } else {
      console.error("Google Sign-In error:", error);
      throw error;
    }
  }
}

/**
 * Sign out from Firebase and Google
 */
export async function signOut(): Promise<void> {
  if (!firebaseAuth) {
    throw new Error("Firebase not initialized");
  }

  try {
    await GoogleSignin.revokeAccess();
    await GoogleSignin.signOut();
    await firebaseAuth.signOut();
  } catch (error) {
    console.error("Sign out error:", error);
    throw error;
  }
}

/**
 * Get current user
 */
export function getCurrentUser(): any {
  if (!firebaseAuth) {
    return null;
  }
  return firebaseAuth.currentUser;
}

/**
 * Listen to auth state changes
 */
export function onAuthStateChange(callback: (user: any) => void) {
  if (!firebaseAuth) {
    throw new Error("Firebase not initialized");
  }
  return firebaseAuth.onAuthStateChanged(callback);
}

/**
 * Get user's ID token
 */
export async function getUserIdToken(): Promise<string | undefined> {
  if (!firebaseAuth) {
    return undefined;
  }

  try {
    return await firebaseAuth.currentUser?.getIdToken();
  } catch (error) {
    console.error("Error getting ID token:", error);
    return undefined;
  }
}
