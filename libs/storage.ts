/**
 * Abstract storage layer for extensibility
 * Current implementation: AsyncStorage
 * Future: Firebase Firestore / Supabase
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

export interface FeedingStation {
  id: string;
  name: string;
  content: string;
  intervalDays: number;
  lastFed?: number; // Timestamp of last feeding
  createdAt: number;
  updatedAt: number;
}

export interface StorageData {
  feedingStations: FeedingStation[];
  feedingEnabled: boolean;
}

// Local storage keys
const STORAGE_KEYS = {
  FEEDING_STATIONS: "feeding_stations",
  FEEDING_ENABLED: "feeding_enabled",
};

/**
 * Initialize default storage structure
 */
export async function initializeStorage(): Promise<void> {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.FEEDING_STATIONS);
    if (!existing) {
      await AsyncStorage.setItem(
        STORAGE_KEYS.FEEDING_STATIONS,
        JSON.stringify([]),
      );
    }

    const enabledValue = await AsyncStorage.getItem(
      STORAGE_KEYS.FEEDING_ENABLED,
    );
    if (enabledValue === null) {
      await AsyncStorage.setItem(STORAGE_KEYS.FEEDING_ENABLED, "false");
    }
  } catch (error) {
    console.error("Error initializing storage:", error);
  }
}

/**
 * Get all feeding stations
 */
export async function getFeedingStations(): Promise<FeedingStation[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.FEEDING_STATIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading feeding stations:", error);
    return [];
  }
}

/**
 * Add or update a feeding station
 */
export async function saveFeedingStation(
  station: FeedingStation,
): Promise<void> {
  try {
    const stations = await getFeedingStations();

    // Find existing station by id
    const existingIndex = stations.findIndex((s) => s.id === station.id);

    if (existingIndex >= 0) {
      // Update
      stations[existingIndex] = {
        ...stations[existingIndex],
        ...station,
        updatedAt: Date.now(),
      };
    } else {
      // Add new
      stations.push({
        ...station,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }

    await AsyncStorage.setItem(
      STORAGE_KEYS.FEEDING_STATIONS,
      JSON.stringify(stations),
    );
  } catch (error) {
    console.error("Error saving feeding station:", error);
    throw error;
  }
}

/**
 * Delete a feeding station
 */
export async function deleteFeedingStation(id: string): Promise<void> {
  try {
    const stations = await getFeedingStations();
    const filtered = stations.filter((s) => s.id !== id);
    await AsyncStorage.setItem(
      STORAGE_KEYS.FEEDING_STATIONS,
      JSON.stringify(filtered),
    );
  } catch (error) {
    console.error("Error deleting feeding station:", error);
    throw error;
  }
}

/**
 * Get feeding feature enabled state
 */
export async function isFeedingEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.FEEDING_ENABLED);
    return value === "true";
  } catch (error) {
    console.error("Error reading feeding enabled state:", error);
    return false;
  }
}

/**
 * Set feeding feature enabled state
 */
export async function setFeedingEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.FEEDING_ENABLED,
      enabled.toString(),
    );
  } catch (error) {
    console.error("Error setting feeding enabled state:", error);
    throw error;
  }
}

/**
 * Update last fed timestamp for a station
 */
export async function updateLastFed(id: string): Promise<void> {
  try {
    const stations = await getFeedingStations();
    const station = stations.find((s) => s.id === id);

    if (station) {
      station.lastFed = Date.now();
      station.updatedAt = Date.now();
      await AsyncStorage.setItem(
        STORAGE_KEYS.FEEDING_STATIONS,
        JSON.stringify(stations),
      );
    }
  } catch (error) {
    console.error("Error updating last fed:", error);
    throw error;
  }
}

/**
 * Reset all data (for testing/debug)
 */
export async function resetFeedingData(): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEYS.FEEDING_STATIONS,
      JSON.stringify([]),
    );
    await AsyncStorage.setItem(STORAGE_KEYS.FEEDING_ENABLED, "false");
  } catch (error) {
    console.error("Error resetting data:", error);
    throw error;
  }
}
