
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminProfile() {
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.multiRemove(["token", "user"]);
            router.replace("/(auth)/login");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Admin Information */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Ionicons
              name="person"
              size={65}
              color="#003585"
            />
          </View>

          <Text style={styles.adminName}>Admin User</Text>

          <View style={styles.roleBadge}>
            <Ionicons
              name="shield-checkmark"
              size={18}
              color="#17A528"
            />
            <Text style={styles.roleText}>Administrator</Text>
          </View>
        </View>

        {/* Account Section */}
        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.menuCard}>
          <Pressable
            style={styles.menuItem}
            onPress={() => router.push("/(admin)/profile/personal-info")}
          >
            <Ionicons name="person-outline" size={23} color="#003585" />

            <Text style={styles.menuText}>
              Personal Information
            </Text>

            <Ionicons name="chevron-forward" size={21} color="#7A8299" />
          </Pressable>

          <View style={styles.divider} />

          <Pressable
            style={styles.menuItem}
            onPress={() => router.push("/(admin)/profile/change-password")}
          >
            <Ionicons name="lock-closed-outline" size={23} color="#003585" />

            <Text style={styles.menuText}>
              Change Password
            </Text>

            <Ionicons name="chevron-forward" size={21} color="#7A8299" />
          </Pressable>
        </View>

        {/* About Section */}
        <Text style={styles.sectionTitle}>About</Text>

        <View style={styles.menuCard}>
          <Pressable
            style={styles.menuItem}
            onPress={() => router.push("/(admin)/profile/about")}
          >
            <Ionicons
              name="information-circle-outline"
              size={25}
              color="#003585"
            />

            <Text style={styles.menuText}>About SeatShare</Text>

            <Ionicons name="chevron-forward" size={21} color="#7A8299" />
          </Pressable>
        </View>

        {/* Logout Button */}
        <Pressable
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={24} color="#E31B35" />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 30,
  },

  profileSection: {
    alignItems: "center",
    marginBottom: 35,
  },

  avatar: {
    width: 115,
    height: 115,
    borderRadius: 60,
    backgroundColor: "#EAF0FF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#DCE6FF",
    marginBottom: 15,
  },

  adminName: {
    fontSize: 23,
    fontWeight: "700",
    color: "#071B49",
    marginBottom: 10,
  },

  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E5F8EA",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 25,
    gap: 7,
  },

  roleText: {
    color: "#16852A",
    fontSize: 14,
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#071B49",
    marginBottom: 13,
    marginTop: 12,
  },

  menuCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9EDFA",
    paddingHorizontal: 15,
    marginBottom: 22,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 19,
    gap: 14,
  },

  menuText: {
    flex: 1,
    fontSize: 15,
    color: "#17264B",
    fontWeight: "500",
  },

  divider: {
    height: 1,
    backgroundColor: "#EEF0F6",
    marginLeft: 37,
  },

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFE7E9",
    paddingVertical: 16,
    borderRadius: 15,
    marginTop: 8,
    gap: 10,
  },

  logoutText: {
    color: "#E31B35",
    fontSize: 17,
    fontWeight: "700",
  },
});
