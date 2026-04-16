import { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as SplashScreen from "expo-splash-screen";
import { useAppDispatch } from "@/redux/hooks";
import { setCredentials, resetAuth } from "@/redux/features/auth/authSlice";
import { apiAuthSlice } from "@/redux/services/apiAuthSlice";
import * as SecureStore from "expo-secure-store";
import { useRefreshTokenMutation } from "@/redux/services/auth/authApi";

type SessionContextType = {
  isLoading: boolean;
  isAuthenticated: boolean;
  signOutLocal: () => Promise<void>;
};

const SessionContext = createContext<SessionContextType | null>(null);

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be wrapped in SessionProvider");
  return value;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [refreshTokenMutation] = useRefreshTokenMutation();

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        const refreshToken = await SecureStore.getItemAsync("refreshToken");

        if (!refreshToken) {
          dispatch(resetAuth());
          if (mounted) setIsAuthenticated(false);
          return;
        }

        const response = await refreshTokenMutation({ refreshToken }).unwrap();

        if (response?.accessToken && response?.user) {
          dispatch(
            setCredentials({
              user: response.user,
              // accessToken: response.accessToken,
            }),
          );
          if (mounted) setIsAuthenticated(true);
        } else {
          await SecureStore.deleteItemAsync("refreshToken");
          dispatch(resetAuth());
          if (mounted) setIsAuthenticated(false);
        }
      } catch (error) {
        await SecureStore.deleteItemAsync("refreshToken");
        dispatch(resetAuth());
        dispatch(apiAuthSlice.util.resetApiState());
        if (mounted) setIsAuthenticated(false);
      } finally {
        if (mounted) {
          setIsLoading(false);
          await SplashScreen.hideAsync();
        }
      }
    };

    bootstrap();

    return () => {
      mounted = false;
    };
  }, [dispatch, refreshTokenMutation]);

  const value = useMemo(
    () => ({
      isLoading,
      isAuthenticated,
      signOutLocal: async () => {
        await SecureStore.deleteItemAsync("refreshToken");
        dispatch(resetAuth());
        dispatch(apiAuthSlice.util.resetApiState());
        setIsAuthenticated(false);
      },
    }),
    [dispatch, isAuthenticated, isLoading],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}
