
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const COLORS = {
  primary: "#003585",
  green: "#17A528",
  white: "#FFFFFF",
  background: "#F5F7FA",
  text: "#172B4D",
  gray: "#667085",
  border: "#E5E7EB",
};

export default function ProfileScreen() {
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await AsyncStorage.getItem("user");

        if (userData) {
          setUser(JSON.parse(userData));
        }
      } catch (error) {
        console.log("Error loading user:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Check whether the user has an approved driver role
  const hasDriverRole = Array.isArray(user?.roles)
    ? user.roles.includes("driver")
    : user?.roles === "driver";

  // Become a Driver
  const handleBecomeDriver = () => {
    Alert.alert(
      "Become a Driver",
      "Do you want to register as a SeatShare driver?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Continue",
          onPress: () => router.push("/(auth)/driver-registration"),
        },
      ]
    );
  };

  // Switch to Driver Mode
  const handleSwitchToDriver = () => {
    Alert.alert(
      "Switch to Driver Mode",
      "Are you sure you want to switch to Driver Mode?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Yes, Switch",
          onPress: async () => {
            if (switching) return;

            try {
              setSwitching(true);

              const token = await AsyncStorage.getItem("token");

              if (!token) {
                Alert.alert("Error", "Please login again.");
                return;
              }

              // Call backend API to update MongoDB
              const response = await fetch(
                `${process.env.EXPO_PUBLIC_API_URL}/api/auth/switch-to-driver`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              const data = await response.json();

              if (!response.ok) {
                Alert.alert(
                  "Error",
                  data.message || "Unable to switch to Driver Mode."
                );
                return;
              }

              // Update AsyncStorage after successful API response
              const userData = await AsyncStorage.getItem("user");

              if (userData) {
                const updatedUser = JSON.parse(userData);
                updatedUser.activeMode = data.activeMode;

                await AsyncStorage.setItem(
                  "user",
                  JSON.stringify(updatedUser)
                );

                setUser(updatedUser);
              }

              // Navigate to Driver Home
              router.replace("/(tabs)");
            } catch (error) {
              console.log("Switch mode error:", error);

              Alert.alert(
                "Connection Error",
                "Unable to connect to the server. Please try again."
              );
            } finally {
              setSwitching(false);
            }
          },
        },
      ]
    );
  };

  // Logout
  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.multiRemove(["token", "user"]);
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor={COLORS.white}
        barStyle="dark-content"
      />

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
      </View>

      {/* PROFILE PHOTO AND USER DETAILS */}
      <View style={styles.profileSection}>
        <View style={styles.avatar}>
          <Ionicons
            name="person"
            size={50}
            color={COLORS.white}
          />
        </View>

        <Text style={styles.userName}>
          {user?.fullName || "User"}
        </Text>

        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {hasDriverRole ? "Passenger & Driver" : "Passenger"}
          </Text>
        </View>
      </View>

      {/* PERSONAL INFORMATION */}
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>
          Personal Information
        </Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="person-outline"
                size={21}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Full Name</Text>
              <Text style={styles.infoValue}>
                {user?.fullName || "Not available"}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="call-outline"
                size={21}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Phone Number</Text>
              <Text style={styles.infoValue}>
                {user?.phoneNumber || "Not available"}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* BECOME A DRIVER */}
      {!hasDriverRole && (
        <View style={styles.driverSection}>
          <Text style={styles.sectionTitle}>
            Become a Driver
          </Text>

          <Pressable
            style={styles.driverCard}
            onPress={handleBecomeDriver}
          >
            <View style={styles.driverIcon}>
              <Ionicons
                name="car-sport-outline"
                size={27}
                color={COLORS.green}
              />
            </View>

            <View style={styles.driverContent}>
              <Text style={styles.driverTitle}>
                Want to offer rides?
              </Text>

              <Text style={styles.driverSubtitle}>
                Register as a SeatShare driver and share your journey.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={22}
              color={COLORS.primary}
            />
          </Pressable>
        </View>
      )}

      {/* SWITCH TO DRIVER MODE */}
      {hasDriverRole && (
        <View style={styles.driverSection}>
          <Pressable
            style={[
              styles.switchDriverButton,
              switching && styles.disabledButton,
            ]}
            onPress={handleSwitchToDriver}
            disabled={switching}
          >
            {switching ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Ionicons
                  name="car-sport-outline"
                  size={22}
                  color={COLORS.white}
                />

                <Text style={styles.switchDriverText}>
                  Switch to Driver Mode
                </Text>

                <Ionicons
                  name="arrow-forward"
                  size={20}
                  color={COLORS.white}
                />
              </>
            )}
          </Pressable>
        </View>
      )}

      {/* LOGOUT */}
      <Pressable
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Ionicons
          name="log-out-outline"
          size={21}
          color={COLORS.white}
        />

        <Text style={styles.logoutText}>Logout</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.white,
  },

  header: {
    paddingVertical: 16,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.primary,
  },

  profileSection: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 5,
    marginBottom: 0,
  },

  avatar: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  userName: {
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 7,
  },

  roleBadge: {
    backgroundColor: "#E8F7EB",
    paddingHorizontal: 13,
    paddingVertical: 5,
    borderRadius: 20,
  },

  roleText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: "600",
  },

  infoSection: {
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 12,
  },

  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 5,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },

  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#EAF0FA",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },

  infoValue: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.text,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 52,
  },

  driverSection: {
    marginTop: 22,
  },

  driverCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    elevation: 1,
  },

  driverIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#E9F7EC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  driverContent: {
    flex: 1,
  },

  driverTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },

  driverSubtitle: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: 4,
    lineHeight: 16,
  },

  switchDriverButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.green,
    borderRadius: 12,
    paddingVertical: 15,
    paddingHorizontal: 16,
  },

  disabledButton: {
    opacity: 0.7,
  },

  switchDriverText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
    marginHorizontal: 10,
  },

  logoutButton: {
    flexDirection: "row",
    backgroundColor: "#D93025",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
  },

  logoutText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
    marginLeft: 8,
  },
});
