
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DriverHome() {
  const [isAvailable, setIsAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState("Home");

  const handleShortcut = (name: string) => {
    Alert.alert(name, `${name} screen will be connected soon.`);
  };

  const handleRequest = (action: string) => {
    Alert.alert(
      action,
      `Passenger request ${action.toLowerCase()}ed successfully.`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 15 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.headerText}>
            <Text style={styles.logoName}>
              <Text style={{ color: "#003585" }}>Seat</Text>
              <Text style={{ color: "#17A528" }}>Share</Text>
            </Text>
            <Text style={styles.tagline}>
              Ride Together, Go Further
            </Text>
          </View>

          <Pressable
            onPress={() => handleShortcut("Notifications")}
          >
            <Ionicons
              name="notifications-outline"
              size={25}
              color="#555555"
            />
          </Pressable>
        </View>

        {/* Welcome */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Hello, Driver! 👋</Text>
          <Text style={styles.welcomeSubtitle}>
            Ready to share your journey today?
          </Text>
        </View>

        {/* Driver Availability */}
        <View style={styles.availabilityCard}>
          <View style={styles.availabilityInfo}>
            <Ionicons
              name="checkmark-circle"
              size={28}
              color={isAvailable ? "#20A66D" : "#888888"}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.availabilityTitle}>
                Driver Availability
              </Text>
              <Text style={styles.availabilitySubtitle}>
                {isAvailable
                  ? "You can accept new ride requests."
                  : "You are currently unavailable."}
              </Text>
            </View>
          </View>

          <Pressable
            style={[
              styles.availabilityButton,
              !isAvailable && styles.unavailableButton,
            ]}
            onPress={() => setIsAvailable(!isAvailable)}
          >
            <Text style={styles.availabilityButtonText}>
              {isAvailable ? "Available" : "Offline"}
            </Text>
            <Ionicons
              name={isAvailable ? "toggle" : "toggle-outline"}
              size={28}
              color="#FFFFFF"
            />
          </Pressable>
        </View>

        {/* Offer a Ride */}
        <Pressable
          style={styles.offerCard}
          onPress={() => handleShortcut("Create New Ride")}
        >
          <View style={styles.offerContent}>
            <Text style={styles.offerTitle}>Offer a Ride</Text>
            <Text style={styles.offerSubtitle}>
              Share your journey with passengers.
            </Text>

            <View style={styles.createButton}>
              <Ionicons name="add" size={23} color="#20A66D" />
              <Text style={styles.createButtonText}>
                Create New Ride
              </Text>
            </View>
          </View>

          <Ionicons
            name="car-sport"
            size={75}
            color="#FFFFFF"
          />
        </Pressable>

        {/* Overview */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Overview</Text>
            <Pressable onPress={() => handleShortcut("Statistics")}>
              <Text style={styles.seeAll}>See Details →</Text>
            </Pressable>
          </View>

          <View style={styles.statsContainer}>
            <StatCard
              icon="car"
              value="02"
              label="Active Rides"
              color="#20A66D"
              background="#E6F6EE"
            />
            <StatCard
              icon="people"
              value="05"
              label="Available Seats"
              color="#F28B30"
              background="#FFF0E2"
            />
            <StatCard
              icon="calendar-check"
              value="12"
              label="Completed Rides"
              color="#20A66D"
              background="#E6F6EE"
            />
            <StatCard
              icon="wallet"
              value="Rs. 8,500"
              label="Total Earnings"
              color="#F28B30"
              background="#FFF0E2"
            />
          </View>
        </View>

        {/* Upcoming Ride */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Your Upcoming Ride
            </Text>
          </View>

          <View style={styles.rideCard}>
            <View style={styles.routeHeader}>
              <Text style={styles.rideRoute}>
                Kathmandu → Pokhara
              </Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Upcoming</Text>
              </View>
            </View>

            <View style={styles.rideInfo}>
              <Ionicons
                name="calendar-outline"
                size={16}
                color="#003585"
              />
              <Text style={styles.rideSmallText}>
                Today · 10:00 AM
              </Text>
            </View>

            <View style={styles.rideInfo}>
              <Ionicons
                name="people-outline"
                size={16}
                color="#20A66D"
              />
              <Text style={styles.rideSmallText}>
                2 of 4 seats booked
              </Text>
            </View>

            <View style={styles.fareRow}>
              <Text style={styles.rideSmallText}>
                Fare per seat
              </Text>
              <Text style={styles.fareText}>Rs. 800</Text>
            </View>

            <View style={styles.rideActions}>
              <Pressable
                style={styles.manageButton}
                onPress={() => handleShortcut("Manage Ride")}
              >
                <Ionicons name="settings-outline" size={17} color="#20A66D" />
                <Text style={styles.manageText}>Manage Ride</Text>
              </Pressable>

              <Pressable
                style={styles.detailsButton}
                onPress={() => handleShortcut("Ride Details")}
              >
                <Ionicons name="eye-outline" size={17} color="#555555" />
                <Text style={styles.detailsText}>View Details</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Passenger Requests */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              New Ride Requests
            </Text>
            <Pressable onPress={() => handleShortcut("All Requests")}>
              <Text style={styles.seeAll}>See All →</Text>
            </Pressable>
          </View>

          <View style={styles.requestCard}>
            <View style={styles.requestHeader}>
              <View style={styles.passengerIcon}>
                <Ionicons
                  name="person"
                  size={28}
                  color="#888888"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.passengerName}>
                  Passenger Request
                </Text>
                <Text style={styles.requestRoute}>
                  Kathmandu → Pokhara
                </Text>
                <Text style={styles.requestSeats}>
                  1 seat requested
                </Text>
              </View>

              <View style={styles.requestFare}>
                <Text style={styles.pendingText}>Pending</Text>
                <Text style={styles.fareText}>Rs. 800</Text>
              </View>
            </View>

            <View style={styles.requestActions}>
              <Pressable
                style={styles.acceptButton}
                onPress={() => handleRequest("Accept")}
              >
                <Ionicons
                  name="checkmark"
                  size={18}
                  color="#FFFFFF"
                />
                <Text style={styles.acceptText}>Accept</Text>
              </Pressable>

              <Pressable
                style={styles.declineButton}
                onPress={() => handleRequest("Decline")}
              >
                <Ionicons
                  name="close"
                  size={18}
                  color="#E74C3C"
                />
                <Text style={styles.declineText}>Decline</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TabItem
          icon="home"
          label="Home"
          active={activeTab === "Home"}
          onPress={() => setActiveTab("Home")}
        />

        <TabItem
          icon="car-outline"
          label="My Rides"
          active={activeTab === "My Rides"}
          onPress={() => {
            setActiveTab("My Rides");
            handleShortcut("My Rides");
          }}
        />

        <TabItem
          icon="notifications-outline"
          label="Notifications"
          active={activeTab === "Notifications"}
          onPress={() => {
            setActiveTab("Notifications");
            handleShortcut("Notifications");
          }}
        />

        <TabItem
          icon="person-outline"
          label="Profile"
          active={activeTab === "Profile"}
          onPress={() => {
            setActiveTab("Profile");
            handleShortcut("Profile");
          }}
        />
      </View>
    </SafeAreaView>
  );
}

// Statistics Card
function StatCard({ icon, value, label, color, background }: any) {
  return (
    <View style={[styles.statCard, { backgroundColor: background }]}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// Bottom Navigation Item
function TabItem({ icon, label, active, onPress }: any) {
  return (
    <Pressable style={styles.tabItem} onPress={onPress}>
      <Ionicons
        name={icon}
        size={23}
        color={active ? "#453BDF" : "#888888"}
      />
      <Text
        style={[
          styles.tabText,
          active && styles.activeTabText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 10,
    gap: 9,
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

  welcomeSection: {
    paddingHorizontal: 15,
    marginTop: 12,
    marginBottom: 15,
  },

  welcomeTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#222222",
  },

  welcomeSubtitle: {
    fontSize: 13,
    color: "#777777",
    marginTop: 5,
  },

  availabilityCard: {
    marginHorizontal: 15,
    padding: 13,
    backgroundColor: "#E6F6EE",
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  availabilityInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  availabilityTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#222222",
  },

  availabilitySubtitle: {
    fontSize: 10,
    color: "#555555",
    marginTop: 3,
  },

  availabilityButton: {
    backgroundColor: "#20A66D",
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  unavailableButton: {
    backgroundColor: "#888888",
  },

  availabilityButtonText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  offerCard: {
    marginHorizontal: 15,
    marginTop: 15,
    padding: 17,
    backgroundColor: "#20A66D",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  offerContent: {
    flex: 1,
  },

  offerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  offerSubtitle: {
    fontSize: 11,
    color: "#FFFFFF",
    marginTop: 5,
    marginBottom: 13,
  },

  createButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
  },

  createButtonText: {
    color: "#20A66D",
    fontSize: 12,
    fontWeight: "700",
  },

  section: {
    marginHorizontal: 15,
    marginTop: 21,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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

  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },

  statCard: {
    width: "48%",
    flexGrow: 1,
    minHeight: 105,
    borderRadius: 13,
    padding: 11,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222222",
  },

  statLabel: {
    fontSize: 10,
    color: "#555555",
    textAlign: "center",
  },

  rideCard: {
    borderWidth: 1,
    borderColor: "#EEEEEE",
    borderRadius: 13,
    padding: 13,
    backgroundColor: "#FFFFFF",
  },

  routeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  rideRoute: {
    fontSize: 14,
    fontWeight: "700",
    color: "#222222",
  },

  statusBadge: {
    backgroundColor: "#E6F6EE",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 15,
  },

  statusText: {
    color: "#20A66D",
    fontSize: 10,
    fontWeight: "600",
  },

  rideInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 8,
  },

  rideSmallText: {
    fontSize: 12,
    color: "#777777",
  },

  fareRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
    paddingTop: 10,
    marginTop: 3,
  },

  fareText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#222222",
  },

  rideActions: {
    flexDirection: "row",
    gap: 9,
    marginTop: 12,
  },

  manageButton: {
    flex: 1,
    backgroundColor: "#E6F6EE",
    borderRadius: 8,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  manageText: {
    fontSize: 11,
    color: "#20A66D",
    fontWeight: "600",
  },

  detailsButton: {
    flex: 1,
    backgroundColor: "#F1F1F1",
    borderRadius: 8,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  detailsText: {
    fontSize: 11,
    color: "#555555",
    fontWeight: "600",
  },

  requestCard: {
    borderWidth: 1,
    borderColor: "#EEEEEE",
    borderRadius: 13,
    padding: 12,
    backgroundColor: "#FFFFFF",
  },

  requestHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  passengerIcon: {
    width: 48,
    height: 48,
    borderRadius: 25,
    backgroundColor: "#EEEEEE",
    alignItems: "center",
    justifyContent: "center",
  },

  passengerName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#222222",
  },

  requestRoute: {
    fontSize: 11,
    color: "#555555",
    marginTop: 4,
  },

  requestSeats: {
    fontSize: 10,
    color: "#20A66D",
    marginTop: 4,
  },

  requestFare: {
    alignItems: "center",
    gap: 7,
  },

  pendingText: {
    fontSize: 10,
    color: "#D88A24",
    backgroundColor: "#FFF0D8",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },

  requestActions: {
    flexDirection: "row",
    gap: 9,
    marginTop: 15,
  },

  acceptButton: {
    flex: 1,
    backgroundColor: "#20A66D",
    padding: 10,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },

  acceptText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },

  declineButton: {
    flex: 1,
    backgroundColor: "#FDECEC",
    padding: 10,
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },

  declineText: {
    color: "#E74C3C",
    fontSize: 12,
    fontWeight: "600",
  },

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
