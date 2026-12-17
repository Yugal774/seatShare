import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from "react-native";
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
  orange: "#D97706",
  red: "#DC4444",
};

const statistics = [
  {
    title: "Total Users",
    value: "1,250",
    icon: "people-outline",
    color: COLORS.primary,
  },
  {
    title: "Total Drivers",
    value: "86",
    icon: "car-outline",
    color: COLORS.green,
  },
  {
    title: "Pending Applications",
    value: "12",
    icon: "time-outline",
    color: COLORS.orange,
  },
  {
    title: "Total Rides",
    value: "34",
    icon: "map-outline",
    color: COLORS.primary,
  },
];

const managementItems = [
  {
    title: "Driver Applications",
    description: "Review and approve driver registrations",
    icon: "person-add-outline",
    color: COLORS.orange,
    notification: "12 pending",
    route: "applications",
  },
  {
    title: "Manage Users",
    description: "View and manage registered accounts",
    icon: "people-outline",
    color: COLORS.primary,
    route: "users",
  },
  {
    title: "Manage Rides",
    description: "Monitor all published rides",
    icon: "car-outline",
    color: COLORS.green,
    route: "rides",
  },
  {
    title: "Manage Bookings",
    description: "Monitor passenger booking requests",
    icon: "clipboard-outline",
    color: COLORS.primary,
    route: "bookings",
  },
  {
    title: "Reports & Complaints",
    description: "Review reported users and issues",
    icon: "alert-circle-outline",
    color: COLORS.red,
    route: "reports",
  },
];

export default function AdminScreen() {
  const router = useRouter();

  const handleNavigation = (route: string) => {
    // Connect these routes to their respective pages later.
    Alert.alert("Coming Soon", `${route} page will be connected soon.`);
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
            <Text style={styles.tagline}>Admin Panel</Text>
          </View>

          <Pressable
            style={styles.notificationButton}
            onPress={() =>
              Alert.alert("Notifications", "No new notifications.")
            }
          >
            <Ionicons
              name="notifications-outline"
              size={23}
              color={COLORS.primary}
            />
            <View style={styles.notificationDot} />
          </Pressable>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Welcome, Admin 👋</Text>
          <Text style={styles.welcomeSubtitle}>
            Manage your SeatShare platform.
          </Text>
        </View>

        {/* DASHBOARD OVERVIEW */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Dashboard Overview</Text>
        </View>

        <View style={styles.statisticsContainer}>
          {statistics.map((item, index) => (
            <View style={styles.statCard} key={index}>
              <View style={styles.statTop}>
                <Ionicons
                  name={item.icon as any}
                  size={23}
                  color={item.color}
                />
              </View>

              <Text style={[styles.statValue, { color: item.color }]}>
                {item.value}
              </Text>

              <Text style={styles.statTitle}>{item.title}</Text>
            </View>
          ))}
        </View>

        {/* ADMIN MANAGEMENT */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Admin Management</Text>
          <Text style={styles.sectionSubtitle}>Main features</Text>
        </View>

        <View style={styles.managementContainer}>
          {managementItems.map((item, index) => (
            <Pressable
              key={index}
              style={styles.managementCard}
              onPress={() => handleNavigation(item.route)}
            >
              <View
                style={[styles.managementIcon, { backgroundColor: "#F1F4F9" }]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={23}
                  color={item.color}
                />
              </View>

              <View style={styles.managementText}>
                <Text style={styles.managementTitle}>{item.title}</Text>

                <Text style={styles.managementDescription}>
                  {item.description}
                </Text>
              </View>

              {item.notification ? (
                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingText}>{item.notification}</Text>
                </View>
              ) : (
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={COLORS.gray}
                />
              )}
            </Pressable>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNavigation}>
        <Pressable
          style={styles.navItem}
          onPress={() => router.replace("/(tabs)/admin" as any)}
        >
          <Ionicons name="grid" size={23} color={COLORS.primary} />
          <Text style={[styles.navText, styles.activeNavText]}>Dashboard</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("users")}
        >
          <Ionicons name="people-outline" size={23} color={COLORS.gray} />
          <Text style={styles.navText}>Users</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => handleNavigation("rides")}
        >
          <Ionicons name="car-outline" size={23} color={COLORS.gray} />
          <Text style={styles.navText}>Rides</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push("/(admin)/profile")}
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
    paddingBottom: 18,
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
    backgroundColor: COLORS.red,
  },

  welcomeSection: {
    marginBottom: 22,
  },

  welcomeTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
  },

  welcomeSubtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    marginTop: 3,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.gray,
  },

  statisticsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 23,
  },

  statCard: {
    width: "48.5%",
    backgroundColor: COLORS.white,
    padding: 14,
    borderRadius: 13,
    marginBottom: 11,
    elevation: 1,
  },

  statTop: {
    marginBottom: 8,
  },

  statValue: {
    fontSize: 23,
    fontWeight: "800",
  },

  statTitle: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: 4,
  },

  managementContainer: {
    gap: 10,
  },

  managementCard: {
    backgroundColor: COLORS.white,
    borderRadius: 13,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    elevation: 1,
  },

  managementIcon: {
    width: 43,
    height: 43,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  managementText: {
    flex: 1,
  },

  managementTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  managementDescription: {
    fontSize: 10,
    color: COLORS.gray,
    marginTop: 4,
  },

  pendingBadge: {
    backgroundColor: "#FFF4E5",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 7,
  },

  pendingText: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: "700",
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
