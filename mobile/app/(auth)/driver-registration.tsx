import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

// UploadBox prop types
type UploadBoxProps = {
  title: string;
  image: string | null;
  onPress: () => void;
};

export default function DriverRegistration() {
  const router = useRouter();

  // Form states
  const [licenseNumber, setLicenseNumber] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleName, setVehicleName] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [totalSeats, setTotalSeats] = useState("");

  // Image states
  const [licensePhoto, setLicensePhoto] = useState<string | null>(null);
  const [blueBookPhoto, setBlueBookPhoto] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  // Select image from gallery
  const pickImage = async (setImage: (uri: string) => void) => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Permission Required", "Allow gallery access.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Unable to open gallery.");
      console.log(error);
    }
  };

  // Submit driver application
  const handleSubmit = async () => {
    if (
      !licenseNumber.trim() ||
      !vehicleNumber.trim() ||
      !vehicleName.trim() ||
      !vehicleType ||
      !totalSeats.trim() ||
      !licensePhoto ||
      !blueBookPhoto
    ) {
      Alert.alert(
        "Missing Information",
        "Please complete all fields and upload both photos.",
      );
      return;
    }

    const seats = Number(totalSeats);

    if (!Number.isInteger(seats) || seats < 2) {
      Alert.alert("Invalid Seats", "Enter a valid number of seats.");
      return;
    }

    try {
      setLoading(true);

      // Get user ID from AsyncStorage
      const userId = await AsyncStorage.getItem("userId");

      if (!userId) {
        Alert.alert("Error", "User ID not found. Please sign up again.");
        return;
      }

      // Prepare form data
      const formData = new FormData();

      formData.append("userId", userId);
      formData.append("licenseNumber", licenseNumber.trim());
      formData.append("vehicleNumber", vehicleNumber.trim());
      formData.append("vehicleName", vehicleName.trim());
      formData.append("vehicleType", vehicleType);
      formData.append("totalSeats", String(seats));

      // Get image information
      const addImage = (key: string, uri: string) => {
        const file = new File(uri);
        formData.append(key, file);
      };

      addImage("licensePhoto", licensePhoto);
      addImage("blueBookPhoto", blueBookPhoto);

      // Send data to backend
      const response = await fetch(`${API_URL}/api/driver/register`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      Alert.alert(
        "Success",
        data.message || "Driver application submitted successfully!",
        [
          {
            text: "OK",
            onPress: () => router.replace("/"),
          },
        ],
      );

    } catch (error: any) {
      console.log("Driver registration error:", error);
      Alert.alert("Error", error.message || "Unable to submit application.");
    } finally {
      setLoading(false);
    }
  };

  // Reusable image upload box
  const UploadBox = ({ title, image, onPress }: UploadBoxProps) => (
    <View style={styles.uploadContainer}>
      <Text style={styles.label}>{title}</Text>

      <Pressable style={styles.uploadButton} onPress={onPress}>
        {image ? (
          <View style={styles.imagePreviewContainer}>
            <Image source={{ uri: image }} style={styles.preview} />

            <View style={styles.changeImage}>
              <Ionicons name="camera-outline" size={16} color="#FFFFFF" />
              <Text style={styles.changeImageText}>Change Photo</Text>
            </View>
          </View>
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={25} color="#003585" />
            <Text style={styles.uploadText}>Choose Photo</Text>
            <Text style={styles.uploadHint}>
              Select an image from your gallery
            </Text>
          </>
        )}
      </Pressable>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#003585" />
        </Pressable>

        <Text style={styles.heading}>Driver Registration</Text>
      </View>

      <Text style={styles.subtitle}>
        Provide your license and vehicle details.
      </Text>

      {/* Driver Details */}
      <Text style={styles.sectionTitle}>Driver Details</Text>

      <Text style={styles.label}>License Number</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter license number"
        placeholderTextColor="#999999"
        value={licenseNumber}
        onChangeText={setLicenseNumber}
      />

      <UploadBox
        title="License Photo"
        image={licensePhoto}
        onPress={() => pickImage(setLicensePhoto)}
      />

      {/* Vehicle Details */}
      <Text style={styles.sectionTitle}>Vehicle Details</Text>

      <Text style={styles.label}>Vehicle Number</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. BA 2 PA 1234"
        placeholderTextColor="#999999"
        value={vehicleNumber}
        onChangeText={setVehicleNumber}
        autoCapitalize="characters"
      />

      <Text style={styles.label}>Vehicle Name (Make & Model)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Toyota Corolla"
        placeholderTextColor="#999999"
        value={vehicleName}
        onChangeText={setVehicleName}
      />

      <Text style={styles.label}>Vehicle Type</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={vehicleType}
          onValueChange={setVehicleType}
          style={styles.picker}
        >
          <Picker.Item label="Select vehicle type" value="" color="#999999" />
          <Picker.Item label="Bike" value="Bike" />
          <Picker.Item label="Scooter" value="Scooter" />
          <Picker.Item label="Car" value="Car" />
          <Picker.Item label="SUV" value="SUV" />
          <Picker.Item label="MPV" value="MPV" />
        </Picker>
      </View>

      <Text style={styles.label}>Total Seats (Including Driver)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. 5"
        placeholderTextColor="#999999"
        keyboardType="numeric"
        value={totalSeats}
        onChangeText={setTotalSeats}
      />

      <UploadBox
        title="Blue Book Photo"
        image={blueBookPhoto}
        onPress={() => pickImage(setBlueBookPhoto)}
      />

      {/* Submit Button */}
      <Pressable
        style={[styles.submitButton, loading && styles.disabledButton]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Text style={styles.submitText}>Submit Application</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 30,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  backButton: {
    width: 38,
    height: 38,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  heading: {
    fontSize: 23,
    fontWeight: "700",
    color: "#003585",
  },

  subtitle: {
    fontSize: 13,
    color: "#777777",
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#003585",
    marginBottom: 15,
    marginTop: 5,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333333",
    marginBottom: 7,
  },

  input: {
    height: 47,
    borderWidth: 1,
    borderColor: "#E2E5E9",
    borderRadius: 7,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
    fontSize: 14,
  },

  pickerContainer: {
    height: 48,
    borderWidth: 1,
    borderColor: "#E2E5E9",
    borderRadius: 7,
    marginBottom: 16,
    overflow: "hidden",
    justifyContent: "center",
  },

  picker: {
    height: 48,
    width: "100%",
  },

  uploadContainer: {
    marginBottom: 18,
  },

  uploadButton: {
    height: 105,
    borderWidth: 1,
    borderColor: "#D8E2F2",
    borderRadius: 7,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F9FD",
    overflow: "hidden",
  },

  uploadText: {
    color: "#003585",
    fontWeight: "600",
    fontSize: 13,
    marginTop: 5,
  },

  uploadHint: {
    color: "#999999",
    fontSize: 11,
    marginTop: 3,
  },

  imagePreviewContainer: {
    width: "100%",
    height: "100%",
    position: "relative",
  },

  preview: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  changeImage: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 6,
    gap: 5,
  },

  changeImageText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },

  submitButton: {
    backgroundColor: "#003585",
    height: 48,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },

  disabledButton: {
    opacity: 0.7,
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});
