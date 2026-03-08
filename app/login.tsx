import { useAuth } from "@/hooks/useAuth";
import { signInWithGoogle } from "@/libs/auth";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Text,
  useTheme,
} from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";

function LoginContent() {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    try {
      setLoading(true);
      setError(null);
      await signInWithGoogle();
      // Auth context will automatically update when user logs in
    } catch (err) {
      setError(err instanceof Error ? err.message : "Anmeldung fehlgeschlagen");
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text
              variant="displaySmall"
              style={[styles.title, { color: theme.colors.primary }]}
            >
              🎵 Balkonkonzert
            </Text>
            <Text
              variant="bodyLarge"
              style={[
                styles.subtitle,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Dein persönlicher Vogelgesang-Tracker
            </Text>
            <Text
              variant="bodyMedium"
              style={[
                styles.description,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Mit Google anmelden, um deine Vogel-Erinnerungen und Futterstellen
              überall zu synchronisieren.
            </Text>

            {error && (
              <Text
                style={[styles.errorText, { color: theme.colors.error }]}
                variant="bodySmall"
              >
                ❌ {error}
              </Text>
            )}

            <Button
              mode="contained"
              onPress={handleSignIn}
              disabled={loading}
              loading={loading}
              style={styles.button}
            >
              {loading ? "Wird angemeldet..." : "Mit Google anmelden"}
            </Button>

            <Text
              variant="bodySmall"
              style={[
                styles.disclaimer,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Deine Daten sind sicher in Firebase gespeichert und nur für dich
              zugänglich.
            </Text>
          </Card.Content>
        </Card>
      </View>
    </SafeAreaView>
  );
}

export default function LoginScreen() {
  const theme = useTheme();
  const { user, loading } = useAuth();

  // If user is logged in, don't show login screen (router will handle navigation)
  if (user) {
    return null;
  }

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.background }]}
      >
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return <LoginContent />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
  },
  card: {
    elevation: 4,
  },
  title: {
    marginBottom: 12,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: 20,
    textAlign: "center",
  },
  description: {
    marginBottom: 24,
    textAlign: "center",
    lineHeight: 20,
  },
  button: {
    marginVertical: 20,
    paddingVertical: 6,
  },
  errorText: {
    marginBottom: 16,
    textAlign: "center",
  },
  disclaimer: {
    marginTop: 20,
    textAlign: "center",
    fontStyle: "italic",
  },
});
