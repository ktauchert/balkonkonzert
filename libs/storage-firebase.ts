/**
 * Firestore-based Feeding Storage
 * Synchronizes feeding stations with Firebase Firestore
 * Fallback to AsyncStorage when offline or Firebase unavailable
 *
 * NOTE: Firestore operations work in development/production builds.
 * If Firebase fails, gracefully falls back to local cache.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth as firebaseAuth, db as firebaseDb } from "./firebase";
import {
  deleteFeedingStation,
  FeedingStation,
  getFeedingStations,
  saveFeedingStation,
} from "./storage";

export type { FeedingStation };
export const CACHE_KEY = "feeding_cache";

const FEEDING_COLLECTION = "feedingStations";

/**
 * Get user ID (ensures user is authenticated)
 */
function getUserId(): string {
  if (!firebaseAuth) {
    throw new Error("Firebase not initialized");
  }
  const user = firebaseAuth.currentUser;
  if (!user) throw new Error("User not authenticated");
  return user.uid;
}

/**
 * Get all feeding stations for current user
 */
export async function getFeedingStationsFromFirestore(): Promise<
  FeedingStation[]
> {
  try {
    // Only try Firestore if both are available
    if (!firebaseDb || !firebaseAuth) {
      throw new Error("Firebase not available");
    }

    const userId = getUserId();

    const querySnapshot = await firebaseDb
      .collection(FEEDING_COLLECTION)
      .where("userId", "==", userId)
      .get();

    const stations: FeedingStation[] = [];
    querySnapshot.forEach((doc: any) => {
      const data = doc.data();
      stations.push({
        id: doc.id,
        name: data.name,
        content: data.content,
        intervalDays: data.intervalDays,
        lastFed: typeof data.lastFed === "number" ? data.lastFed : undefined,
        createdAt:
          typeof data.createdAt === "number" ? data.createdAt : Date.now(),
        updatedAt:
          typeof data.updatedAt === "number" ? data.updatedAt : Date.now(),
      });
    });

    // Cache locally for offline support
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(stations));
    return stations;
  } catch (error) {
    console.warn("Error fetching from Firestore, using cache:", error);
    // Fallback to cached data
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  }
}

/**
 * Save a feeding station to Firestore
 */
export async function saveFeedingStationToFirestore(
  station: FeedingStation,
): Promise<string> {
  try {
    // Only try Firestore if available
    if (!firebaseDb) {
      return station.id || "local_" + Date.now();
    }

    const userId = getUserId();
    const now = Date.now();

    const docData = {
      userId,
      name: station.name,
      content: station.content,
      intervalDays: station.intervalDays,
      lastFed: station.lastFed || null,
      createdAt: station.createdAt || now,
      updatedAt: now,
    };

    if (station.id && station.id.length > 0) {
      // Upsert existing — set with merge so rule can check request.resource.data.userId
      await firebaseDb
        .collection(FEEDING_COLLECTION)
        .doc(station.id)
        .set(docData, { merge: true });
      return station.id;
    } else {
      // Add new
      const docRef = await firebaseDb
        .collection(FEEDING_COLLECTION)
        .add(docData);
      return docRef.id;
    }
  } catch (error) {
    console.error("Error saving to Firestore:", error);
    // Fallback: save locally so data is not lost
    await saveFeedingStation({
      ...station,
      createdAt: station.createdAt || Date.now(),
      updatedAt: Date.now(),
    });
    return station.id || "local_" + Date.now();
  }
}

/**
 * Delete a feeding station from Firestore
 */
export async function deleteFeedingStationFromFirestore(
  id: string,
): Promise<void> {
  try {
    if (!firebaseDb) {
      return; // Skip if Firebase not available
    }
    await firebaseDb.collection(FEEDING_COLLECTION).doc(id).delete();
  } catch (error) {
    console.error("Error deleting from Firestore:", error);
    // Fallback: delete from local cache
    await deleteFeedingStation(id);
  }
}

/**
 * Update last fed timestamp
 */
export async function updateLastFedFirestore(id: string): Promise<void> {
  try {
    if (!firebaseDb) {
      return; // Skip if Firebase not available
    }
    const now = Date.now();
    await firebaseDb.collection(FEEDING_COLLECTION).doc(id).update({
      lastFed: now,
      updatedAt: now,
    });
  } catch (error) {
    console.error("Error updating last fed:", error);
    // Fallback: update local cache
    const stations = await getFeedingStations();
    const station = stations.find((s) => s.id === id);
    if (station) {
      await saveFeedingStation({
        ...station,
        lastFed: Date.now(),
        updatedAt: Date.now(),
      });
    }
  }
}

/**
 * Clear all local cache
 */
export async function clearFeedingCache(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.error("Error clearing cache:", error);
  }
}
