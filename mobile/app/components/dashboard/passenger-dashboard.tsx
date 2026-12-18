import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  StatusBar,
  Alert,
} from "react-native";
import MapView, { Marker, UrlTile, PROVIDER_DEFAULT } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const COLORS = {
  primary: "#003585",
  green: "#17A528",
  white: "#FFFFFF",
  background: "#F5F7FA",
  text: "#172B4D",
  gray: "#667085",
  border: "#E5E7EB",
  orange: "#F59E0B",
};

const STADIA_API_KEY = process.env.EXPO_PUBLIC_STADIA_API_KEY;

const initialRegion = {
  latitude: 27.7172,
  longitude: 85.324,
  latitudeDelta: 0.045,
  longitudeDelta: 0.045,
};

const availableRides = [
  {
    id: "1",
    driver: "Rahul Sharma",
    pickup: "Koteshwor",
    destination: "Thamel",
    time: "8:30 AM",
    price: "Rs. 120",
    seats: 2,
    latitude: 27.6785,
    longitude: 85.347,
  },
  {
    id: "2",
    driver: "Suman Thapa",
    pickup: "Baneshwor",
    destination: "Lazimpat",
    time: "9:00 AM",
    price: "Rs. 100",
    seats: 3,
    latitude: 27.6915,
    longitude: 85.342,
  },
];

export default function PassengerHomeScreen() {
  const router = useRouter();

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");

  const handleSearch = () => {
    if (!pickup.trim() || !destination.trim()) {
      Alert.alert(
        "Missing locations",
        "Please enter your pickup and destination.",
      );
      return;
    }

    Alert.alert(
      "Search Rides",
      `Pickup: ${pickup}\nDestination: ${destination}\nDate: ${travelDate || "Not selected"}`,
    );

    // Later connect this button to your ride search results page.
  };

  const handleRidePress = (rideId: string) => {
    // Later navigate to the selected ride details page.
    Alert.alert("Ride Selected", `Selected ride ID: ${rideId}`);
  };

  const handleNavigation = (page: string) => {
    if (page === "Home") return;

    if (page === "Profile") {
      router.push("/(tabs)/profile");
      return;
    }

    Alert.alert(page, `${page} page will be connected next.`);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar backgroundColor={COLORS.white} barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Seat<Text style={styles.logoGreen}>Share</Text>
            </Text>
            <Text style={styles.tagline}>Let's Ride Together.</Text>
          </View>

          <Pressable
            style={styles.notificationButton}
            onPress={() => handleNavigation("Notifications")}
          >
            <Ionicons
              name="notifications-outline"
              size={24}
              color={COLORS.primary}
            />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        {/* GREETING */}
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>Hello, Passenger 👋</Text>
          <Text style={styles.subtitle}>Find a ride and travel together.</Text>
        </View>

        {/* SEARCH RIDE CARD */}
        <View style={styles.searchCard}>
          <View style={styles.cardHeading}>
            <Ionicons name="search" size={21} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Find Your Ride</Text>
          </View>

          {/* PICKUP */}
          <View style={styles.locationInputContainer}>
            <View style={styles.locationIcon}>
              <Ionicons name="radio-button-on" size={19} color={COLORS.green} />
            </View>

            <TextInput
              style={styles.locationInput}
              placeholder="Enter pickup location"
              placeholderTextColor={COLORS.gray}
              value={pickup}
              onChangeText={setPickup}
            />

            <Pressable
              onPress={() =>
                Alert.alert(
                  "Select Pickup",
                  "Map location selection will be connected here.",
                )
              }
            >
              <Ionicons name="map-outline" size={21} color={COLORS.primary} />
            </Pressable>
          </View>

          <View style={styles.inputDivider} />

          {/* DESTINATION */}
          <View style={styles.locationInputContainer}>
            <View style={styles.locationIcon}>
              <Ionicons name="location" size={20} color={COLORS.orange} />
            </View>

            <TextInput
              style={styles.locationInput}
              placeholder="Enter destination"
              placeholderTextColor={COLORS.gray}
              value={destination}
              onChangeText={setDestination}
            />

            <Pressable
              onPress={() =>
                Alert.alert(
                  "Select Destination",
                  "Map location selection will be connected here.",
                )
              }
            >
              <Ionicons name="map-outline" size={21} color={COLORS.primary} />
            </Pressable>
          </View>

          <View style={styles.inputDivider} />

          {/* DATE */}
          <View style={styles.locationInputContainer}>
            <View style={styles.locationIcon}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color={COLORS.primary}
              />
            </View>

            <TextInput
              style={styles.locationInput}
              placeholder="Travel date (e.g. 15 Dec 2026)"
              placeholderTextColor={COLORS.gray}
              value={travelDate}
              onChangeText={setTravelDate}
            />
          </View>

          {/* SEARCH BUTTON */}
          <Pressable style={styles.searchButton} onPress={handleSearch}>
            <Ionicons name="search" size={19} color={COLORS.white} />
            <Text style={styles.searchButtonText}>Find Available Rides</Text>
          </Pressable>
        </View>

        {/* MAP SECTION */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Available Rides</Text>
            <Text style={styles.sectionSubtitle}>
              Explore rides around Kathmandu
            </Text>
          </View>

          <Pressable onPress={() => handleNavigation("Find Rides")}>
            <Text style={styles.viewAll}>View All</Text>
          </Pressable>
        </View>

        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            mapType="none"
            initialRegion={initialRegion}
            showsCompass
            showsScale
          >
            {STADIA_API_KEY ? (
              <UrlTile
                urlTemplate={`https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png?api_key=${STADIA_API_KEY}`}
                maximumZ={20}
                tileSize={256}
                shouldReplaceMapContent
              />
            ) : null}

            {availableRides.map((ride) => (
              <Marker
                key={ride.id}
                coordinate={{
                  latitude: ride.latitude,
                  longitude: ride.longitude,
                }}
                title={`${ride.pickup} to ${ride.destination}`}
                description={`${ride.time} • ${ride.price}`}
                onPress={() => handleRidePress(ride.id)}
              >
                <View style={styles.markerContainer}>
                  <Ionicons name="car" size={18} color={COLORS.white} />
                </View>
              </Marker>
            ))}
          </MapView>

          <View style={styles.mapLabel}>
            <Ionicons name="map" size={14} color={COLORS.primary} />
            <Text style={styles.mapLabelText}>Kathmandu Valley</Text>
          </View>
        </View>

        <Text style={styles.mapHint}>
          Tap a ride marker to view its details.
        </Text>

        {/* NEARBY RIDES */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Nearby Rides</Text>
            <Text style={styles.sectionSubtitle}>
              Rides recently published by drivers
            </Text>
          </View>

          <Pressable onPress={() => handleNavigation("Find Rides")}>
            <Text style={styles.viewAll}>See All</Text>
          </Pressable>
        </View>

        {availableRides.map((ride) => (
          <Pressable
            key={ride.id}
            style={styles.rideCard}
            onPress={() => handleRidePress(ride.id)}
          >
            <View style={styles.rideTopRow}>
              <View style={styles.driverInfo}>
                <View style={styles.driverAvatar}>
                  <Ionicons name="person" size={21} color={COLORS.primary} />
                </View>

                <View>
                  <Text style={styles.driverName}>{ride.driver}</Text>
                  <Text style={styles.driverLabel}>Driver</Text>
                </View>
              </View>

              <Text style={styles.ridePrice}>{ride.price}</Text>
            </View>

            <View style={styles.routeInfo}>
              <View style={styles.routeIcons}>
                <Ionicons
                  name="radio-button-on"
                  size={15}
                  color={COLORS.green}
                />
                <View style={styles.routeLine} />
                <Ionicons name="location" size={17} color={COLORS.orange} />
              </View>

              <View style={styles.routeLocations}>
                <Text style={styles.routeLocation}>{ride.pickup}</Text>
                <Text style={styles.routeLocation}>{ride.destination}</Text>
              </View>
            </View>

            <View style={styles.rideBottomRow}>
              <View style={styles.rideDetail}>
                <Ionicons name="time-outline" size={16} color={COLORS.gray} />
                <Text style={styles.rideDetailText}>{ride.time}</Text>
              </View>

              <View style={styles.rideDetail}>
                <Ionicons name="people-outline" size={17} color={COLORS.gray} />
                <Text style={styles.rideDetailText}>
                  {ride.seats} seats available
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={20}
                color={COLORS.primary}
              />
            </View>
          </Pressable>
        ))}

        {/* YOUR ACTIVITY */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Activity</Text>
        </View>

        <View style={styles.activityContainer}>
          <Pressable
            style={styles.activityCard}
            onPress={() => handleNavigation("My Bookings")}
          >
            <View style={styles.activityIconBlue}>
              <Ionicons
                name="ticket-outline"
                size={23}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.activityTitle}>My Bookings</Text>
            <Text style={styles.activitySubtitle}>Manage your requests</Text>
          </Pressable>

          <Pressable
            style={styles.activityCard}
            onPress={() => handleNavigation("Ride History")}
          >
            <View style={styles.activityIconGreen}>
              <Ionicons name="time-outline" size={23} color={COLORS.green} />
            </View>

            <Text style={styles.activityTitle}>Ride History</Text>
            <Text style={styles.activitySubtitle}>View previous rides</Text>
          </Pressable>
        </View>

        {/* BECOME DRIVER */}
        <Pressable
          style={styles.driverBanner}
          onPress={() => handleNavigation("Become a Driver")}
        >
          <View style={styles.driverBannerIcon}>
            <Ionicons name="car-sport-outline" size={27} color={COLORS.white} />
          </View>

          <View style={styles.driverBannerText}>
            <Text style={styles.driverBannerTitle}>Want to offer rides?</Text>
            <Text style={styles.driverBannerSubtitle}>
              Apply to become a SeatShare driver.
            </Text>
          </View>

          <Ionicons name="chevron-forward" size={22} color={COLORS.white} />
        </Pressable>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("Home")}
        >
          <Ionicons name="home" size={23} color={COLORS.primary} />
          <Text style={[styles.navText, styles.activeNavText]}>Home</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("Find Rides")}
        >
          <Ionicons name="search-outline" size={23} color={COLORS.gray} />
          <Text style={styles.navText}>Find Rides</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("My Bookings")}
        >
          <Ionicons name="ticket-outline" size={23} color={COLORS.gray} />
          <Text style={styles.navText}>Bookings</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/(tabs)/profile")}
        >
          <Ionicons name="person-outline" size={23} color={COLORS.gray} />
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 15,
  },

  logo: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.primary,
  },

  logoGreen: {
    color: COLORS.green,
  },

  tagline: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: -2,
  },

  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },

  notificationDot: {
    position: "absolute",
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EF4444",
  },

  greetingSection: {
    marginBottom: 16,
  },

  greeting: {
    fontSize: 21,
    fontWeight: "700",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 5,
  },

  searchCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    marginBottom: 22,
  },

  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 14,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },

  locationInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 45,
    gap: 10,
  },

  locationIcon: {
    width: 25,
    alignItems: "center",
  },

  locationInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    paddingVertical: 10,
  },

  inputDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 35,
  },

  searchButton: {
    backgroundColor: COLORS.primary,
    height: 47,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginTop: 16,
  },

  searchButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 4,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 3,
  },

  viewAll: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  mapContainer: {
    height: 210,
    borderRadius: 15,
    overflow: "hidden",
    marginBottom: 7,
    backgroundColor: "#E5EAF0",
  },

  map: {
    width: "100%",
    height: "100%",
  },

  markerContainer: {
    backgroundColor: COLORS.primary,
    width: 34,
    height: 34,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },

  mapLabel: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  mapLabelText: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: "600",
  },

  mapHint: {
    color: COLORS.gray,
    fontSize: 11,
    marginBottom: 20,
  },

  rideCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    elevation: 1,
  },

  rideTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },

  driverInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  driverAvatar: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: "#EAF0FA",
    alignItems: "center",
    justifyContent: "center",
  },

  driverName: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  driverLabel: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: 3,
  },

  ridePrice: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.green,
  },

  routeInfo: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 13,
  },

  routeIcons: {
    alignItems: "center",
    paddingTop: 3,
  },

  routeLine: {
    width: 1,
    height: 24,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#AAB3C0",
  },

  routeLocations: {
    flex: 1,
    justifyContent: "space-between",
    minHeight: 52,
  },

  routeLocation: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.text,
  },

  rideBottomRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  rideDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  rideDetailText: {
    fontSize: 10,
    color: COLORS.gray,
  },

  activityContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 18,
  },

  activityCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 13,
    elevation: 1,
  },

  activityIconBlue: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#EAF0FA",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  activityIconGreen: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: "#E9F7EC",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  activityTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  activitySubtitle: {
    fontSize: 10,
    color: COLORS.gray,
    marginTop: 4,
  },

  driverBanner: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  driverBannerIcon: {
    width: 43,
    height: 43,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  driverBannerText: {
    flex: 1,
  },

  driverBannerTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },

  driverBannerSubtitle: {
    color: "#DCE8FA",
    fontSize: 10,
    marginTop: 4,
  },

  bottomNavigation: {
    height: 65,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: 4,
  },

  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },

  navText: {
    fontSize: 10,
    color: COLORS.gray,
  },

  activeNavText: {
    color: COLORS.primary,
    fontWeight: "700",
  },
});
