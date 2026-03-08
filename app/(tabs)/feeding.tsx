import FeedingModal from "@/components/FeedingModal";
import { useAuth } from "@/hooks/useAuth";
import {
  countDueFeedings,
  formatLastFed,
  generateId,
  getDaysUntilNextFeeding,
  isFeedingDue,
  sortByPriority,
} from "@/libs/feeding";
import { isFeedingEnabled } from "@/libs/storage";
import {
  deleteFeedingStationFromFirestore,
  FeedingStation,
  getFeedingStationsFromFirestore,
  saveFeedingStationToFirestore,
  updateLastFedFirestore,
} from "@/libs/storage-firebase";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import {
  Button,
  Card,
  Chip,
  FAB,
  MD3Theme,
  Text,
  useTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FeedingScreen() {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const { user } = useAuth();
  const [stations, setStations] = useState<FeedingStation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedStation, setSelectedStation] = useState<
    FeedingStation | undefined
  >();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    loadStations();
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadStations();
    }, [user]),
  );

  const loadStations = async () => {
    try {
      const isEnabled = await isFeedingEnabled();
      setEnabled(isEnabled);

      if (isEnabled && user) {
        const loaded = await getFeedingStationsFromFirestore();
        setStations(sortByPriority(loaded));
      } else {
        setStations([]);
      }
    } catch (error) {
      console.error("Error loading feeding stations:", error);
      Alert.alert(
        "Fehler",
        "Konnte Futterstellen nicht laden. Überprüfe deine Internetverbindung.",
      );
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadStations();
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  const handleAddPress = () => {
    setSelectedStation(undefined);
    setModalVisible(true);
  };

  const handleEditPress = (station: FeedingStation) => {
    setSelectedStation(station);
    setModalVisible(true);
  };

  const handleSave = async (
    station: Omit<FeedingStation, "createdAt" | "updatedAt">,
  ) => {
    try {
      const toSave: FeedingStation = {
        ...station,
        id: station.id || generateId(),
      } as FeedingStation;

      await saveFeedingStationToFirestore(toSave);
      await loadStations();
      setModalVisible(false);
      setSelectedStation(undefined);
    } catch (error) {
      console.error("Error saving station:", error);
      Alert.alert("Fehler", "Fehler beim Speichern der Futterstelle");
    }
  };

  const handleDelete = (station: FeedingStation) => {
    Alert.alert(
      "Löschen bestätigen",
      `Möchtest du "${station.name}" wirklich löschen?`,
      [
        { text: "Abbrechen", onPress: () => {}, style: "cancel" },
        {
          text: "Löschen",
          onPress: async () => {
            try {
              await deleteFeedingStationFromFirestore(station.id);
              await loadStations();
            } catch (error) {
              console.error("Error deleting station:", error);
              Alert.alert("Fehler", "Fehler beim Löschen der Futterstelle");
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  const handleMarkAsFed = async (station: FeedingStation) => {
    try {
      await updateLastFedFirestore(station.id);
      await loadStations();
    } catch (error) {
      console.error("Error marking as fed:", error);
      Alert.alert("Fehler", "Fehler beim Aktualisieren");
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text variant="headlineSmall" style={styles.emptyTitle}>
        Noch keine Futterstellen
      </Text>
      <Text variant="bodyMedium" style={styles.emptyText}>
        Erstelle deine erste Futterstelle mit dem + Button unten.
      </Text>
    </View>
  );

  const renderDisabledState = () => (
    <View style={styles.emptyState}>
      <Text variant="headlineSmall" style={styles.emptyTitle}>
        🚫 Futter Manager deaktiviert
      </Text>
      <Text variant="bodyMedium" style={styles.emptyText}>
        Aktiviere diese Funktion in den Settings, um Futterstellen zu verwalten.
      </Text>
    </View>
  );

  const renderStation = ({ item }: { item: FeedingStation }) => {
    const due = isFeedingDue(item);
    const daysUntilNext = getDaysUntilNextFeeding(item);
    const formattedLastFed = formatLastFed(item);

    return (
      <Card
        style={[styles.card, due && styles.cardDue]}
        onPress={() => handleEditPress(item)}
      >
        <Card.Content>
          <View style={styles.cardHeader}>
            <View style={styles.titleSection}>
              <Text variant="titleMedium" style={styles.stationName}>
                {item.name}
              </Text>
              {item.content && (
                <Text variant="bodySmall" style={styles.content}>
                  {item.content}
                </Text>
              )}
            </View>
            {due && (
              <Chip
                mode="flat"
                style={styles.dueChip}
                textStyle={styles.dueChipText}
              >
                FÄLLIG
              </Chip>
            )}
          </View>

          <View style={styles.infoRow}>
            <Text variant="bodySmall" style={styles.infoLabel}>
              {formattedLastFed}
            </Text>
            <Text variant="bodySmall" style={styles.infoLabel}>
              Alle {item.intervalDays} Tage
            </Text>
          </View>

          {!due && (
            <Text variant="bodySmall" style={styles.daysRemaining}>
              {daysUntilNext === 0
                ? "Fällig heute"
                : daysUntilNext === 1
                  ? "Fällig morgen"
                  : `Noch ${daysUntilNext} Tage`}
            </Text>
          )}

          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={() => handleMarkAsFed(item)}
              style={styles.fedButton}
            >
              Gefüttert
            </Button>
            <Button
              mode="outlined"
              onPress={() => handleDelete(item)}
              textColor={theme.colors.error}
            >
              Löschen
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      {loading ? (
        <View style={styles.centerContainer}>
          <Text>Laden...</Text>
        </View>
      ) : !enabled ? (
        renderDisabledState()
      ) : stations.length === 0 ? (
        renderEmptyState()
      ) : (
        <>
          <View style={styles.headerSection}>
            <Text variant="headlineSmall">🥗 Futterstellen</Text>
            {countDueFeedings(stations) > 0 && (
              <Text style={styles.dueCount}>
                {countDueFeedings(stations)} fällig
              </Text>
            )}
          </View>
          <FlatList
            data={stations}
            renderItem={renderStation}
            keyExtractor={(item) => item.id}
            scrollEnabled
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
        </>
      )}

      {enabled && (
        <FAB
          icon="plus"
          onPress={handleAddPress}
          style={styles.fab}
          color="white"
        />
      )}

      <FeedingModal
        visible={modalVisible}
        station={selectedStation}
        onSave={handleSave}
        onCancel={() => {
          setModalVisible(false);
          setSelectedStation(undefined);
        }}
      />
    </SafeAreaView>
  );
}

const makeStyles = (theme: MD3Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    headerSection: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 8,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    dueCount: {
      fontSize: 12,
      color: theme.colors.error,
      fontWeight: "600",
      backgroundColor: theme.colors.errorContainer,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 4,
    },
    emptyState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 32,
    },
    emptyTitle: {
      marginBottom: 12,
      fontWeight: "600",
    },
    emptyText: {
      textAlign: "center",
      color: theme.colors.onSurfaceVariant,
    },
    listContent: {
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    card: {
      marginBottom: 12,
      marginHorizontal: 4,
    },
    cardDue: {
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.error,
      backgroundColor: theme.colors.errorContainer,
    },
    cardHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 12,
    },
    titleSection: {
      flex: 1,
      marginRight: 12,
    },
    stationName: {
      fontWeight: "600",
      marginBottom: 4,
    },
    content: {
      color: theme.colors.onSurfaceVariant,
      fontStyle: "italic",
    },
    dueChip: {
      backgroundColor: theme.colors.error,
    },
    dueChipText: {
      color: theme.colors.onError,
      fontSize: 10,
      fontWeight: "600",
    },
    infoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    infoLabel: {
      color: theme.colors.onSurfaceVariant,
    },
    daysRemaining: {
      color: theme.colors.primary,
      fontWeight: "500",
      marginBottom: 12,
    },
    actionButtons: {
      flexDirection: "row",
      gap: 8,
      marginTop: 12,
    },
    fedButton: {
      flex: 1,
    },
    fab: {
      position: "absolute",
      right: 16,
      bottom: 16,
      backgroundColor: theme.colors.primary,
    },
  });
