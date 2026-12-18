import React from "react";
import { Stack } from "expo-router";

export default function TabsLayout() {
  return (
    <Stack
      initialRouteName="profile"
      screenOptions={{
        headerShown: false,
        animation: "none",
      }}
    >
      <Stack.Screen name="profile" />
      <Stack.Screen name="personal-info" />
      <Stack.Screen name="vehicle-details" />
      <Stack.Screen name="change-password" />
      <Stack.Screen name="about-seatshare" />
    </Stack>
  );
}