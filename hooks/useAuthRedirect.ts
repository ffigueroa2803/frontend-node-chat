import { useEffect } from "react";
import { useRouter, useSegments } from "expo-router";
import { useAppSelector } from "@/redux/hooks";

export const useAuthRedirect = () => {
  const router = useRouter();
  const segments = useSegments();

  const { accessToken, authResolved } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (authResolved) return;

    const currentSegment = segments[0] ?? "";
    const inMainGroup = currentSegment === "(main)";
    const inAuthGroup = currentSegment === "(auth)";

    if (accessToken && !inMainGroup) {
      router.replace("/(main)/home");
    } else if (!accessToken && !inAuthGroup) {
      router.replace("/(auth)/welcome");
    }
  }, [accessToken, authResolved, segments, router]);
};
