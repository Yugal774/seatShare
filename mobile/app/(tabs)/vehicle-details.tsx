
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

type VehicleData = {
  vehicleName?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  totalSeats?: number;
  licenseNumber?: string;
  licenseImage?: string;
  blueBookImage?: string;
  status?: string;
};

export default function VehicleDetails() {
  const router = useRouter();

  const [vehicle, setVehicle] = useState<VehicleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadVehicleDetails();
  }, []);

  const loadVehicleDetails = async () => {
    try {
      setLoading(true);
      setError("");

      // Get login token from AsyncStorage
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        setError("Please log in again to view vehicle details.");
        return;
      }

      if (!API_URL) {
        setError("API URL is not configured.");
        return;
      }

      // Prepare backend endpoint
      const baseUrl = API_URL.replace(/\/+$/, "");

      const endpoint = baseUrl.endsWith("/api")
        ? `${baseUrl}/driver/profile`
        : `${baseUrl}/api/driver/profile`;

      // Request driver application from backend
      const response = await fetch(endpoint, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load vehicle details."
        );
      }

      // Get driver information from response
      const driverData =
        result.driver ||
        result.data?.driver;

      if (!driverData) {
        throw new Error("Driver application not found.");
      }

      setVehicle(driverData);
    } catch (error: any) {
      console.log("Vehicle details error:", error);
      setError(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const DetailRow = ({
    icon,
    label,
    value,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value?: string | number;
  }) => (
    <View style={styles.detailRow}>
      <View style={styles.iconContainer}>
        <Ionicons name={icon} size={20} color="#003585" />
      </View>

      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>
          {value !== undefined && value !== null && value !== ""
            ? String(value)
            : "Not available"}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#003585" />
        <Text style={styles.loadingText}>
          Loading vehicle details...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#003585" />
        </Pressable>

        <Text style={styles.headerTitle}>Vehicle Details</Text>

        <View style={styles.headerSpace} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.introContainer}>
          <View style={styles.vehicleIcon}>
            <Ionicons name="car-sport" size={35} color="#003585" />
          </View>

          <Text style={styles.introTitle}>
            Your Vehicle Information
          </Text>

          <Text style={styles.introSubtitle}>
            Details of the vehicle registered with your driver account.
          </Text>
        </View>

        {error ? (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={30}
              color="#D93025"
            />

            <Text style={styles.emptyText}>{error}</Text>

            <Pressable
              style={styles.retryButton}
              onPress={loadVehicleDetails}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        ) : vehicle ? (
          <View style={styles.detailsCard}>
            <DetailRow
              icon="car-outline"
              label="Vehicle Name"
              value={vehicle.vehicleName}
            />

            <View style={styles.separator} />

            <DetailRow
              icon="card-outline"
              label="Vehicle Number"
              value={vehicle.vehicleNumber}
            />

            <View style={styles.separator} />

            <DetailRow
              icon="bicycle-outline"
              label="Vehicle Type"
              value={vehicle.vehicleType}
            />

            <View style={styles.separator} />

            <DetailRow
              icon="people-outline"
              label="Total Seats"
              value={vehicle.totalSeats}
            />

            <View style={styles.separator} />

            <DetailRow
              icon="document-text-outline"
              label="Driving License Number"
              value={vehicle.licenseNumber}
            />

            <View style={styles.separator} />

            <DetailRow
              icon="checkmark-circle-outline"
              label="Application Status"
              value={vehicle.status?.toUpperCase()}
            />
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="information-circle-outline"
              size={25}
              color="#777777"
            />

            <Text style={styles.emptyText}>
              No vehicle information found.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F7FB",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#777777",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: "#FFFFFF",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: "700",
    color: "#003585",
    marginLeft: 8,
  },
  headerSpace: {
    width: 40,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 35,
  },
  introContainer: {
    alignItems: "center",
    marginTop: 15,
    marginBottom: 25,
  },
  vehicleIcon: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: "#E5EDFA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  introTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#003585",
  },
  introSubtitle: {
    fontSize: 13,
    color: "#777777",
    textAlign: "center",
    marginTop: 7,
    lineHeight: 20,
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 5,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 17,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: "#EAF0FA",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: "#888888",
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#222222",
  },
  separator: {
    height: 1,
    backgroundColor: "#EEEEEE",
    marginLeft: 55,
  },
  emptyContainer: {
    marginTop: 15,
    padding: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    color: "#777777",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#003585",
    paddingHorizontal: 25,
    paddingVertical: 11,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
