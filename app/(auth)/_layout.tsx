import { useAppSelector } from "@/redux/hooks";
import { Redirect, Stack } from "expo-router";

const _layout = () => {
  const { accessToken } = useAppSelector((state) => state.auth);

  if (accessToken) {
    return <Redirect href="/(main)/home" />;
  }
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="welcome" />
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
};

export default _layout;
