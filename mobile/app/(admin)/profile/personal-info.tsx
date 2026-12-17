
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

interface Admin {
  fullName?: string;
  phoneNumber?: string;
  roles?: string | string[];
}

export default function PersonalInfo() {
  const router = useRouter();

  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminInfo();
  }, []);

  const loadAdminInfo = async () => {
    try {
      const userData = await AsyncStorage.getItem("user");

      if (userData) {
        const parsedData = JSON.parse(userData);
        const user = parsedData.user || parsedData.data?.user || parsedData;

        setAdmin(user);
      }
    } catch (error) {
      console.log("Error loading account information:", error);
    } finally {
      setLoading(false);
    }
  };

  const role = Array.isArray(admin?.roles)
    ? admin.roles.join(", ")
    : admin?.roles;

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#003585" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={10}
        >
          <Ionicons name="arrow-back" size={23} color="#003585" />
        </Pressable>

        <Text style={styles.headerTitle}>Personal Details</Text>
      </View>

      {/* Account Details Section */}
      <Text style={styles.sectionTitle}>Account Details</Text>

      {/* Information Card */}
      <View style={styles.card}>
        {/* Full Name */}
        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="person-outline" size={21} color="#003585" />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Full Name</Text>
            <Text style={styles.value}>
              {admin?.fullName || "Not available"}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Phone Number */}
        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons name="call-outline" size={21} color="#003585" />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Phone Number</Text>
            <Text style={styles.value}>
              {admin?.phoneNumber || "Not available"}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Account Role */}
        <View style={styles.infoRow}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={21}
              color="#003585"
            />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Account Role</Text>
            <Text style={styles.value}>
              {role || "Not available"}
            </Text>
          </View>
        </View>
      </View>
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
