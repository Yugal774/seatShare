import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";

// Backend URL from .env
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function Signup() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  // REGISTER USER
  const handleSignup = async () => {
    // Check empty fields
    if (!name.trim() || !phone.trim() || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    // Check API URL
    if (!API_URL) {
      Alert.alert(
        "Configuration Error",
        "Backend API URL is missing. Please check your .env file.",
      );
      return;
    }

    // Validate full name
    if (name.trim().length < 3) {
      Alert.alert("Error", "Full name must contain at least 3 characters");
      return;
    }

    // Validate phone number
    if (!/^9[6-8]\d{8}$/.test(phone.trim())) {
      Alert.alert("Error", "Enter a valid 10-digit Nepali phone number");
      return;
    }

    // Validate password
    if (password.length < 8 || password.length > 72) {
      Alert.alert("Error", "Password must be 8-72 characters.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      Alert.alert("Error", "Add at least one capital letter.");
      return;
    }

    if (!/[0-9]/.test(password)) {
      Alert.alert("Error", "Add at least one number.");
      return;
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-+=]/.test(password)) {
      Alert.alert("Error", "Add at least one special character.");
      return;
    }

    // Confirm password
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      console.log("Connecting to:", API_URL);

      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: name.trim(),
          phoneNumber: phone.trim(),
          password: password,
        }),
      });

      const data = await response.json();

      console.log("Registration response:", data);

      if (!response.ok) {
        Alert.alert(
          "Registration Failed",
          data.message || "Unable to register. Please try again.",
        );
        return;
      }

      await AsyncStorage.setItem("userId", data.user.id);
      await AsyncStorage.setItem("token", data.token);

      Alert.alert("Success", data.message || "Account created successfully!", [
        {
          text: "Continue",
          onPress: () => router.replace("/(auth)/Choose-role"),
        },
      ]);
    } catch (error) {
      console.log("Signup error:", error);

      Alert.alert(
        "Signup Error",
        error instanceof Error
          ? error.message
          : "Unable to connect to server. Please check your network.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!fontsLoaded) return null;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <Image
            source={require("../../assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          {/* Welcome */}
          <View style={styles.welcome}>
            <Text style={styles.heading}>Create Account</Text>
            <Text style={styles.subtitle}>
              Join SeatShare and share your journey
            </Text>
          </View>

          {/* Full Name */}
          <View style={styles.inputBox}>
            <Ionicons name="person-outline" size={22} color="#55118C" />
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#827A9C"
              value={name}
              onChangeText={setName}
              returnKeyType="next"
            />
          </View>

          {/* Phone Number */}
          <View style={styles.inputBox}>
            <Ionicons name="call-outline" size={22} color="#55118C" />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              placeholderTextColor="#827A9C"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
              returnKeyType="next"
            />
          </View>

          {/* Password */}
          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={22} color="#55118C" />

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#827A9C"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              returnKeyType="next"
            />

            <Pressable onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-outline" : "eye-off-outline"}
                size={22}
                color="#55118C"
              />
            </Pressable>
          </View>

          {/* Confirm Password */}
          <View style={styles.inputBox}>
            <Ionicons
              name="shield-checkmark-outline"
              size={22}
              color="#55118C"
            />

            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor="#827A9C"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              returnKeyType="done"
            />

            <Pressable
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons
                name={showConfirmPassword ? "eye-outline" : "eye-off-outline"}
                size={22}
                color="#55118C"
              />
            </Pressable>
          </View>

          {/* Signup Button */}
          <Pressable
            style={[styles.signupButton, loading && { opacity: 0.6 }]}
            onPress={handleSignup}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Creating Account..." : "Create Account"}
            </Text>
          </Pressable>

          {/* Login Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account?</Text>

            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={styles.greenText}>Log In</Text>
              </Pressable>
            </Link>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  keyboard: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 20,
    paddingBottom: 40,
  },

  logo: {
    width: "85%",
    height: 100,
    alignSelf: "center",
    marginBottom: 15,
  },

  welcome: {
    alignItems: "center",
    marginBottom: 25,
  },

  heading: {
    fontFamily: "Poppins_700Bold",
    fontSize: 27,
    color: "#351064",
  },

  subtitle: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#71658F",
    textAlign: "center",
  },

  inputBox: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.3,
    borderColor: "#DED4F0",
    backgroundColor: "#FAF8FD",
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 13,
  },

  input: {
    flex: 1,
    marginLeft: 13,
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
    color: "#351064",
  },

  signupButton: {
    height: 50,
    width: "85%",
    alignSelf: "center",
    backgroundColor: "#4B087D",
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    marginBottom: 25,
  },

  buttonText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    flexWrap: "wrap",
  },

  footerText: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#71658F",
  },

  greenText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#08A45B",
  },
});
