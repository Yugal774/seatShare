
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const BLUE = "#003585";
const GREEN = "#17A528";

export default function AboutSeatShare() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={10}
        >
          <Ionicons name="arrow-back" size={22} color="#222222" />
        </Pressable>

        <Text style={styles.headerTitle}>About SeatShare</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Brand Section */}
        <View style={styles.brandSection}>
          <View style={styles.logo}>
            <Ionicons name="car-sport" size={38} color="#FFFFFF" />
          </View>

          <Text style={styles.brandName}>
            Seat<Text style={{ color: GREEN }}>Share</Text>
          </Text>

          <Text style={styles.tagline}>
            Let's Ride Together.
          </Text>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About the App</Text>

          <Text style={styles.description}>
            SeatShare is a carpooling platform designed to
            connect drivers and passengers travelling in the
            same direction.
          </Text>

          <Text style={styles.description}>
            It helps people share available seats, coordinate
            journeys and split travel expenses, making everyday
            travel more convenient and affordable.
          </Text>
        </View>

        {/* Mission Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Mission</Text>

          <View style={styles.missionCard}>
            <View style={styles.missionIcon}>
              <Ionicons
                name="people-outline"
                size={24}
                color={GREEN}
              />
            </View>

            <View style={styles.missionContent}>
              <Text style={styles.missionTitle}>
                Better Travel Together
              </Text>

              <Text style={styles.missionDescription}>
                We aim to make shared transportation easier
                by bringing drivers and passengers together
                through a simple platform.
              </Text>
            </View>
          </View>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            What You Can Do
          </Text>

          <View style={styles.featureRow}>
            <Ionicons name="car-outline" size={22} color={BLUE} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Offer Rides</Text>
              <Text style={styles.featureDescription}>
                Drivers can publish rides and share available seats.
              </Text>
            </View>
          </View>

          <View style={styles.featureRow}>
            <Ionicons name="search-outline" size={22} color={BLUE} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Find Rides</Text>
              <Text style={styles.featureDescription}>
                Passengers can discover rides matching their routes.
              </Text>
            </View>
          </View>

          <View style={styles.featureRow}>
            <Ionicons name="cash-outline" size={22} color={BLUE} />
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Share Travel Costs</Text>
              <Text style={styles.featureDescription}>
                Share journey expenses with other passengers.
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerBrand}>SeatShare</Text>
          <Text style={styles.footerText}>
            Let's Ride Together.
          </Text>
          <Text style={styles.copyright}>
            © 2026 SeatShare. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  backButton: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#222222",
    marginLeft: 8,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingBottom: 30,
  },
  brandSection: {
    alignItems: "center",
    paddingVertical: 32,
  },
  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    backgroundColor: BLUE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  brandName: {
    fontSize: 29,
    fontWeight: "800",
    color: BLUE,
  },
  tagline: {
    fontSize: 14,
    color: "#777777",
    marginTop: 5,
  },
  section: {
    marginBottom: 27,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#222222",
    marginBottom: 13,
  },
  description: {
    fontSize: 14,
    lineHeight: 23,
    color: "#666666",
    marginBottom: 10,
  },
  missionCard: {
    flexDirection: "row",
    backgroundColor: "#F7F9FC",
    borderRadius: 12,
    padding: 16,
    alignItems: "flex-start",
  },
  missionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#E8F5EA",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },
  missionContent: {
    flex: 1,
  },
  missionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#222222",
    marginBottom: 6,
  },
  missionDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: "#666666",
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  featureContent: {
    flex: 1,
    marginLeft: 14,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#222222",
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: "#777777",
  },
  footer: {
    alignItems: "center",
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
  },
  footerBrand: {
    fontSize: 18,
    fontWeight: "800",
    color: BLUE,
  },
  footerText: {
    fontSize: 12,
    color: "#777777",
    marginTop: 4,
  },
  copyright: {
    fontSize: 11,
    color: "#AAAAAA",
    marginTop: 15,
  },
});;