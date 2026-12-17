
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function ChangePassword() {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Missing Information", "Please fill in all fields.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert(
        "Weak Password",
        "Your new password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Password Mismatch", "Your new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      Alert.alert(
        "Invalid Password",
        "Your new password must be different from your current password."
      );
      return;
    }

    Alert.alert(
      "Validation Successful",
      "The backend connection will be added next."
    );
  };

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
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          hitSlop={10}
        >
          <Ionicons name="arrow-back" size={23} color="#003585" />
        </Pressable>

        <Text style={styles.headerTitle}>Change Password</Text>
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
          {/* Form */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Password Information</Text>
            <Text style={styles.cardDescription}>
              Enter your current password and choose a new one.
            </Text>

            <View style={styles.separator} />

            {renderPasswordField(
              "Current Password",
              "Enter current password",
              currentPassword,
              setCurrentPassword,
              showCurrent,
              () => setShowCurrent(!showCurrent)
            )}

            {renderPasswordField(
              "New Password",
              "Enter new password",
              newPassword,
              setNewPassword,
              showNew,
              () => setShowNew(!showNew)
            )}

            {renderPasswordField(
              "Confirm New Password",
              "Re-enter new password",
              confirmPassword,
              setConfirmPassword,
              showConfirm,
              () => setShowConfirm(!showConfirm)
            )}

            <Text style={styles.hint}>
              Password must contain at least 8 characters.
            </Text>
          </View>

          {/* Update Button */}
          <Pressable
            style={styles.updateButton}
            onPress={handleChangePassword}
          >
            <Text style={styles.buttonText}>Update Password</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
  },

  updateButton: {
    height: 52,
    backgroundColor: "#003585",
    borderRadius: 10,
    marginTop: 22,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
