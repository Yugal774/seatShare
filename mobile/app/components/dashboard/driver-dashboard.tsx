
import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import MapView, { Marker, Polyline, UrlTile } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

// COLORS
const COLORS = {
  primary: "#0C4296",
  green: "#24A66A",
  secondaryGreen: "#24A66A",
  text: "#333333",
  secondaryText: "#777777",
  white: "#FFFFFF",
  border: "#EEEEEE",
  lightBlue: "#EDF3FF",
  lightGreen: "#E6F6EE",
  background: "#FFFFFF",
};

const STADIA_API_KEY = process.env.EXPO_PUBLIC_STADIA_API_KEY;

// COORDINATE TYPE
type Coordinate = {
  latitude: number;
  longitude: number;
};

const INITIAL_PICKUP: Coordinate = {
  latitude: 27.6915,
  longitude: 85.342,
};

const INITIAL_DESTINATION: Coordinate = {
  latitude: 27.6942,
  longitude: 85.319,
};

const INITIAL_REGION = {
  latitude: 27.693,
  longitude: 85.331,
  latitudeDelta: 0.035,
  longitudeDelta: 0.035,
};

// DRIVER TOOL CARD
type ToolCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  tint?: "blue" | "green";
  onPress: () => void;
};

function DriverToolCard({
  icon,
  title,
  description,
  tint = "blue",
  onPress,
}: ToolCardProps) {
  return (
    <Pressable
      style={[
        styles.toolCard,
        tint === "green"
          ? styles.greenToolCard
          : styles.blueToolCard,
      ]}
      onPress={onPress}
    >
      <View style={styles.toolIconRow}>
        <Ionicons
          name={icon}
          size={25}
          color={
            tint === "green"
              ? COLORS.secondaryGreen
              : COLORS.primary
          }
        />

        <Ionicons
          name="chevron-forward"
          size={15}
          color={COLORS.primary}
        />
      </View>

      <Text style={styles.toolTitle}>{title}</Text>

      <Text style={styles.toolDescription}>
        {description}
      </Text>
    </Pressable>
  );
}

// DRIVER HOME SCREEN
export default function DriverHomeScreen() {
  const router = useRouter();

  const [pickup, setPickup] = useState(
    "New Baneshwor, Kathmandu"
  );

  const [destination, setDestination] = useState(
    "Thapathali, Kathmandu"
  );

  const [pickupCoordinate, setPickupCoordinate] =
    useState<Coordinate>(INITIAL_PICKUP);

  const [destinationCoordinate, setDestinationCoordinate] =
    useState<Coordinate>(INITIAL_DESTINATION);

  const [activeField, setActiveField] = useState<
    "pickup" | "destination"
  >("pickup");

  const [activeTab, setActiveTab] = useState("Home");

  const [isOnline, setIsOnline] = useState(true);

  // PLACEHOLDER NAVIGATION
  const showComingSoon = (screen: string) => {
    Alert.alert(
      screen,
      `${screen} screen will be connected soon.`
    );
  };

  // REVERSE GEOCODING
  const reverseGeocode = async (
    coordinate: Coordinate
  ) => {
    try {
      const results =
        await Location.reverseGeocodeAsync(coordinate);

      const place = results[0];

      if (!place) return "Selected Location";

      return [
        place.name,
        place.street,
        place.subregion,
        place.city,
      ]
        .filter(Boolean)
        .filter(
          (value, index, array) =>
            array.indexOf(value) === index
        )
        .join(", ") || "Selected Location";
    } catch {
      return "Selected Location";
    }
  };

  // SELECT LOCATION FROM MAP
  const handleMapPress = async (
    coordinate: Coordinate
  ) => {
    const placeName = await reverseGeocode(coordinate);

    if (activeField === "pickup") {
      setPickupCoordinate(coordinate);
      setPickup(placeName);
    } else {
      setDestinationCoordinate(coordinate);
      setDestination(placeName);
    }
  };

  // CURRENT LOCATION
  const useCurrentLocation = async () => {
    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please allow location access."
        );
        return;
      }

      const current =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      const coordinate = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };

      const placeName = await reverseGeocode(coordinate);

      setPickupCoordinate(coordinate);

      setPickup(
        placeName === "Selected Location"
          ? "Current Location"
          : placeName
      );

      setActiveField("pickup");
    } catch {
      Alert.alert(
        "Location Error",
        "Unable to get your current location."
      );
    }
  };

  // SWAP PICKUP AND DESTINATION
  const swapLocations = () => {
    const oldPickup = pickup;
    const oldCoordinate = pickupCoordinate;

    setPickup(destination);
    setDestination(oldPickup);

    setPickupCoordinate(destinationCoordinate);
    setDestinationCoordinate(oldCoordinate);

    setActiveField("pickup");
  };

  // CREATE RIDE
  const createRide = () => {
    if (!pickup.trim() || !destination.trim()) {
      Alert.alert(
        "Missing Location",
        "Please select both pickup and destination."
      );
      return;
    }

    Alert.alert(
      "Create Ride",
      `Pickup: ${pickup}\nDestination: ${destination}`
    );
  };

  // BOTTOM NAVIGATION
  const handleTabPress = (tab: string) => {
    setActiveTab(tab);

    if (tab === "Profile") {
      router.push("/(tabs)/profile");
      return;
    }

    if (tab !== "Home") {
      showComingSoon(tab);
    }
  };

  const routeCoordinates = [
    pickupCoordinate,
    destinationCoordinate,
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons
              name="car-sport"
              size={39}
              color={COLORS.primary}
            />

            <View style={styles.headerText}>
              <Text style={styles.logoName}>
                <Text style={{ color: "#0C4296" }}>Seat</Text>
                <Text style={{ color: "#24A66A" }}>Share</Text>
              </Text>

              <Text style={styles.tagline}>
                Ride Together, Go Further
              </Text>
            </View>
          </View>

          {/* NOTIFICATION */}
          <Pressable
            style={styles.notificationButton}
            onPress={() => showComingSoon("Notifications")}
          >
            <Ionicons
              name="notifications"
              size={23}
              color={COLORS.primary}
            />

            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        {/* GREETING */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>
            Hello, Driver!
          </Text>

          <Text style={styles.subtitle}>
            Plan your rides and manage your journey
          </Text>
        </View>

        {/* PICKUP AND DESTINATION */}
        <View style={styles.locationCard}>
          <View style={styles.locationInputs}>
            <View style={styles.locationIconColumn}>
              <View style={styles.pickupDot} />

              <View style={styles.dottedLine} />

              <Ionicons
                name="location"
                size={23}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.inputColumn}>
              <Text style={styles.inputLabel}>
                Pickup Location
              </Text>

              <View style={styles.inputRow}>
                <TextInput
                  style={styles.locationInput}
                  value={pickup}
                  onChangeText={setPickup}
                  onFocus={() => setActiveField("pickup")}
                  placeholder="Enter pickup location"
                  placeholderTextColor="#888888"
                  returnKeyType="next"
                />

                {pickup.length > 0 && (
                  <Pressable onPress={() => setPickup("")}>
                    <Ionicons
                      name="close-circle"
                      size={17}
                      color="#AAAAAA"
                    />
                  </Pressable>
                )}
              </View>

              <View style={styles.inputDivider} />

              <Text style={styles.inputLabel}>
                Destination
              </Text>

              <View style={styles.inputRow}>
                <TextInput
                  style={styles.locationInput}
                  value={destination}
                  onChangeText={setDestination}
                  onFocus={() =>
                    setActiveField("destination")
                  }
                  placeholder="Enter destination"
                  placeholderTextColor="#888888"
                  returnKeyType="done"
                />

                {destination.length > 0 && (
                  <Pressable
                    onPress={() => setDestination("")}
                  >
                    <Ionicons
                      name="close-circle"
                      size={17}
                      color="#AAAAAA"
                    />
                  </Pressable>
                )}
              </View>
            </View>

            <Pressable
              style={styles.swapButton}
              onPress={swapLocations}
            >
              <Ionicons
                name="swap-vertical-outline"
                size={22}
                color={COLORS.primary}
              />
            </Pressable>
          </View>
        </View>

        {/* MAP */}
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={INITIAL_REGION}
            mapType="none"
            onPress={(event) =>
              handleMapPress(
                event.nativeEvent.coordinate
              )
            }
          >
            {STADIA_API_KEY ? (
              <UrlTile
                urlTemplate={`https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png?api_key=${STADIA_API_KEY}`}
                maximumZ={20}
                tileSize={256}
                zIndex={-1}
              />
            ) : null}

            <Marker
              coordinate={pickupCoordinate}
              title="Pickup Location"
              description={pickup}
              pinColor={COLORS.green}
            />

            <Marker
              coordinate={destinationCoordinate}
              title="Destination"
              description={destination}
              pinColor={COLORS.primary}
            />

            <Polyline
              coordinates={routeCoordinates}
              strokeColor={COLORS.primary}
              strokeWidth={4}
            />
          </MapView>

          <Pressable
            style={styles.mapControlButton}
            onPress={useCurrentLocation}
          >
            <Ionicons
              name="locate-outline"
              size={21}
              color={COLORS.primary}
            />
          </Pressable>

          <View style={styles.mapCityLabel}>
            <Text style={styles.mapCityText}>
              Kathmandu
            </Text>
          </View>

          <Pressable
            style={styles.mapHint}
            onPress={() =>
              Alert.alert(
                "Change Location",
                `Select ${activeField}, then tap the map.`
              )
            }
          >
            <Ionicons
              name="map-outline"
              size={13}
              color={COLORS.primary}
            />

            <Text style={styles.mapHintText}>
              Tap to change location
            </Text>
          </Pressable>

          {/* MAP ATTRIBUTION */}
          <View style={styles.mapAttribution}>
            <Text style={styles.attributionText}>
              © Stadia Maps © OpenMapTiles © OpenStreetMap
            </Text>
          </View>
        </View>

        {/* TRIP INFORMATION */}
        <View style={styles.tripInfoRow}>
          <View style={styles.tripInfoItem}>
            <Ionicons
              name="navigate"
              size={18}
              color={COLORS.primary}
            />

            <View>
              <Text style={styles.tripInfoValue}>
                5.8 km
              </Text>

              <Text style={styles.tripInfoLabel}>
                Distance
              </Text>
            </View>
          </View>

          <View style={styles.tripDivider} />

          <View style={styles.tripInfoItem}>
            <Ionicons
              name="time-outline"
              size={18}
              color={COLORS.primary}
            />

            <View>
              <Text style={styles.tripInfoValue}>
                18 min
              </Text>

              <Text style={styles.tripInfoLabel}>
                Est. Time
              </Text>
            </View>
          </View>

          <View style={styles.tripDivider} />

          <View style={styles.tripInfoItem}>
            <Ionicons
              name="wallet-outline"
              size={18}
              color={COLORS.primary}
            />

            <View>
              <Text style={styles.tripInfoValue}>
                NPR 100
              </Text>

              <Text style={styles.tripInfoLabel}>
                Estimated Fare
              </Text>
            </View>
          </View>
        </View>

        {/* CREATE RIDE */}
        <Pressable
          style={styles.createRideButton}
          onPress={createRide}
        >
          <Ionicons
            name="car-sport"
            size={20}
            color="#FFFFFF"
          />

          <Text style={styles.createRideText}>
            Create Ride
          </Text>

          <Ionicons
            name="arrow-forward"
            size={19}
            color="#FFFFFF"
          />
        </Pressable>

        {/* DRIVER TOOLS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Your Driver Tools
          </Text>
        </View>

        <View style={styles.toolsRow}>
          <DriverToolCard
            icon="car-sport"
            title="My Rides"
            description="Manage your rides"
            onPress={() => showComingSoon("My Rides")}
          />

          <DriverToolCard
            icon="time-outline"
            title="Ride History"
            description="View past trips"
            tint="green"
            onPress={() => showComingSoon("Ride History")}
          />

          <DriverToolCard
            icon="people"
            title="Manage Bookings"
            description="View passenger requests"
            onPress={() =>
              showComingSoon("Manage Bookings")
            }
          />
        </View>

        <View style={{ height: 12 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNav}>
        {[
          { name: "Home", icon: "home" },
          { name: "My Rides", icon: "car-sport" },
          { name: "History", icon: "time-outline" },
          { name: "Profile", icon: "person-outline" },
        ].map((item) => {
          const selected = activeTab === item.name;

          return (
            <Pressable
              key={item.name}
              style={styles.tabItem}
              onPress={() => handleTabPress(item.name)}
            >
              <Ionicons
                name={
                  item.icon as keyof typeof Ionicons.glyphMap
                }
                size={22}
                color={
                  selected ? COLORS.primary : "#888888"
                }
              />

              <Text
                style={[
                  styles.tabText,
                  selected && styles.activeTabText,
                ]}
              >
                {item.name}
              </Text>

              {selected && (
                <View style={styles.activeTabLine} />
              )}
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

// COMPLETE STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },

  scrollContent: {
    paddingHorizontal: 15,
    paddingBottom: 12,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 9,
    marginBottom: 9,
  },

  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  headerText: {
    flex: 1,
  },

  logoName: {
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.5,
  },

  tagline: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 1,
  },

  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 25,
    backgroundColor: "#F1F5FC",
    alignItems: "center",
    justifyContent: "center",
  },

  notificationDot: {
    position: "absolute",
    top: 7,
    right: 8,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#E53935",
    borderWidth: 1,
    borderColor: COLORS.white,
  },

  // GREETING
  greetingContainer: {
    marginBottom: 12,
  },

  greeting: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.primary,
    letterSpacing: -0.3,
  },

  subtitle: {
    fontSize: 11,
    color: COLORS.secondaryText,
    marginTop: 3,
  },

  // LOCATION
  locationCard: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 4,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 5,
  },

  locationInputs: {
    flexDirection: "row",
    alignItems: "center",
  },

  locationIconColumn: {
    width: 25,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  pickupDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.green,
  },

  dottedLine: {
    height: 22,
    borderLeftWidth: 1,
    borderStyle: "dashed",
    borderColor: "#BBBBBB",
    marginVertical: 3,
  },

  inputColumn: {
    flex: 1,
  },

  inputLabel: {
    fontSize: 10,
    color: "#888888",
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 27,
  },

  locationInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    fontWeight: "500",
    paddingVertical: 2,
    marginLeft: 0,
  },

  inputDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 4,
  },

  swapButton: {
    width: 37,
    height: 37,
    borderRadius: 20,
    backgroundColor: "#F1F5FF",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 7,
  },

  // MAP
  mapContainer: {
    height: 220,
    marginHorizontal: -15,
    borderRadius: 0,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#EAF0E8",
  },

  map: {
    flex: 1,
  },

  mapControlButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
  },

  mapCityLabel: {
    position: "absolute",
    top: 40,
    left: "42%",
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
  },

  mapCityText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "600",
  },

  mapHint: {
    position: "absolute",
    left: 9,
    bottom: 25,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.white,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 12,
    elevation: 2,
  },

  mapHintText: {
    fontSize: 10,
    color: COLORS.text,
  },

  mapAttribution: {
    position: "absolute",
    bottom: 3,
    right: 5,
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 3,
  },

  attributionText: {
    fontSize: 8,
    color: "#333333",
  },

  // TRIP INFORMATION
  tripInfoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingVertical: 11,
    marginTop: 9,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  tripInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  tripInfoValue: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.primary,
  },

  tripInfoLabel: {
    fontSize: 9,
    color: COLORS.secondaryText,
    marginTop: 2,
  },

  tripDivider: {
    width: 1,
    height: 29,
    backgroundColor: COLORS.border,
  },

  // CREATE RIDE
  createRideButton: {
    height: 43,
    backgroundColor: COLORS.green,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    elevation: 3,
  },

  createRideText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "600",
  },

  // DRIVER TOOLS
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 19,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: COLORS.primary,
  },

  toolsRow: {
    flexDirection: "row",
    gap: 10,
  },

  toolCard: {
    flex: 1,
    height: 105,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  blueToolCard: {
    backgroundColor: "#F0F4FF",
  },

  greenToolCard: {
    backgroundColor: COLORS.lightGreen,
  },

  toolIconRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  toolTitle: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.text,
    marginTop: 9,
  },

  toolDescription: {
    fontSize: 10,
    color: COLORS.secondaryText,
    lineHeight: 13,
    marginTop: 4,
  },

  // BOTTOM NAVIGATION
  bottomNav: {
    height: 62,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 10,
  },

  tabItem: {
    flex: 1,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },

  tabText: {
    fontSize: 10,
    color: "#888888",
    fontWeight: "400",
  },

  activeTabText: {
    color: COLORS.primary,
    fontWeight: "600",
  },

  activeTabLine: {
    position: "absolute",
    bottom: 0,
    width: 35,
    height: 2,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
});
