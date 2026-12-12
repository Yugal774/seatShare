
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChooseRole() {
  const router = useRouter();

  const handlePassenger = () => {
    router.replace("/");
  };

  const handleDriver = () => {
    router.push("/(auth)/driver-registration");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <Text style={styles.logo}>
          <Text style={styles.seat}>Seat</Text>
          <Text style={styles.share}>Share</Text>
        </Text>

        <Text style={styles.tagline}>Let's Ride Together.</Text>
      </View>

      <View style={styles.headingContainer}>
        <Text style={styles.heading}>Choose Your Role</Text>

        <Text style={styles.subtitle}>
          How do you want to use SeatShare?
        </Text>
      </View>

      {/* Passenger Card */}
      <Pressable
        style={({ pressed }) => [
          styles.roleCard,
          styles.passengerCard,
          pressed && styles.pressed,
        ]}
        onPress={handlePassenger}
      >
        <Ionicons name="people" size={48} color="#003585" />

        <View style={styles.roleInfo}>
          <Text style={styles.roleTitle}>Passenger</Text>
          <Text style={styles.roleSubtitle}>Book rides</Text>
        </View>

        <Ionicons name="chevron-forward" size={25} color="#003585" />
      </Pressable>

      {/* Driver Card */}
      <Pressable
        style={({ pressed }) => [
          styles.roleCard,
          styles.driverCard,
          pressed && styles.pressed,
        ]}
        onPress={handleDriver}
      >
        <Ionicons name="car-sport" size={48} color="#17A528" />

        <View style={styles.roleInfo}>
          <Text style={styles.roleTitle}>Driver</Text>
          <Text style={styles.roleSubtitle}>Offer rides</Text>
        </View>

        <Ionicons name="chevron-forward" size={25} color="#003585" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 22,
  },

  logoContainer: {
    alignItems: "center",
    marginTop: 65,
    marginBottom: 95,
  },

  logo: {
    fontSize: 38,
    fontWeight: "bold",
  },

  seat: {
    color: "#003585",
  },

  share: {
    color: "#17A528",
  },

  tagline: {
    fontSize: 15,
    color: "#003585",
    fontStyle: "italic",
    marginTop: 3,
  },

  headingContainer: {
    alignItems: "center",
    marginBottom: 55,
  },

  heading: {
    fontSize: 29,
    fontWeight: "bold",
    color: "#003585",
  },

  subtitle: {
    fontSize: 15,
    color: "#555555",
    marginTop: 12,
    textAlign: "center",
  },

  roleCard: {
    height: 100,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 25,
    marginBottom: 22,
  },

  passengerCard: {
    backgroundColor: "#EFF6FF",
    borderColor: "#003585",
  },

  driverCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D9DEE7",
  },

  roleInfo: {
    flex: 1,
    marginLeft: 25,
  },

  roleTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#102B55",
  },

  roleSubtitle: {
    fontSize: 16,
    color: "#606B7A",
    marginTop: 5,
  },

  pressed: {
    opacity: 0.7,
  },
});
