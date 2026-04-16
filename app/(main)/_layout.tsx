import SocketProvider from "@/providers/SocketProvider";
import { useAppSelector } from "@/redux/hooks";
import { Redirect, Stack } from "expo-router";

const _layout = () => {
  const { accessToken } = useAppSelector((state) => state.auth);

  if (!accessToken) {
    return <Redirect href="/(auth)/welcome" />;
  }
  return (
    <SocketProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="home" />
        <Stack.Screen
          name="profileModal"
          options={{
            presentation: "modal",
          }}
        />
      </Stack>
    </SocketProvider>
  );
};

export default _layout;
