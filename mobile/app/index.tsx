
import React, { useCallback, useState } from "react";
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";

import DriverDashboard from "./components/dashboard/driver-dashboard";
import PassengerDashboard from "./components/dashboard/passenger-dashboard";

type ActiveMode = "driver" | "passenger";

export default function Index() {
  const router = useRouter();

  const [activeMode, setActiveMode] = useState<ActiveMode | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const checkUser = async () => {
        setLoading(true);

        try {
          const token = await AsyncStorage.getItem("token");
          const userData = await AsyncStorage.getItem("user");

          if (!token || !userData) {
            router.replace("/(auth)/login");
            return;
          }

          const parsed = JSON.parse(userData);
          const user = parsed.user || parsed.data?.user || parsed;

          const roles = Array.isArray(user.roles)
            ? user.roles.map((role: string) => role.toLowerCase())
            : [];

          if (roles.includes("admin")) {
            router.replace("/(admin)");
            return;
          }

          if (!isActive) return;

          if (user.activeMode === "driver") {
            setActiveMode("driver");
          } else if (user.activeMode === "passenger") {
            setActiveMode("passenger");
          } else {
            Alert.alert("Error", "Invalid user mode");
            router.replace("/(auth)/login");
          }
        } catch (error) {
          console.log("Error checking user:", error);

          if (isActive) {
            router.replace("/(auth)/login");
          }
        } finally {
          if (isActive) {
            setLoading(false);
          }
        }
      };

      checkUser();

      return () => {
        isActive = false;
      };
    }, [router])
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#003585" />
      </View>
    );
  }

  if (activeMode === "driver") {
    return <DriverDashboard />;
  }

  if (activeMode === "passenger") {
    return <PassengerDashboard />;
  }

  return null;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
});
