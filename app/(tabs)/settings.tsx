import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/libs/auth";
import {
  cancelAllNotifications,
  requestNotificationPermissions,
  scheduleNotifications,
  scheduleTestNotification,
} from "@/libs/notifications";
import { isFeedingEnabled, setFeedingEnabled } from "@/libs/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import {
  Button,
  Card,
  Divider,
  List,
  Switch,
  Text,
  useTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

const NOTIFICATIONS_KEY = "notifications_enabled";

export default function SettingsScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [feedingEnabled, setFeedingEnabledState] = useState(false);
  const [notificationsEnabled, setNotificationsEnabledState] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [testingNotification, setTestingNotification] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const feedingValue = await isFeedingEnabled();
      setFeedingEnabledState(feedingValue);
      const notifValue = await AsyncStorage.getItem(NOTIFICATIONS_KEY);
      setNotificationsEnabledState(notifValue === "true");
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const handleToggleNotifications = async (value: boolean) => {
    try {
      if (value) {
        const granted = await requestNotificationPermissions();
        if (!granted) {
          Alert.alert(
            "Berechtigung erforderlich",
            "Bitte erlaube Benachrichtigungen in den System-Einstellungen.",
          );
          return;
        }
        await scheduleNotifications();
      } else {
        await cancelAllNotifications();
      }
      await AsyncStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(value));
      setNotificationsEnabledState(value);
    } catch (error) {
      console.error("Error toggling notifications:", error);
      Alert.alert(
        "Fehler",
        "Fehler beim Speichern der Benachrichtigungseinstellung",
      );
    }
  };

  const handleTestNotification = async () => {
    try {
      setTestingNotification(true);
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert(
          "Berechtigung erforderlich",
          "Bitte erlaube Benachrichtigungen in den System-Einstellungen.",
        );
        return;
      }
      await scheduleTestNotification();
      Alert.alert(
        "Test geplant 🔔",
        "In 15 Sekunden kommt eine Testbenachrichtigung. Du kannst die App jetzt in den Hintergrund legen oder schließen.",
      );
    } catch (error) {
      console.error("Error scheduling test notification:", error);
      Alert.alert(
        "Fehler",
        "Testbenachrichtigung konnte nicht geplant werden.",
      );
    } finally {
      setTestingNotification(false);
    }
  };

  const handleToggleFeedingFeature = async (value: boolean) => {
    try {
      await setFeedingEnabled(value);
      setFeedingEnabledState(value);
    } catch (error) {
      console.error("Error toggling feeding feature:", error);
      Alert.alert("Fehler", "Fehler beim Speichern der Einstellung");
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      "Abmelden bestätigen",
      "Du wirst abgemeldet und musst dich später erneut anmelden.",
      [
        { text: "Abbrechen", onPress: () => {}, style: "cancel" },
        {
          text: "Abmelden",
          onPress: async () => {
            try {
              setSigningOut(true);
              await signOut();
            } catch (error) {
              console.error("Sign out error:", error);
              Alert.alert("Fehler", "Fehler beim Abmelden");
              setSigningOut(false);
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      edges={["top"]}
    >
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">🔔 Benachrichtigungen</Text>
            <List.Item
              title="Vogelgesang-Erinnerungen"
              description="Werde benachrichtigt, wenn Vögel zu singen beginnen"
              right={() => (
                <Switch
                  value={notificationsEnabled}
                  onValueChange={handleToggleNotifications}
                />
              )}
            />
            <Button
              mode="outlined"
              onPress={handleTestNotification}
              loading={testingNotification}
              disabled={testingNotification}
              icon="bell-ring-outline"
              style={styles.testButton}
            >
              Test – Benachrichtigung in 15 Sek.
            </Button>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">🥗 Futterstellen Manager</Text>
            <List.Item
              title="Futterstellen aktivieren"
              description="Verwalte und überwache deine Vogelfutterstellen"
              right={() => (
                <Switch
                  value={feedingEnabled}
                  onValueChange={handleToggleFeedingFeature}
                />
              )}
            />
          </Card.Content>
        </Card>

        {user && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium">👤 Benutzerkonto</Text>
              <Text variant="bodySmall" style={styles.textBlock}>
                Angemeldet als: {user.email}
              </Text>
              <View style={styles.signOutButtonContainer}>
                <Button
                  mode="contained"
                  onPress={handleSignOut}
                  disabled={signingOut}
                  loading={signingOut}
                  buttonColor={theme.colors.error}
                >
                  Abmelden
                </Button>
              </View>
            </Card.Content>
          </Card>
        )}

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">Widmung</Text>
            <Text variant="bodyMedium" style={styles.textBlock}>
              Für meine Frau und Seelenverwandte – danke, dass du eine so
              wunderbare Partnerin bist, deren Liebe zu Vögeln mich inspiriert
              hat, dieses Projekt zu starten. Deine Begeisterung für die Natur
              und die kleinen Dinge (Rotkehlchen) des Lebens liebe ich an dir am
              Meisten. Auf viele Morgende auf dem Balkon mit dir und den Vögeln.
              🐦❤️
            </Text>
            <Divider style={styles.divider} />
            <Text variant="titleMedium">Impressum</Text>
            <Text variant="bodyMedium" style={styles.textBlock}>
              Balkonkonzert App
            </Text>
            <Text variant="bodyMedium" style={styles.textBlock}>
              Verantwortlich: Karsten Tauchert{" "}
              <Link href="mailto:developer@ktauchert.de">
                developer@ktauchert.de
              </Link>
            </Text>
          </Card.Content>
        </Card>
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
  card: {
    borderRadius: 12,
  },
  textBlock: {
    marginTop: 8,
  },
  divider: {
    marginVertical: 16,
  },
  signOutButtonContainer: {
    marginTop: 16,
  },
  testButton: {
    marginTop: 8,
  },
});
