
import React, { useEffect, useState } from "react";
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

// Import dashboard components
import DriverDashboard from "./components/dashboard/driver-dashboard";
import PassengerDashboard from "./components/dashboard/passenger-dashboard";

export default function Index() {
  const router = useRouter();

  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      // Get saved authentication data
      const token = await AsyncStorage.getItem("token");
      const userData = await AsyncStorage.getItem("user");

      // Check whether user is logged in
      if (!token || !userData) {
        router.replace("/(auth)/login");
        return;
      }

      // Convert saved user data into object
      const user = JSON.parse(userData);

      // Check admin role
      if (user.roles?.includes("admin")) {
        router.replace("/(admin)");
        return;
      }

      // Check active mode
      if (user.activeMode === "driver") {
        setActiveMode("driver");
      } else if (user.activeMode === "passenger") {
        setActiveMode("passanger");
      } else {
        Alert.alert("Error", "Invalid user mode");
        router.replace("/(auth)/login");
      }

    } catch (error) {
      console.log("Error checking user:", error);

      router.replace("/(auth)/login");
    } finally {
      setLoading(false);
    }
  };

  // Show loading indicator while checking user
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#003585" />
      </View>
    );
  }

  // Display driver dashboard
  if (activeMode === "driver") {
    return <DriverDashboard />;
  }

  // Display passenger dashboard
  if (activeMode === "passanger") {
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