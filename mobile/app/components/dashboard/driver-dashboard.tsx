import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Keyboard,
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
import MapView, { Marker, UrlTile } from "react-native-maps";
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

// STADIA API KEY
const STADIA_API_KEY = process.env.EXPO_PUBLIC_STADIA_API_KEY;

// COORDINATE TYPE
type Coordinate = {
  latitude: number;
  longitude: number;
};

// AUTOCOMPLETE RESULT TYPE
type PlaceSuggestion = {
  id: string;
  name: string;
  description: string;
  coordinate: Coordinate;
};

// INITIAL MAP REGION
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
        tint === "green" ? styles.greenToolCard : styles.blueToolCard,
      ]}
      onPress={onPress}
    >
      <View style={styles.toolIconRow}>
        <Ionicons
          name={icon}
          size={25}
          color={tint === "green" ? COLORS.secondaryGreen : COLORS.primary}
        />

        <Ionicons name="chevron-forward" size={15} color={COLORS.primary} />
      </View>

      <Text style={styles.toolTitle}>{title}</Text>
      <Text style={styles.toolDescription}>{description}</Text>
    </Pressable>
  );
}

// DRIVER HOME SCREEN
export default function DriverHomeScreen() {
  const router = useRouter();

  const mapRef = useRef<MapView | null>(null);
  const searchRequestId = useRef(0);

  // LOCATION STATES
  const [startingLocation, setStartingLocation] = useState(
    "Getting current location...",
  );

  const [destination, setDestination] = useState("");

  const [startingCoordinate, setStartingCoordinate] =
    useState<Coordinate | null>(null);

  const [destinationCoordinate, setDestinationCoordinate] =
    useState<Coordinate | null>(null);

  const [activeField, setActiveField] = useState<
    "startingLocation" | "destination"
  >("startingLocation");

  const [activeTab, setActiveTab] = useState("Home");

  // KEYBOARD STATE
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // AUTOCOMPLETE STATES
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  // HIDE BOTTOM NAVIGATION WHEN KEYBOARD OPENS
  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true),
    );

    const hideSubscription = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // PLACEHOLDER NAVIGATION
  const showComingSoon = (screen: string) => {
    Alert.alert(screen, `${screen} screen will be connected soon.`);
  };

  // REVERSE GEOCODING
  const reverseGeocode = async (coordinate: Coordinate) => {
    try {
      const results = await Location.reverseGeocodeAsync(coordinate);
      const place = results[0];

      if (!place) return "Selected Location";

      return (
        [place.name, place.street, place.subregion, place.city]
          .filter(Boolean)
          .filter((value, index, array) => array.indexOf(value) === index)
          .join(", ") || "Selected Location"
      );
    } catch (error) {
      console.log("Reverse geocoding error:", error);
      return "Selected Location";
    }
  };

  // STADIA LOCATION SEARCH
  useEffect(() => {
    const requestId = ++searchRequestId.current;

    setIsSearching(false);
    setSearchError("");

    if (searchQuery.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    if (!STADIA_API_KEY) {
      setSuggestions([]);
      setSearchError("Stadia API key is missing. Check your .env file.");
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setIsSearching(true);
        setSuggestions([]);

        const focus = startingCoordinate || {
          latitude: 27.7172,
          longitude: 85.324,
        };

        // Use v1 because it returns geometry.coordinates.
        const params =
          `?text=${encodeURIComponent(searchQuery.trim())}` +
          "&lang=en" +
          "&boundary.country=NP" +
          `&focus.point.lat=${focus.latitude}` +
          `&focus.point.lon=${focus.longitude}` +
          "&size=7" +
          `&api_key=${encodeURIComponent(STADIA_API_KEY)}`;

        // FIRST: AUTOCOMPLETE SEARCH
        let response = await fetch(
          `https://api.stadiamaps.com/geocoding/v1/autocomplete${params}`,
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Search error ${response.status}: ${errorText}`);
        }

        let data = await response.json();

        // SECOND: NORMAL SEARCH IF AUTOCOMPLETE RETURNS NO RESULTS
        if (!data.features || data.features.length === 0) {
          response = await fetch(
            `https://api.stadiamaps.com/geocoding/v1/search${params}`,
          );

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
              `Location search error ${response.status}: ${errorText}`,
            );
          }

          data = await response.json();
        }

        // IGNORE OLD REQUESTS
        if (requestId !== searchRequestId.current) return;

        // CONVERT API RESULTS
        const results: PlaceSuggestion[] = (data.features || [])
          .filter((feature: any) => {
            const coordinates = feature.geometry?.coordinates;

            return (
              Array.isArray(coordinates) &&
              coordinates.length >= 2 &&
              Number.isFinite(Number(coordinates[0])) &&
              Number.isFinite(Number(coordinates[1]))
            );
          })
          .map((feature: any, index: number) => {
            const [longitude, latitude] = feature.geometry.coordinates;
            const properties = feature.properties || {};

            return {
              id: properties.gid || `${index}-${latitude}-${longitude}`,

              name:
                properties.name ||
                properties.label ||
                properties.locality ||
                "Selected Location",

              description:
                properties.coarse_location ||
                properties.locality ||
                properties.region ||
                properties.label ||
                "Nepal",

              coordinate: {
                latitude: Number(latitude),
                longitude: Number(longitude),
              },
            };
          });

        console.log("Location search results:", results.length);

        setSuggestions(results);

        if (results.length === 0) {
          console.log("Stadia response:", JSON.stringify(data, null, 2));
        }
      } catch (error) {
        console.log("Location search error:", error);

        if (requestId === searchRequestId.current) {
          setSuggestions([]);

          setSearchError(
            error instanceof Error
              ? error.message
              : "Unable to search locations.",
          );
        }
      } finally {
        if (requestId === searchRequestId.current) {
          setIsSearching(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timeout);
    };
  }, [searchQuery, startingCoordinate]);

  // SELECT A SUGGESTED LOCATION
  const selectSuggestion = (
    suggestion: PlaceSuggestion,
    field: "startingLocation" | "destination",
  ) => {
    const coordinate = suggestion.coordinate;

    if (field === "startingLocation") {
      setStartingLocation(suggestion.name);
      setStartingCoordinate(coordinate);
    } else {
      setDestination(suggestion.name);
      setDestinationCoordinate(coordinate);
    }

    setSuggestions([]);
    setSearchQuery("");
    setSearchError("");
    setIsSearching(false);

    Keyboard.dismiss();

    mapRef.current?.animateToRegion(
      {
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      800,
    );
  };

  // RENDER SEARCH SUGGESTIONS
  const renderSuggestions = (field: "startingLocation" | "destination") => {
    if (activeField !== field) return null;
    if (searchQuery.trim().length < 3) return null;

    if (isSearching) {
      return (
        <View style={styles.searchMessage}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.searchMessageText}>Searching locations...</Text>
        </View>
      );
    }

    if (searchError) {
      return (
        <View style={styles.searchMessage}>
          <Ionicons name="alert-circle-outline" size={17} color="#D32F2F" />

          <Text
            style={[styles.searchMessageText, { color: "#D32F2F", flex: 1 }]}
          >
            {searchError}
          </Text>
        </View>
      );
    }

    if (suggestions.length === 0) {
      return (
        <View style={styles.searchMessage}>
          <Text style={styles.searchMessageText}>
            No matching locations found.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.suggestionsContainer}>
        {suggestions.map((item) => (
          <Pressable
            key={item.id}
            style={styles.suggestionItem}
            onPress={() => selectSuggestion(item, field)}
          >
            <View style={styles.suggestionIcon}>
              <Ionicons
                name="location-outline"
                size={18}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.suggestionTextContainer}>
              <Text style={styles.suggestionName} numberOfLines={1}>
                {item.name}
              </Text>

              <Text style={styles.suggestionDescription} numberOfLines={1}>
                {item.description}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    );
  };

  // GET CURRENT LOCATION
  const useCurrentLocation = async () => {
    try {
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Please allow SeatShare to access your location.",
        );
        return;
      }

      const current = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coordinate: Coordinate = {
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      };

      const placeName = await reverseGeocode(coordinate);

      setStartingCoordinate(coordinate);

      setStartingLocation(
        placeName === "Selected Location" ? "Current Location" : placeName,
      );

      setActiveField("startingLocation");
      setSuggestions([]);
      setSearchQuery("");
      setSearchError("");

      mapRef.current?.animateToRegion(
        {
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        1000,
      );
    } catch (error) {
      console.log("Current location error:", error);

      Alert.alert(
        "Location Error",
        "Unable to get your current location. Please check your GPS.",
      );
    }
  };

  // GET LOCATION WHEN DASHBOARD OPENS
  useEffect(() => {
    useCurrentLocation();
  }, []);

  // SELECT LOCATION FROM MAP
  const handleMapPress = async (coordinate: Coordinate) => {
    const placeName = await reverseGeocode(coordinate);

    if (activeField === "startingLocation") {
      setStartingCoordinate(coordinate);
      setStartingLocation(placeName);
    } else {
      setDestinationCoordinate(coordinate);
      setDestination(placeName);
    }

    setSuggestions([]);
    setSearchQuery("");
    setSearchError("");
  };

  // SWAP LOCATIONS
  const swapLocations = () => {
    const oldLocation = startingLocation;
    const oldCoordinate = startingCoordinate;

    setStartingLocation(destination);
    setDestination(oldLocation);

    setStartingCoordinate(destinationCoordinate);
    setDestinationCoordinate(oldCoordinate);

    setSuggestions([]);
    setSearchQuery("");
    setSearchError("");
    setActiveField("startingLocation");
  };

  // CREATE RIDE
  const createRide = () => {
    if (
      !startingLocation.trim() ||
      startingLocation === "Getting current location..." ||
      !destination.trim()
    ) {
      Alert.alert(
        "Missing Locations",
        "Please enter both Starting Location and Destination before continuing.",
      );
      return;
    }

    if (!startingCoordinate || !destinationCoordinate) {
      Alert.alert(
        "Select Locations",
        "Please select both locations from the suggestions or tap their positions on the map.",
      );
      return;
    }

    router.push({
      pathname: "/(tabs)/(driver)/create-ride",
      params: {
        startingLocation,
        destination,
        startingLatitude: String(startingCoordinate.latitude),
        startingLongitude: String(startingCoordinate.longitude),
        destinationLatitude: String(destinationCoordinate.latitude),
        destinationLongitude: String(destinationCoordinate.longitude),
      },
    });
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="car-sport" size={39} color={COLORS.primary} />

            <View style={styles.headerText}>
              <Text style={styles.logoName}>
                <Text style={{ color: "#0C4296" }}>Seat</Text>
                <Text style={{ color: "#24A66A" }}>Share</Text>
              </Text>

              <Text style={styles.tagline}>Ride Together, Go Further</Text>
            </View>
          </View>

          <Pressable
            style={styles.notificationButton}
            onPress={() => showComingSoon("Notifications")}
          >
            <Ionicons name="notifications" size={23} color={COLORS.primary} />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        {/* GREETING */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>Hello, Driver!</Text>
          <Text style={styles.subtitle}>
            Plan your rides and manage your journey
          </Text>
        </View>

        {/* LOCATIONS */}
        <View style={styles.locationCard}>
          <View style={styles.locationInputs}>
            <View style={styles.locationIconColumn}>
              <View style={styles.pickupDot} />
              <View style={styles.dottedLine} />
              <Ionicons name="location" size={23} color={COLORS.primary} />
            </View>

            <View style={styles.inputColumn}>
              {/* STARTING LOCATION */}
              <Text style={styles.inputLabel}>Starting Location</Text>

              <View style={styles.inputRow}>
                <TextInput
                  style={styles.locationInput}
                  value={startingLocation}
                  onChangeText={(value) => {
                    setStartingLocation(value);
                    setStartingCoordinate(null);
                    setActiveField("startingLocation");
                    setSearchQuery(value);
                    setSearchError("");
                  }}
                  onFocus={() => {
                    setActiveField("startingLocation");
                    setSearchQuery(startingLocation);
                  }}
                  placeholder="Enter starting location"
                  placeholderTextColor="#888888"
                  returnKeyType="next"
                />

                {startingLocation.length > 0 && (
                  <Pressable
                    onPress={() => {
                      setStartingLocation("");
                      setStartingCoordinate(null);
                      setSearchQuery("");
                      setSuggestions([]);
                      setSearchError("");
                    }}
                  >
                    <Ionicons name="close-circle" size={17} color="#AAAAAA" />
                  </Pressable>
                )}
              </View>

              {renderSuggestions("startingLocation")}

              <View style={styles.inputDivider} />

              {/* DESTINATION */}
              <Text style={styles.inputLabel}>Destination</Text>

              <View style={styles.inputRow}>
                <TextInput
                  style={styles.locationInput}
                  value={destination}
                  onChangeText={(value) => {
                    setDestination(value);
                    setDestinationCoordinate(null);
                    setActiveField("destination");
                    setSearchQuery(value);
                    setSearchError("");
                  }}
                  onFocus={() => {
                    setActiveField("destination");
                    setSearchQuery(destination);
                  }}
                  placeholder="Enter destination"
                  placeholderTextColor="#888888"
                  returnKeyType="done"
                />

                {destination.length > 0 && (
                  <Pressable
                    onPress={() => {
                      setDestination("");
                      setDestinationCoordinate(null);
                      setSearchQuery("");
                      setSuggestions([]);
                      setSearchError("");
                    }}
                  >
                    <Ionicons name="close-circle" size={17} color="#AAAAAA" />
                  </Pressable>
                )}
              </View>

              {renderSuggestions("destination")}
            </View>

            {/* SWAP LOCATIONS */}
            <Pressable style={styles.swapButton} onPress={swapLocations}>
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
            ref={mapRef}
            style={styles.map}
            initialRegion={INITIAL_REGION}
            mapType="none"
            zoomEnabled
            scrollEnabled
            pitchEnabled
            rotateEnabled
            onPress={(event) => handleMapPress(event.nativeEvent.coordinate)}
          >
            {STADIA_API_KEY ? (
              <UrlTile
                urlTemplate={`https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}.png?api_key=${STADIA_API_KEY}`}
                maximumZ={20}
                tileSize={256}
                zIndex={1}
              />
            ) : null}

            {startingCoordinate && (
              <Marker
                coordinate={startingCoordinate}
                title="Starting Location"
                description={startingLocation}
                pinColor={COLORS.green}
              />
            )}

            {destinationCoordinate && (
              <Marker
                coordinate={destinationCoordinate}
                title="Destination"
                description={destination}
                pinColor={COLORS.primary}
              />
            )}
          </MapView>

          <Pressable
            style={styles.mapControlButton}
            onPress={useCurrentLocation}
          >
            <Ionicons name="locate-outline" size={21} color={COLORS.primary} />
          </Pressable>

          <View style={styles.mapCityLabel}>
            <Text style={styles.mapCityText}>SeatShare Map</Text>
          </View>

          <Pressable
            style={styles.mapHint}
            onPress={() =>
              Alert.alert(
                "Change Location",
                `Select ${
                  activeField === "startingLocation"
                    ? "Starting Location"
                    : "Destination"
                }, then tap the map.`,
              )
            }
          >
            <Ionicons name="map-outline" size={13} color={COLORS.primary} />
            <Text style={styles.mapHintText}>Tap to change location</Text>
          </Pressable>

          <View style={styles.mapAttribution}>
            <Text style={styles.attributionText}>
              © Stadia Maps © OpenMapTiles © OpenStreetMap
            </Text>
          </View>
        </View>

        {/* CREATE RIDE */}
        <Pressable style={styles.createRideButton} onPress={createRide}>
          <Ionicons name="car-sport" size={20} color="#FFFFFF" />
          <Text style={styles.createRideText}>Create Ride</Text>
          <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
        </Pressable>

        {/* DRIVER TOOLS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Driver Tools</Text>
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
            onPress={() => showComingSoon("Manage Bookings")}
          />
        </View>

        <View style={{ height: 12 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION - HIDDEN WHILE KEYBOARD IS OPEN */}
      {!keyboardVisible && (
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
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={22}
                  color={selected ? COLORS.primary : "#888888"}
                />

                <Text
                  style={[styles.tabText, selected && styles.activeTabText]}
                >
                  {item.name}
                </Text>

                {selected && <View style={styles.activeTabLine} />}
              </Pressable>
            );
          })}
        </View>
      )}
    </SafeAreaView>
  );
}

// STYLES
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
    zIndex: 5,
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

  // AUTOCOMPLETE
  suggestionsContainer: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    marginTop: 5,
    marginBottom: 8,
    overflow: "hidden",
    elevation: 3,
  },

  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F1F1",
  },

  suggestionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.lightBlue,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },

  suggestionTextContainer: {
    flex: 1,
  },

  suggestionName: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.text,
  },

  suggestionDescription: {
    fontSize: 10,
    color: COLORS.secondaryText,
    marginTop: 3,
  },

  searchMessage: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 5,
  },

  searchMessageText: {
    fontSize: 11,
    color: COLORS.secondaryText,
  },

  // MAP
  mapContainer: {
    height: 320,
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

  // CREATE RIDE
  createRideButton: {
    height: 45,
    backgroundColor: COLORS.green,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 12,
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