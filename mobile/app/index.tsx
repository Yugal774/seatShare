
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import MapView, { Marker, UrlTile } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

// Coordinate type
type Coordinate = {
  latitude: number;
  longitude: number;
};

export default function Home() {
  // Stadia API key
  const apiKey = process.env.EXPO_PUBLIC_STADIA_API_KEY;

  // Pickup and destination states
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");

  // Store selected coordinates
  const [pickupCoords, setPickupCoords] = useState<Coordinate | null>(null);
  const [destinationCoords, setDestinationCoords] = useState<Coordinate | null>(
    null,
  );

  // Track active input
  const [activeField, setActiveField] = useState<"pickup" | "destination">(
    "pickup",
  );

  // Track active bottom tab
  const [activeTab, setActiveTab] = useState("Home");

  // Handle map selection
  const handleMapPress = async (event: any) => {
    // Get selected coordinates
    const coordinate: Coordinate = event.nativeEvent.coordinate;

    // Store active input
    const selectedField = activeField;

    // Update marker immediately
    if (selectedField === "pickup") {
      setPickupCoords(coordinate);
    } else {
      setDestinationCoords(coordinate);
    }

    // Default location name
    let locationName = `${coordinate.latitude.toFixed(5)}, ${coordinate.longitude.toFixed(5)}`;

    try {
      // Reverse geocoding
      const result = await Location.reverseGeocodeAsync({
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
      });

      // Get readable location name
      if (result.length > 0) {
        const place = result[0];

        locationName =
          [place.name, place.street, place.district, place.city, place.region]
            .filter(Boolean)
            .filter((value, index, array) => array.indexOf(value) === index)
            .join(", ") || locationName;
      }
    } catch (error) {
      console.log("Reverse geocoding error:", error);
    }

    // Update selected input
    if (selectedField === "pickup") {
      setPickup(locationName);
    } else {
      setDestination(locationName);
    }
  };

  // Handle bottom navigation
  const handleTabPress = (tab: string) => {
    setActiveTab(tab);

    if (tab !== "Home") {
      Alert.alert(tab, `${tab} screen will be connected soon.`);
    }
  };

  // Handle shortcut buttons
  const handleShortcut = (name: string) => {
    Alert.alert(name, `${name} feature will be connected soon.`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Section */}
        <View style={styles.header}>
          <Image
            source={require("../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.headerText}>
            <Text style={styles.logoName}>
              <Text style={{ color: "#003585" }}>Seat</Text>
              <Text style={{ color: "#17A528" }}>Share</Text>
            </Text>

            <Text style={styles.tagline}>Ride Together, Go Further</Text>
          </View>
        </View>

        {/* Map Section */}
        <View style={styles.mapSection}>
          <MapView
            style={styles.map}
            mapType="none"
            initialRegion={{
              latitude: 27.7172,
              longitude: 85.324,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            onPress={handleMapPress}
          >
            {/* Stadia Maps Tiles */}
            {apiKey ? (
              <UrlTile
                urlTemplate={`https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}.png?api_key=${apiKey.trim()}`}
                maximumZ={20}
                tileSize={256}
              />
            ) : null}

            {/* Pickup Marker */}
            {pickupCoords && (
              <Marker
                coordinate={pickupCoords}
                title="Pickup Location"
                description={pickup}
                pinColor="#17A528"
              />
            )}

            {/* Destination Marker */}
            {destinationCoords && (
              <Marker
                coordinate={destinationCoords}
                title="Destination"
                description={destination}
                pinColor="#003585"
              />
            )}
          </MapView>

          {/* Pickup and Destination UI */}
          <View style={styles.searchContainer}>
            <Text style={styles.searchTitle}>Plan Your Ride</Text>

            {/* Pickup Input */}
            <View
              style={[
                styles.inputContainer,
                activeField === "pickup" && styles.activeInput,
              ]}
            >
              <View style={styles.pickupDot} />

              <TextInput
                style={styles.input}
                placeholder="Enter pickup location"
                placeholderTextColor="#888888"
                value={pickup}
                onChangeText={(text) => {
                  setPickup(text);
                  setPickupCoords(null);
                }}
                onFocus={() => setActiveField("pickup")}
              />

              <Ionicons name="navigate-outline" size={21} color="#003585" />
            </View>

            {/* Destination Input */}
            <View
              style={[
                styles.inputContainer,
                activeField === "destination" && styles.activeInput,
              ]}
            >
              <View style={styles.destinationDot} />

              <TextInput
                style={styles.input}
                placeholder="Enter destination"
                placeholderTextColor="#888888"
                value={destination}
                onChangeText={(text) => {
                  setDestination(text);
                  setDestinationCoords(null);
                }}
                onFocus={() => setActiveField("destination")}
              />

              <Ionicons
                name="swap-vertical-outline"
                size={21}
                color="#003585"
              />
            </View>

            {/* Map Instruction */}
            <Text style={styles.hint}>
              Select an input, then tap the map to choose a location.
            </Text>

            {/* Find Rides Button */}
            <Pressable
              style={styles.findRideButton}
              onPress={() => {
                if (!pickup || !destination) {
                  Alert.alert(
                    "Missing Location",
                    "Please select both pickup and destination.",
                  );
                  return;
                }

                Alert.alert(
                  "Find Rides",
                  `Pickup: ${pickup}\nDestination: ${destination}`,
                );
              }}
            >
              <Ionicons name="search" size={20} color="#FFFFFF" />

              <Text style={styles.findRideText}>Find Rides</Text>
            </Pressable>
          </View>

          {/* Map Attribution */}
          <Text style={styles.attribution}>
            © Stadia Maps © OpenMapTiles © OpenStreetMap
          </Text>
        </View>

        {/* Quick Action Cards */}
        <View style={styles.quickActions}>
          {/* Join a Ride */}
          <Pressable
            style={[styles.actionCard, styles.joinCard]}
            onPress={() => handleShortcut("Join a Ride")}
          >
            <Ionicons name="people" size={25} color="#20A66D" />

            <Text style={styles.actionText}>Join a Ride</Text>
          </Pressable>

          {/* Ride History */}
          <Pressable
            style={[styles.actionCard, styles.historyCard]}
            onPress={() => handleShortcut("Ride History")}
          >
            <Ionicons name="time" size={25} color="#F28B30" />

            <Text style={styles.actionText}>Ride History</Text>
          </Pressable>
        </View>

        {/* Suggested Rides Section */}
        <View style={styles.suggestedSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Suggested Rides</Text>

            <Pressable onPress={() => handleShortcut("All Rides")}>
              <Text style={styles.seeAll}>See All →</Text>
            </Pressable>
          </View>

          {/* Suggested Ride Card */}
          <View style={styles.rideCard}>
            <Image
              source={{
                uri: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400",
              }}
              style={styles.rideImage}
            />

            <View style={styles.rideDetails}>
              <Text style={styles.rideRoute}>New Baneshwor → Thapathali</Text>

              <View style={styles.rideInfo}>
                <Ionicons name="people" size={13} color="#20A66D" />
                <Text style={styles.seatsText}>3 Seats Left</Text>
              </View>

              <View style={styles.rideInfo}>
                <Ionicons name="calendar-outline" size={13} color="#003585" />
                <Text style={styles.rideSmallText}>Today, 10:00 AM</Text>
              </View>

              <View style={styles.rideInfo}>
                <Ionicons name="cash-outline" size={13} color="#777777" />
                <Text style={styles.rideSmallText}>NPR 50 / seat</Text>
              </View>
            </View>

            <Pressable
              style={styles.joinRideButton}
              onPress={() => handleShortcut("Join Ride")}
            >
              <Text style={styles.joinRideText}>Join Ride</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {/* Home */}
        <Pressable
          style={styles.tabItem}
          onPress={() => handleTabPress("Home")}
        >
          <Ionicons
            name="home"
            size={23}
            color={activeTab === "Home" ? "#453BDF" : "#888888"}
          />

          <Text
            style={[
              styles.tabText,
              activeTab === "Home" && styles.activeTabText,
            ]}
          >
            Home
          </Text>
        </Pressable>

        {/* Notifications */}
        <Pressable
          style={styles.tabItem}
          onPress={() => handleTabPress("Notifications")}
        >
          <Ionicons
            name="notifications-outline"
            size={23}
            color={activeTab === "Notifications" ? "#453BDF" : "#888888"}
          />

          <Text
            style={[
              styles.tabText,
              activeTab === "Notifications" && styles.activeTabText,
            ]}
          >
            Notifications
          </Text>
        </Pressable>

        {/* Profile */}
        <Pressable
          style={styles.tabItem}
          onPress={() => handleTabPress("Profile")}
        >
          <Ionicons
            name="person-outline"
            size={23}
            color={activeTab === "Profile" ? "#453BDF" : "#888888"}
          />

          <Text
            style={[
              styles.tabText,
              activeTab === "Profile" && styles.activeTabText,
            ]}
          >
            Profile
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Header Styles
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    gap: 8,
  },

  logo: {
    width: 43,
    height: 43,
  },

  headerText: {
    flex: 1,
  },

  logoName: {
    fontSize: 21,
    fontWeight: "700",
  },

  tagline: {
    fontSize: 11,
    color: "#777777",
  },

  profileButton: {
    width: 43,
    height: 43,
    borderRadius: 25,
    backgroundColor: "#F1F1F1",
    alignItems: "center",
    justifyContent: "center",
  },

  // Map Styles
  mapSection: {
    height: 390,
    marginTop: 8,
    overflow: "hidden",
    position: "relative",
  },

  map: {
    ...StyleSheet.absoluteFill,
  },

  // Search Container
  searchContainer: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    backgroundColor: "#FFFFFF",
    padding: 13,
    borderRadius: 14,
    elevation: 5,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 5,
  },

  searchTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#003585",
    marginBottom: 12,
  },

  // Input Styles
  inputContainer: {
    height: 47,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDDDDD",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 9,
  },

  activeInput: {
    borderColor: "#17A528",
    borderWidth: 1.5,
  },

  input: {
    flex: 1,
    fontSize: 13,
    color: "#333333",
    marginLeft: 10,
  },

  pickupDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#17A528",
  },

  destinationDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#003585",
  },

  hint: {
    fontSize: 10,
    color: "#888888",
    marginTop: 2,
    marginBottom: 10,
  },

  // Find Ride Button
  findRideButton: {
    height: 43,
    backgroundColor: "#20A66D",
    borderRadius: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  findRideText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  // Map Attribution
  attribution: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 5,
    borderRadius: 5,
    fontSize: 9,
    color: "#333333",
  },

  // Quick Action Cards
  quickActions: {
    flexDirection: "row",
    marginHorizontal: 15,
    marginTop: 18,
    gap: 12,
  },

  actionCard: {
    flex: 1,
    height: 88,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  joinCard: {
    backgroundColor: "#E6F6EE",
  },

  historyCard: {
    backgroundColor: "#FFF0E2",
  },

  actionText: {
    fontSize: 12,
    color: "#333333",
    fontWeight: "500",
  },

  // Suggested Rides
  suggestedSection: {
    marginHorizontal: 15,
    marginTop: 22,
    marginBottom: 20,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#222222",
  },

  seeAll: {
    fontSize: 12,
    color: "#453BDF",
  },

  // Ride Card
  rideCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EEEEEE",
    borderRadius: 13,
    padding: 9,
    gap: 9,
  },

  rideImage: {
    width: 78,
    height: 85,
    borderRadius: 9,
  },

  rideDetails: {
    flex: 1,
    gap: 5,
  },

  rideRoute: {
    fontSize: 11,
    fontWeight: "600",
    color: "#222222",
  },

  rideInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  seatsText: {
    fontSize: 10,
    color: "#20A66D",
  },

  rideSmallText: {
    fontSize: 10,
    color: "#777777",
  },

  joinRideButton: {
    backgroundColor: "#20A66D",
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 8,
  },

  joinRideText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "600",
  },

  // Bottom Navigation
  bottomNav: {
    height: 62,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
    elevation: 10,
  },

  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  tabText: {
    fontSize: 10,
    color: "#888888",
  },

  activeTabText: {
    color: "#453BDF",
    fontWeight: "600",
  },
});
