
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const DRIVER_REGISTER_PATH = "../(auth)/driver-registration";
const VEHICLE_DETAILS_PATH = "/vehicle-details";

type UserData = {
  _id?: string;
  fullName?: string;
  phoneNumber?: string;
  email?: string;
  roles?: string[];
  activeMode?: "passenger" | "driver";
  driverApplicationStatus?: "pending" | "approved" | "rejected";
  vehicleName?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  totalSeats?: number;
  licenseNumber?: string;
};

export default function ProfileScreen() {
  const router = useRouter();

  const [user, setUser] = useState<UserData>({});
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);

  const activeMode = user.activeMode || "passenger";

  const userRoles = Array.isArray(user.roles)
    ? user.roles.map((role) => role.toLowerCase())
    : [];

  // SHOW VEHICLE DETAILS ONLY IN APPROVED DRIVER MODE
  const isApprovedDriver =
    userRoles.includes("driver") && activeMode === "driver";

  useEffect(() => {
    loadUser();
  }, []);

  // LOAD USER INFORMATION
  const loadUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("user");

      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        const userData = parsed.user || parsed.data?.user || parsed;

        setUser(userData);
      }
    } catch (error) {
      console.log("Profile loading error:", error);
    } finally {
      setLoading(false);
    }
  };

  // SWITCH BETWEEN PASSENGER AND DRIVER MODE
  const switchMode = async (mode: "passenger" | "driver") => {
    if (mode === activeMode || switching) return;

    const roles = Array.isArray(user.roles)
      ? user.roles.map((role) => role.toLowerCase())
      : [];

    // CHECK DRIVER APPLICATION STATUS
    if (mode === "driver" && !roles.includes("driver")) {
      const applicationStatus = user.driverApplicationStatus;

      if (applicationStatus === "pending") {
        Alert.alert(
          "Application Pending",
          "Your driver registration is under review. You will be able to access Driver Mode once it is approved."
        );
        return;
      }

      if (applicationStatus === "rejected") {
        Alert.alert(
          "Application Rejected",
          "Your driver registration was rejected. Would you like to apply again?",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Apply Again",
              onPress: () => router.push(DRIVER_REGISTER_PATH as any),
            },
          ]
        );
        return;
      }

      // NOT REGISTERED
      Alert.alert(
        "Driver Registration",
        "You are not registered as a driver. Would you like to proceed with driver registration?",
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Continue",
            onPress: () => router.push(DRIVER_REGISTER_PATH as any),
          },
        ]
      );

      return;
    }

    // CHECK PASSENGER ACCESS
    if (mode === "passenger" && !roles.includes("passenger")) {
      Alert.alert(
        "Access Denied",
        "You do not have permission to use Passenger mode."
      );
      return;
    }

    try {
      setSwitching(true);

      const token = await AsyncStorage.getItem("token");

      if (!token || !API_URL) {
        Alert.alert(
          "Error",
          "Authentication or API configuration is missing."
        );
        return;
      }

      const baseUrl = API_URL.replace(/\/+$/, "");

      const endpoint = baseUrl.endsWith("/api")
        ? `${baseUrl}/auth/switch-mode`
        : `${baseUrl}/api/auth/switch-mode`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          activeMode: mode,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to switch mode.");
      }

      // GET UPDATED USER INFORMATION
      const updatedUser = {
        ...user,
        ...(result.user || result.data?.user || {}),
        activeMode: mode,
      };

      // UPDATE STATE
      setUser(updatedUser);

      // SAVE UPDATED USER
      await AsyncStorage.setItem("user", JSON.stringify(updatedUser));

      // RETURN TO DASHBOARD ROUTING
      router.replace("/");
    } catch (error: any) {
      Alert.alert(
        "Switch Mode Failed",
        error.message || "Please try again."
      );
    } finally {
      setSwitching(false);
    }
  };

  // LOGOUT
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

  // OPEN OTHER PAGES
  const openPage = (path: any) => {
    router.push(path);
  };

  // OPEN VEHICLE DETAILS
  const openVehicleDetails = () => {
    if (!isApprovedDriver) {
      Alert.alert(
        "Vehicle Details",
        "You need to be in approved Driver Mode to view vehicle details."
      );
      return;
    }

    openPage(VEHICLE_DETAILS_PATH);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#003585" />
      </SafeAreaView>
    );
  }

  const initial =
    user.fullName?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.pageTitle}>My Profile</Text>

        {/* PROFILE HEADER */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.name}>
              {user.fullName || "User"}
            </Text>

            <Text style={styles.phone}>
              {user.phoneNumber || "Phone number unavailable"}
            </Text>
          </View>

          <Pressable
            style={styles.editButton}
            onPress={() => openPage("/personal-info")}
          >
            <Ionicons
              name="pencil-outline"
              size={20}
              color="#003585"
            />
          </Pressable>
        </View>

        {/* ROLE SWITCHER */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Switch Role</Text>

          <View style={styles.switchContainer}>
            <Pressable
              style={[
                styles.roleButton,
                activeMode === "passenger" && styles.activeRole,
              ]}
              onPress={() => switchMode("passenger")}
              disabled={switching}
            >
              <Ionicons
                name="person-outline"
                size={18}
                color={
                  activeMode === "passenger" ? "#FFFFFF" : "#555"
                }
              />

              <Text
                style={[
                  styles.roleText,
                  activeMode === "passenger" && styles.activeRoleText,
                ]}
              >
                Passenger
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.roleButton,
                activeMode === "driver" && styles.activeRole,
              ]}
              onPress={() => switchMode("driver")}
              disabled={switching}
            >
              <Ionicons
                name="car-outline"
                size={19}
                color={activeMode === "driver" ? "#FFFFFF" : "#555"}
              />

              <Text
                style={[
                  styles.roleText,
                  activeMode === "driver" && styles.activeRoleText,
                ]}
              >
                Driver
              </Text>
            </Pressable>
          </View>

          {switching && (
            <ActivityIndicator
              color="#003585"
              style={styles.switchLoader}
            />
          )}
        </View>

        {/* ACCOUNT OPTIONS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <MenuItem
            icon="person-outline"
            title="Personal Information"
            onPress={() => openPage("/personal-info")}
          />

          {/* VEHICLE DETAILS: DRIVER MODE ONLY */}
          {isApprovedDriver && (
            <MenuItem
              icon="car-sport-outline"
              title="Vehicle Details"
              onPress={openVehicleDetails}
            />
          )}

          <MenuItem
            icon="lock-closed-outline"
            title="Change Password"
            onPress={() => openPage("/change-password")}
          />

          <MenuItem
            icon="information-circle-outline"
            title="About SeatShare"
            onPress={() => openPage("/about-seatshare")}
          />

          <MenuItem
            icon="log-out-outline"
            title="Logout"
            danger
            onPress={handleLogout}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// MENU ITEM COMPONENT
type MenuItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  danger?: boolean;
  onPress: () => void;
};

function MenuItem({
  icon,
  title,
  danger,
  onPress,
}: MenuItemProps) {
  return (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <Ionicons
        name={icon}
        size={21}
        color={danger ? "#D93636" : "#003585"}
      />

      <Text style={[styles.menuText, danger && styles.dangerText]}>
        {title}
      </Text>

      {!danger && (
        <Ionicons
          name="chevron-forward"
          size={19}
          color="#999"
        />
      )}
    </Pressable>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FA",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F8FA",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 30,
  },

  pageTitle: {
    fontSize: 25,
    fontWeight: "700",
    color: "#003585",
    marginBottom: 24,
  },

  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 25,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#E8EEF8",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontSize: 25,
    fontWeight: "700",
    color: "#003585",
  },

  profileInfo: {
    flex: 1,
    marginLeft: 13,
  },

  name: {
    fontSize: 17,
    fontWeight: "700",
    color: "#202020",
  },

  phone: {
    fontSize: 13,
    color: "#777",
    marginTop: 4,
  },

  editButton: {
    padding: 8,
  },

  section: {
    marginBottom: 25,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
    marginBottom: 12,
  },

  switchContainer: {
    flexDirection: "row",
    backgroundColor: "#E9EBEF",
    borderRadius: 12,
    padding: 5,
  },

  roleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 9,
    gap: 7,
  },

  activeRole: {
    backgroundColor: "#003585",
  },

  roleText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
  },

  activeRoleText: {
    color: "#FFFFFF",
  },

  switchLoader: {
    marginTop: 10,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 15,
    paddingVertical: 17,
    borderRadius: 12,
    marginBottom: 9,
    gap: 13,
  },

  menuText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: "#292929",
  },

  dangerText: {
    color: "#D93636",
  },
});
