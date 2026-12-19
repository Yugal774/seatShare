
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import {
  useRouter,
  useLocalSearchParams,
} from "expo-router";

const COLORS = {
  primary: "#003585",
  green: "#17A528",
  background: "#F4F7FC",
  white: "#FFFFFF",
  text: "#172B4D",
  secondary: "#64748B",
  border: "#E2E8F0",
};

const PRICE_STEP = 10;

export default function CreateRideScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    startingLocation?: string;
    destination?: string;
    startingLatitude?: string;
    startingLongitude?: string;
    destinationLatitude?: string;
    destinationLongitude?: string;
  }>();

  const [startingLocation, setStartingLocation] = useState("");
  const [destination, setDestination] = useState("");

  const [startingLatitude, setStartingLatitude] = useState("");
  const [startingLongitude, setStartingLongitude] = useState("");
  const [destinationLatitude, setDestinationLatitude] = useState("");
  const [destinationLongitude, setDestinationLongitude] = useState("");

  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [availableSeats, setAvailableSeats] = useState("");

  // These values will be received from the backend
  // after route and fair-price calculation.
  const [suggestedCost, setSuggestedCost] = useState<number | null>(null);
  const [finalCost, setFinalCost] = useState<number | null>(null);

  // Receive route details from the driver dashboard.
  useEffect(() => {
    setStartingLocation(params.startingLocation || "");
    setDestination(params.destination || "");

    setStartingLatitude(params.startingLatitude || "");
    setStartingLongitude(params.startingLongitude || "");
    setDestinationLatitude(params.destinationLatitude || "");
    setDestinationLongitude(params.destinationLongitude || "");
  }, [
    params.startingLocation,
    params.destination,
    params.startingLatitude,
    params.startingLongitude,
    params.destinationLatitude,
    params.destinationLongitude,
  ]);

  const InputField = ({
    label,
    placeholder,
    value,
    onChangeText,
    icon,
    keyboardType = "default",
  }: any) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputContainer}>
        <Ionicons
          name={icon}
          size={20}
          color={COLORS.primary}
        />

        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.secondary}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
        />
      </View>
    </View>
  );

  const handleCalculateRoute = () => {
    if (!startingLocation.trim() || !destination.trim()) {
      Alert.alert(
        "Missing Location",
        "Please enter both starting location and destination."
      );
      return;
    }

    if (
      !startingLatitude ||
      !startingLongitude ||
      !destinationLatitude ||
      !destinationLongitude
    ) {
      Alert.alert(
        "Location Coordinates Missing",
        "Please select both locations on the dashboard map before calculating the route."
      );
      return;
    }

    if (!departureDate.trim() || !departureTime.trim()) {
      Alert.alert(
        "Missing Departure Details",
        "Please enter your departure date and time."
      );
      return;
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(departureDate) ||
      Number.isNaN(Date.parse(departureDate))
    ) {
      Alert.alert(
        "Invalid Date",
        "Please enter the date in YYYY-MM-DD format."
      );
      return;
    }

    if (!/^(0?[1-9]|1[0-2]):[0-5]\d\s?(AM|PM)$/i.test(departureTime) &&
        !/^([01]\d|2[0-3]):[0-5]\d$/.test(departureTime)) {
      Alert.alert(
        "Invalid Time",
        "Please enter the time in HH:MM (24-hour) or HH:MM AM/PM format."
      );
      return;
    }

    if (
      !availableSeats.trim() ||
      !Number.isInteger(Number(availableSeats)) ||
      Number(availableSeats) <= 0
    ) {
      Alert.alert(
        "Invalid Seats",
        "Please enter a valid number of available seats."
      );
      return;
    }

    // Reset previous calculation when calculating a new route.
    setSuggestedCost(null);
    setFinalCost(null);

    // Backend A* route calculation will be connected here.
    console.log("Route calculation request:", {
      startingLocation,
      destination,
      startingCoordinates: {
        latitude: Number(startingLatitude),
        longitude: Number(startingLongitude),
      },
      destinationCoordinates: {
        latitude: Number(destinationLatitude),
        longitude: Number(destinationLongitude),
      },
      departureDate,
      departureTime,
      availableSeats: Number(availableSeats),
    });
  };

  const decreaseCost = () => {
    if (finalCost !== null && finalCost > PRICE_STEP) {
      setFinalCost(finalCost - PRICE_STEP);
    }
  };

  const increaseCost = () => {
    if (finalCost !== null) {
      setFinalCost(finalCost + PRICE_STEP);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={COLORS.primary}
            />
          </Pressable>

          <View>
            <Text style={styles.title}>Create Ride</Text>
            <Text style={styles.subtitle}>
              Enter your trip details
            </Text>
          </View>
        </View>

        {/* Route Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Route Details
          </Text>

          <InputField
            label="Starting Location"
            placeholder="Enter starting location"
            value={startingLocation}
            onChangeText={(value: string) => {
              setStartingLocation(value);
              setStartingLatitude("");
              setStartingLongitude("");
              setSuggestedCost(null);
              setFinalCost(null);
            }}
            icon="location"
          />

          <InputField
            label="Destination"
            placeholder="Enter destination"
            value={destination}
            onChangeText={(value: string) => {
              setDestination(value);
              setDestinationLatitude("");
              setDestinationLongitude("");
              setSuggestedCost(null);
              setFinalCost(null);
            }}
            icon="location-outline"
          />

          {/* Map Preview */}
          <View style={styles.mapPreview}>
            <Ionicons
              name="map-outline"
              size={35}
              color={COLORS.primary}
            />

            <Text style={styles.mapText}>
              Route will appear after calculation
            </Text>
          </View>
        </View>

        {/* Departure Details */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Departure Details
          </Text>

          <View style={styles.row}>
            <View style={styles.halfWidth}>
              <InputField
                label="Departure Date"
                placeholder="YYYY-MM-DD"
                value={departureDate}
                onChangeText={setDepartureDate}
                icon="calendar-outline"
              />
            </View>

            <View style={styles.halfWidth}>
              <InputField
                label="Departure Time"
                placeholder="HH:MM"
                value={departureTime}
                onChangeText={setDepartureTime}
                icon="time-outline"
              />
            </View>
          </View>
        </View>

        {/* Seats */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Ride Capacity
          </Text>

          <InputField
            label="Available Seats"
            placeholder="Enter available seats"
            value={availableSeats}
            onChangeText={setAvailableSeats}
            icon="people-outline"
            keyboardType="numeric"
          />
        </View>

        {/* Trip Estimate */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Trip Estimate
          </Text>

          <View style={styles.estimateRow}>
            <View style={styles.estimateItem}>
              <Ionicons
                name="navigate-outline"
                size={22}
                color={COLORS.primary}
              />
              <Text style={styles.estimateValue}>--</Text>
              <Text style={styles.estimateLabel}>
                Distance
              </Text>
            </View>

            <View style={styles.estimateItem}>
              <Ionicons
                name="time-outline"
                size={22}
                color={COLORS.primary}
              />
              <Text style={styles.estimateValue}>--</Text>
              <Text style={styles.estimateLabel}>
                Duration
              </Text>
            </View>

            <View style={styles.estimateItem}>
              <Ionicons
                name="cash-outline"
                size={22}
                color={COLORS.primary}
              />
              <Text style={styles.estimateValue}>
                {finalCost !== null
                  ? `NPR ${finalCost}`
                  : "--"}
              </Text>
              <Text style={styles.estimateLabel}>
                Per Passenger
              </Text>
            </View>
          </View>

          <Text style={styles.estimateNote}>
            Trip estimates will appear after route calculation.
          </Text>

          {/* Suggested Fair Price */}
          <View style={styles.priceContainer}>
            <Text style={styles.priceTitle}>
              Suggested Fair Price
            </Text>

            <Text style={styles.priceAmount}>
              {suggestedCost !== null
                ? `NPR ${suggestedCost}`
                : "Not calculated yet"}
            </Text>

            <Text style={styles.priceDescription}>
              Adjust the suggested price if needed.
            </Text>

            <View style={styles.priceControls}>
              <Pressable
                style={[
                  styles.priceButton,
                  (finalCost === null || finalCost <= PRICE_STEP) &&
                    styles.disabledButton,
                ]}
                onPress={decreaseCost}
                disabled={finalCost === null || finalCost <= PRICE_STEP}
              >
                <Ionicons
                  name="remove"
                  size={23}
                  color={COLORS.primary}
                />
              </Pressable>

              <Text style={styles.finalPrice}>
                {finalCost !== null
                  ? `NPR ${finalCost}`
                  : "--"}
              </Text>

              <Pressable
                style={[
                  styles.priceButton,
                  finalCost === null && styles.disabledButton,
                ]}
                onPress={increaseCost}
                disabled={finalCost === null}
              >
                <Ionicons
                  name="add"
                  size={23}
                  color={COLORS.primary}
                />
              </Pressable>
            </View>

            <Text style={styles.priceHint}>
              Each adjustment changes the price by NPR {PRICE_STEP}.
            </Text>
          </View>
        </View>

        {/* Calculate Route Button */}
        <Pressable
          style={styles.calculateButton}
          onPress={handleCalculateRoute}
        >
          <Ionicons
            name="git-branch-outline"
            size={20}
            color={COLORS.white}
          />

          <Text style={styles.calculateButtonText}>
            Calculate Route
          </Text>
        </Pressable>

        <Text style={styles.footerText}>
          Review your route and suggested price before publishing your ride.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    padding: 18,
    paddingBottom: 35,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 22,
    gap: 14,
  },

  backButton: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 23,
    fontWeight: "700",
    color: COLORS.primary,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 3,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 17,
  },

  fieldContainer: {
    marginBottom: 15,
    flex: 1,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 49,
    gap: 10,
  },

  input: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    paddingVertical: 10,
  },

  mapPreview: {
    height: 110,
    backgroundColor: "#EDF2FA",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 2,
  },

  mapText: {
    fontSize: 12,
    color: COLORS.secondary,
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  halfWidth: {
    flex: 1,
  },

  estimateRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },

  estimateItem: {
    alignItems: "center",
    gap: 5,
  },

  estimateValue: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.primary,
  },

  estimateLabel: {
    fontSize: 11,
    color: COLORS.secondary,
  },

  estimateNote: {
    fontSize: 11,
    color: COLORS.secondary,
    textAlign: "center",
    marginTop: 17,
  },

  priceContainer: {
    backgroundColor: "#F4F7FC",
    borderRadius: 12,
    padding: 15,
    marginTop: 20,
    alignItems: "center",
  },

  priceTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },

  priceAmount: {
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.primary,
    marginTop: 10,
  },

  priceDescription: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 5,
  },

  priceControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 25,
    marginTop: 15,
  },

  priceButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.4,
  },

  finalPrice: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.primary,
    minWidth: 95,
    textAlign: "center",
  },

  priceHint: {
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 12,
  },

  calculateButton: {
    backgroundColor: COLORS.primary,
    height: 53,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 3,
  },

  calculateButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
  },

  footerText: {
    textAlign: "center",
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 13,
  },
});
