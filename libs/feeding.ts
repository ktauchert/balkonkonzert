/**
 * Feeding timer business logic
 */

import { FeedingStation } from "./storage";

/**
 * Calculate if a feeding station is due for feeding
 */
export function isFeedingDue(station: FeedingStation): boolean {
  if (!station.lastFed) {
    return true; // Never fed before
  }

  const lastFedDate = new Date(station.lastFed);
  const now = new Date();

  // Calculate days since last feeding
  const daysSinceLastFed = Math.floor(
    (now.getTime() - lastFedDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  return daysSinceLastFed >= station.intervalDays;
}

/**
 * Get days until next feeding
 */
export function getDaysUntilNextFeeding(station: FeedingStation): number {
  if (!station.lastFed) {
    return 0; // Due now
  }

  const lastFedDate = new Date(station.lastFed);
  const now = new Date();

  const daysSinceLastFed = Math.floor(
    (now.getTime() - lastFedDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  const daysRemaining = Math.max(0, station.intervalDays - daysSinceLastFed);
  return daysRemaining;
}

/**
 * Format last fed time for display
 */
export function formatLastFed(station: FeedingStation): string {
  if (!station.lastFed) {
    return "Nie gefüttert";
  }

  const lastFedDate = new Date(station.lastFed);
  const now = new Date();

  const daysSince = Math.floor(
    (now.getTime() - lastFedDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysSince === 0) {
    return "Heute gefüttert";
  } else if (daysSince === 1) {
    return "Gestern gefüttert";
  } else {
    return `Vor ${daysSince} Tagen gefüttert`;
  }
}

/**
 * Count stations that are due for feeding
 */
export function countDueFeedings(stations: FeedingStation[]): number {
  return stations.filter(isFeedingDue).length;
}

/**
 * Sort stations by priority (due first)
 */
export function sortByPriority(stations: FeedingStation[]): FeedingStation[] {
  return [...stations].sort((a, b) => {
    const aDue = isFeedingDue(a);
    const bDue = isFeedingDue(b);

    if (aDue && !bDue) return -1;
    if (!aDue && bDue) return 1;

    // Both due or both not due: sort by days until next
    const aDaysRemaining = getDaysUntilNextFeeding(a);
    const bDaysRemaining = getDaysUntilNextFeeding(b);

    return aDaysRemaining - bDaysRemaining;
  });
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
