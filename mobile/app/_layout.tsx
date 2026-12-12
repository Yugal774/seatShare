import { Stack, Redirect } from "expo-router";
import "react-native-reanimated";

export default function RootLayout() {
  return (
    <>
      <Redirect href="/(auth)/login" />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}