/**
 * Auth Context for app-wide authentication state
 *
 * Requires Firebase to be available. If Firebase fails,
 * the error will be reported and caught by the login screen.
 */

import { onAuthStateChange } from "@/libs/auth";
import React, { createContext, useContext, useEffect, useState } from "react";

interface AuthContextType {
  user: any;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChange((authUser: any) => {
        setUser(authUser);
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (err) {
      // Firebase initialization failed
      setError(
        err instanceof Error ? err.message : "Firebase initialization failed",
      );
      setLoading(false);
    }
  }, []);

  const value = { user, loading, error };

  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
