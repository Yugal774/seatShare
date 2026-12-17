
import { Stack } from "expo-router";

export default function AdminLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="applications/index" />
      <Stack.Screen name="applications/[id]" />
      <Stack.Screen name="users/index" />
      <Stack.Screen name="users/[id]" />
      <Stack.Screen name="rides/index" />
      <Stack.Screen name="rides/[id]" />
      <Stack.Screen name="bookings/index" />
      <Stack.Screen name="reports/index" />
      <Stack.Screen name="profile" />
    </Stack>
  );
}
