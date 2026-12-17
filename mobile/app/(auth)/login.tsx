import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  if (!fontsLoaded) return null;

  // LOGIN FUNCTION
  const handleLogin = async () => {
    // Check empty fields
    if (!phone.trim() || !password) {
      Alert.alert("Error", "Please enter phone number and password");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phoneNumber: phone.trim(),
            password: password,
          }),
        },
      );

      const data = await response.json();

      // Check response
      if (!response.ok) {
        Alert.alert("Login Failed", data.message || "Invalid credentials");
        return;
      }

      // Save authentication token
      await AsyncStorage.setItem("token", data.token);

      // Save user details
      await AsyncStorage.setItem("user", JSON.stringify(data.user));

      // Navigate to index page
      router.replace("/");
    } catch (error) {
      console.log("Login Error:", error);

      Alert.alert("Error", "Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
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

        <View style={styles.welcome}>
          <Text style={styles.heading}>Welcome Back!</Text>
          <Text style={styles.subtitle}>Sign in to continue your journey</Text>
        </View>

        {/* Phone Input */}
        <View style={styles.inputBox}>
          <Ionicons name="call-outline" size={23} color="#55118C" />

          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            placeholderTextColor="#827A9C"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={10}
          />
        </View>

        {/* Password Input */}
        <View style={styles.inputBox}>
          <Ionicons name="lock-closed-outline" size={23} color="#55118C" />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#827A9C"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />

          <Pressable onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye-outline" : "eye-off-outline"}
              size={23}
              color="#55118C"
            />
          </Pressable>
        </View>

        {/* Forgot Password */}
        <Pressable style={styles.forgot}>
          <Text style={styles.greenText}>Forgot Password?</Text>
        </Pressable>

        {/* Login Button */}
        <Pressable
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Log In</Text>
          )}
        </Pressable>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <Text style={styles.orText}>Or</Text>
        </View>

        {/* Signup */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account?</Text>
          <Link href="/(auth)/signup" asChild>
            <Pressable>
              <Text style={styles.greenText}>Sign Up</Text>
            </Pressable>
          </Link>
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
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  logo: {
    width: "80%",
    height: 100,
    alignSelf: "center",
    marginBottom: 22,
  },
  welcome: {
    alignItems: "center",
    marginBottom: 30,
  },
  heading: {
    fontFamily: "Poppins_700Bold",
    fontSize: 29,
    color: "#351064",
  },
  subtitle: {
    fontFamily: "Poppins_400Regular",
    fontSize: 14,
    color: "#71658F",
  },
  inputBox: {
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.3,
    borderColor: "#DED4F0",
    backgroundColor: "#FAF8FD",
    borderRadius: 16,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    marginLeft: 14,
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
    color: "#351064",
  },
  forgot: {
    alignItems: "flex-end",
    marginBottom: 27,
  },
  greenText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 14,
    color: "#08A45B",
  },
  loginButton: {
    height: 50,
    backgroundColor: "#4B087D",
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  buttonText: {
    fontFamily: "Poppins_600SemiBold",
    fontSize: 18,
    color: "#FFFFFF",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 25,
  },
  orText: {
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
    color: "#71658F",
    marginHorizontal: 15,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
  },
  footerText: {
    fontFamily: "Poppins_400Regular",
    fontSize: 13,
    color: "#71658F",
  },
});
