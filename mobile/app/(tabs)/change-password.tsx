
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function ChangePassword() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  // CHANGE PASSWORD
  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Missing Information", "Please fill in all fields.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (!/[A-Z]/.test(newPassword)) {
      Alert.alert(
        "Weak Password",
        "Add at least one capital letter."
      );
      return;
    }

    if (!/[0-9]/.test(newPassword)) {
      Alert.alert(
        "Weak Password",
        "Add at least one number."
      );
      return;
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-+=]/.test(newPassword)) {
      Alert.alert(
        "Weak Password",
        "Add at least one special character."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Your new passwords do not match."
      );
      return;
    }

    if (currentPassword === newPassword) {
      Alert.alert(
        "Invalid Password",
        "Your new password must be different from your current password."
      );
      return;
    }

    if (!API_URL) {
      Alert.alert(
        "Configuration Error",
        "API URL is not configured."
      );
      return;
    }

    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert(
          "Session Expired",
          "Please log in again to change your password."
        );
        return;
      }

      const baseUrl = API_URL.replace(/\/+$/, "");

      const endpoint = baseUrl.endsWith("/api")
        ? `${baseUrl}/auth/change-password`
        : `${baseUrl}/api/auth/change-password`;

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert(
          "Unable to Change Password",
          data.message || "Something went wrong. Please try again."
        );
        return;
      }

      // CLEAR PASSWORD FIELDS
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // SUCCESS MESSAGE
      Alert.alert(
        "Success",
        data.message || "Your password has been changed successfully.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.log("Change Password Error:", error);

      Alert.alert(
        "Connection Error",
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // PASSWORD INPUT COMPONENT
  const renderPasswordField = (
    label: string,
    placeholder: string,
    value: string,
    setValue: (value: string) => void,
    visible: boolean,
    toggleVisibility: () => void
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor="#A0A8B5"
          value={value}
          onChangeText={setValue}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Pressable onPress={toggleVisibility} hitSlop={10}>
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={21}
            color="#8993A4"
          />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={10}
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color="#003585"
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Change Password
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* PASSWORD CARD */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Password Information
            </Text>

            <Text style={styles.cardDescription}>
              Enter your current password and choose a new one.
            </Text>

            <View style={styles.separator} />

            {/* CURRENT PASSWORD */}
            {renderPasswordField(
              "Current Password",
              "Enter current password",
              currentPassword,
              setCurrentPassword,
              showCurrent,
              () => setShowCurrent(!showCurrent)
            )}

            {/* NEW PASSWORD */}
            {renderPasswordField(
              "New Password",
              "Enter new password",
              newPassword,
              setNewPassword,
              showNew,
              () => setShowNew(!showNew)
            )}

            {/* CONFIRM PASSWORD */}
            {renderPasswordField(
              "Confirm New Password",
              "Re-enter new password",
              confirmPassword,
              setConfirmPassword,
              showConfirm,
              () => setShowConfirm(!showConfirm)
            )}

            <Text style={styles.hint}>
              Use at least 8 characters, including a capital letter,
              a number and a special character.
            </Text>
          </View>

          {/* UPDATE BUTTON */}
          <Pressable
            style={[
              styles.updateButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleChangePassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Update Password
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: "#F6F8FC",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 28,
  },

  backButton: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "flex-start",
    marginRight: 12,
  },

  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#003585",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E9EDF4",
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#202B3C",
  },

  cardDescription: {
    fontSize: 13,
    color: "#8993A4",
    marginTop: 6,
    lineHeight: 19,
  },

  separator: {
    height: 1,
    backgroundColor: "#EEF0F4",
    marginVertical: 20,
  },

  fieldContainer: {
    marginBottom: 21,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#455166",
    marginBottom: 9,
  },

  inputContainer: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1E6EE",
    borderRadius: 9,
    paddingHorizontal: 14,
    backgroundColor: "#FFFFFF",
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: "#202B3C",
    paddingVertical: 0,
  },

  hint: {
    fontSize: 12,
    color: "#8993A4",
    marginTop: -2,
    lineHeight: 18,
  },

  updateButton: {
    height: 52,
    backgroundColor: "#003585",
    borderRadius: 10,
    marginTop: 22,
    justifyContent: "center",
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.7,
  },

  buttonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
