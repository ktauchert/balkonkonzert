import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { initializeGoogleSignIn } from "@/libs/auth";
import { initializeStorage } from "@/libs/storage";
import Constants from "expo-constants";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from "react-native-paper";

const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#2f6f4f",
    secondary: "#4a9e72",
  },
};

const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#4a9e72",
    secondary: "#2f6f4f",
  },
};

// Google Client ID from app.json extra config
const googleClientId = Constants.expoConfig?.extra?.googleClientId || "";

function RootLayoutContent() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Initialize Google Sign-In and Storage
    const initApp = async () => {
      try {
        // Initialize Google Sign-In with Web Client ID
        if (googleClientId) {
          initializeGoogleSignIn(googleClientId);
        } else {
          console.warn("Google Client ID not configured for builds");
        }

        // Initialize storage structure
        await initializeStorage();
      } catch (error) {
        console.log("InitApp error:", error);
      }
    };

    // Delay initialization to ensure native modules are loaded
    const timer = setTimeout(() => {
      initApp();
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Handle routing based on auth state
  // ALWAYS require login unless user is authenticated
  // If Firebase fails, auth error will be shown on login screen
  useEffect(() => {
    if (!loading) {
      if (!user) {
        // Not logged in - show login screen
        router.replace("/login");
      } else {
        // Logged in - show app
        router.replace("/(tabs)");
      }
    }
  }, [user, loading]);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? darkTheme : lightTheme;

  return (
    <PaperProvider theme={theme}>
      <AuthProvider>
        <RootLayoutContent />
      </AuthProvider>
    </PaperProvider>
  );
}
