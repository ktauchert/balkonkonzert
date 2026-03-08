import { useAuth } from "@/hooks/useAuth";
import {
  getDaysUntilNextFeeding,
  isFeedingDue,
  sortByPriority,
} from "@/libs/feeding";
import { isFeedingEnabled } from "@/libs/storage";
import {
  FeedingStation,
  getFeedingStationsFromFirestore,
} from "@/libs/storage-firebase";
import { getDusk, getSunrise, getTomorrowSunrise } from "@/libs/sun";
import type { TimelineItem } from "@/libs/timeline";
import { getTimeLineData } from "@/libs/timeline";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { Card, Chip, Divider, List, Text, useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

function formatTime(date: Date): string {
  return `${date.getHours()}:${date.getMinutes().toString().padStart(2, "0")}`;
}

function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 11) return "Guten Morgen";
  if (hour >= 11 && hour < 14) return "Hallo";
  if (hour >= 14 && hour < 18) return "Guten Nachmittag";
  return "Guten Abend";
}

export default function Index() {
  const theme = useTheme();
  const { user } = useAuth();
  const [timelineData, setTimelineData] =
    useState<TimelineItem[]>(getTimeLineData());
  const [feedingStations, setFeedingStations] = useState<FeedingStation[]>([]);
  const [feedingEnabled, setFeedingEnabledState] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const sunrise = getSunrise();
  const sunriseTime = formatTime(sunrise);
  const now = new Date();
  const dusk = getDusk();
  const isDark = now > dusk;
  const tomorrowSunriseTime = formatTime(getTomorrowSunrise());
  const greeting = getGreeting(now.getHours());
  const firstName =
    user?.displayName?.split(" ")[0] ?? user?.email?.split("@")[0] ?? null;

  useEffect(() => {
    const interval = setInterval(() => {
      setTimelineData(getTimeLineData());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadFeeding = useCallback(async () => {
    try {
      const enabled = await isFeedingEnabled();
      setFeedingEnabledState(enabled);
      if (enabled && user) {
        const loaded = await getFeedingStationsFromFirestore();
        setFeedingStations(sortByPriority(loaded));
      }
    } catch {
      // silent — home screen preview, not critical
    }
  }, [user]);

  useEffect(() => {
    loadFeeding();
  }, [loadFeeding]);

  useFocusEffect(
    useCallback(() => {
      setTimelineData(getTimeLineData());
      loadFeeding();
    }, [loadFeeding]),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimelineData(getTimeLineData());
    await loadFeeding();
    setRefreshing(false);
  }, [loadFeeding]);

  // Birds singing right now or most recently started (up to 5)
  const recentBirds = timelineData
    .filter((b) => b.status !== "future")
    .slice(-5)
    .reverse();

  const currentBirds = timelineData.filter((b) => b.status === "current");

  // Top 3 feeding stations by priority
  const topStations = feedingStations.slice(0, 3);

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Hero greeting card */}
        <View style={styles.heroCard}>
          <Text variant="headlineSmall" style={styles.heroGreeting}>
            {greeting}
            {firstName ? `, ${firstName}` : ""}! 🎵
          </Text>
          <Text variant="bodyMedium" style={styles.heroSub}>
            Dein Balkonkonzert in Potsdam-Babelsberg
          </Text>
          <Divider style={styles.heroDivider} />
          <View style={styles.heroMeta}>
            <View style={styles.heroMetaItem}>
              <Feather name="sunrise" size={16} color="#ffd166" />
              <Text variant="bodySmall" style={styles.heroMetaText}>
                Sonnenaufgang {sunriseTime} Uhr
              </Text>
            </View>
            <View style={styles.heroMetaItem}>
              <Feather name="map-pin" size={16} color="#ffd166" />
              <Text variant="bodySmall" style={styles.heroMetaText}>
                52.39°N 13.06°E
              </Text>
            </View>
            {isDark && (
              <View style={styles.heroMetaItem}>
                <Feather name="moon" size={16} color="#ffd166" />
                <Text variant="bodySmall" style={styles.heroMetaText}>
                  Nacht – Vögel wachen um {tomorrowSunriseTime} Uhr auf
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Currently / recently singing */}
        <Card style={styles.card}>
          <Card.Title
            title="🐦 Gerade am Singen"
            subtitle={
              currentBirds.length > 0
                ? `${currentBirds.map((b) => b.title).join(", ")}`
                : "Alle 5 zuletzt gestarteten Vögel"
            }
          />
          <Card.Content>
            {isDark ? (
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                🌙 Es ist draußen dunkel. Die Vögel ruhen sich aus und singen
                morgen früh wieder ab {tomorrowSunriseTime} Uhr.
              </Text>
            ) : recentBirds.length === 0 ? (
              <Text
                variant="bodyMedium"
                style={{ color: theme.colors.onSurfaceVariant }}
              >
                Es singt noch kein Vogel – der erste beginnt um{" "}
                {timelineData[0]?.time ?? "–"} Uhr.
              </Text>
            ) : (
              recentBirds.map((bird, index) => (
                <List.Item
                  key={`${bird.title}-${bird.time}`}
                  title={bird.title}
                  description={`Start: ${bird.time} Uhr`}
                  left={() => (
                    <List.Icon
                      icon="bird"
                      color={bird.status === "current" ? "#f39c12" : "#27ae60"}
                    />
                  )}
                  right={() =>
                    bird.status === "current" ? (
                      <Chip
                        compact
                        style={styles.nowChip}
                        textStyle={styles.nowChipText}
                      >
                        JETZT
                      </Chip>
                    ) : null
                  }
                  style={index > 0 ? styles.listItem : undefined}
                />
              ))
            )}
          </Card.Content>
        </Card>

        {/* Feeding stations preview */}
        {feedingEnabled && topStations.length > 0 && (
          <Card style={styles.card}>
            <Card.Title
              title="🥗 Futterstellen"
              subtitle="Priorität nach Fälligkeitsgkeit"
            />
            <Card.Content>
              {topStations.map((station, index) => {
                const due = isFeedingDue(station);
                const daysLeft = getDaysUntilNextFeeding(station);
                return (
                  <List.Item
                    key={station.id}
                    title={station.name}
                    description={
                      due
                        ? "Füttern fällig!"
                        : daysLeft === 0
                          ? "Heute fällig"
                          : daysLeft === 1
                            ? "Morgen fällig"
                            : `Noch ${daysLeft} Tage`
                    }
                    left={() => (
                      <List.Icon
                        icon="food"
                        color={due ? theme.colors.error : theme.colors.primary}
                      />
                    )}
                    right={() =>
                      due ? (
                        <Chip
                          compact
                          style={styles.dueChip}
                          textStyle={styles.dueChipText}
                        >
                          FÄLLIG
                        </Chip>
                      ) : null
                    }
                    style={index > 0 ? styles.listItem : undefined}
                  />
                );
              })}
            </Card.Content>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 12,
  },
  heroCard: {
    borderRadius: 16,
    backgroundColor: "#2f6f4f",
    padding: 20,
  },
  heroGreeting: {
    color: "#fff",
    fontWeight: "700",
  },
  heroSub: {
    color: "#c8e6c9",
    marginTop: 4,
  },
  heroDivider: {
    backgroundColor: "rgba(255,255,255,0.25)",
    marginVertical: 14,
  },
  heroMeta: {
    flexDirection: "row",
    gap: 20,
    flexWrap: "wrap",
  },
  heroMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroMetaText: {
    color: "#ffd166",
    fontWeight: "600",
  },
  card: {
    borderRadius: 12,
  },
  listItem: {
    marginTop: -6,
  },
  nowChip: {
    backgroundColor: "#f39c12",
    alignSelf: "center",
  },
  nowChipText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  dueChip: {
    backgroundColor: "#e74c3c",
    alignSelf: "center",
  },
  dueChipText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
});
