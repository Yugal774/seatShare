
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

interface User {
  _id?: string;
  fullName?: string;
  phoneNumber?: string;
  roles?: string | string[];
  driverApplicationStatus?: string;
}

export default function PersonalInfo() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserInfo();
  }, []);

  // LOAD USER INFORMATION FROM ASYNC STORAGE
  const loadUserInfo = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");

      if (userData) {
        const parsedData = JSON.parse(userData);

        const userInfo =
          parsedData.user ||
          parsedData.data?.user ||
          parsedData;

        setUser(userInfo);
      }
    } catch (error) {
      console.log("Error loading account information:", error);
    } finally {
      setLoading(false);
    }
  };

  // FORMAT USER ROLES
  const role = Array.isArray(user?.roles)
    ? user.roles.join(", ")
    : user?.roles;

  // LOADING SCREEN
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#003585" />
      </SafeAreaView>
    );
  }

  // INFORMATION ROW COMPONENT
  const InfoRow = ({
    icon,
    label,
    value,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string;
  }) => (
    <>
      <View style={styles.infoRow}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={21} color="#003585" />
        </View>

        <View style={styles.infoContent}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>
            {value || "Not available"}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            hitSlop={10}
          >
            <Ionicons name="arrow-back" size={23} color="#003585" />
          </Pressable>

          <Text style={styles.headerTitle}>
            Personal Details
          </Text>
        </View>

        {/* ACCOUNT DETAILS */}
        <Text style={styles.sectionTitle}>
          Account Details
        </Text>

        <View style={styles.card}>
          <InfoRow
            icon="person-outline"
            label="Full Name"
            value={user?.fullName}
          />

          <InfoRow
            icon="call-outline"
            label="Phone Number"
            value={user?.phoneNumber}
          />

          <InfoRow
            icon="shield-checkmark-outline"
            label="Account Role"
            value={role}
          />
        </View>

        {/* DRIVER APPLICATION STATUS */}
        {user?.driverApplicationStatus && (
          <>
            <Text style={styles.sectionTitle}>
              Driver Application
            </Text>

            <View style={styles.card}>
              <View style={styles.infoRow}>
                <View style={styles.iconContainer}>
                  <Ionicons
                    name="document-text-outline"
                    size={21}
                    color="#003585"
                  />
                </View>

                <View style={styles.infoContent}>
                  <Text style={styles.label}>
                    Application Status
                  </Text>

                  <Text style={styles.value}>
                    {user.driverApplicationStatus
                      .charAt(0).toUpperCase() +
                      user.driverApplicationStatus.slice(1)}
                  </Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8FC",
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F6F8FC",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 25,
  },

  backButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "flex-start",
    marginRight: 12,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#003585",
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8993A4",
    marginHorizontal: 20,
    marginBottom: 12,
    marginTop: 5,
  },

  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9EDF4",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    marginBottom: 25,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 19,
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#EEF3FC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  infoContent: {
    flex: 1,
  },

  label: {
    fontSize: 13,
    color: "#8993A4",
    marginBottom: 6,
  },

  value: {
    fontSize: 15,
    fontWeight: "600",
    color: "#202B3C",
  },

  divider: {
    height: 1,
    backgroundColor: "#EEF0F4",
    marginLeft: 58,
  },
});
