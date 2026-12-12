
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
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

export default function DriverRegistration() {
  const router = useRouter();

  // Driver information
  const [licenceNumber, setLicenceNumber] = useState("");
  const [licencePhoto, setLicencePhoto] = useState<string | null>(null);

  // Vehicle information
  const [vehicleType, setVehicleType] = useState("");
  const [vehicleBrand, setVehicleBrand] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleColor, setVehicleColor] = useState("");
  const [totalSeats, setTotalSeats] = useState("");
  const [vehiclePhoto, setVehiclePhoto] = useState<string | null>(null);

  // Pick image from gallery
  const pickImage = async (
    setImage: (uri: string | null) => void
  ) => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        "Permission Required",
        "Please allow gallery access to upload photos."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // Remove selected image
  const removeImage = (setImage: (uri: string | null) => void) => {
    setImage(null);
  };

  // Submit form
  const handleSubmit = () => {
    if (
      !licenceNumber.trim() ||
      !vehicleType ||
      !vehicleBrand.trim() ||
      !vehicleModel.trim() ||
      !vehicleNumber.trim() ||
      !vehicleColor.trim() ||
      !totalSeats.trim() ||
      !licencePhoto ||
      !vehiclePhoto
    ) {
      Alert.alert(
        "Missing Details",
        "Please complete all fields and upload both photos."
      );
      return;
    }

    const seats = Number(totalSeats);

    if (!Number.isInteger(seats) || seats < 2 || seats > 20) {
      Alert.alert(
        "Invalid Seats",
        "Enter a valid total vehicle seat capacity."
      );
      return;
    }

    Alert.alert(
      "Details Validated",
      "Your driver registration details are ready to be submitted."
    );

    // Backend submission will be added here.
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#003585" />
          </Pressable>

          <Text style={styles.heading}>Driver Registration</Text>

          <Text style={styles.subtitle}>
            Add your driving and vehicle details to offer rides.
          </Text>

          {/* Driving Licence */}
          <Text style={styles.sectionTitle}>Driving Licence</Text>

          <Text style={styles.label}>Licence Number</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter licence number"
            placeholderTextColor="#999"
            value={licenceNumber}
            onChangeText={setLicenceNumber}
            autoCapitalize="characters"
          />

          {/* Licence Photo */}
          <Text style={styles.label}>Driving Licence Photo</Text>

          <Pressable
            style={styles.uploadBox}
            onPress={() => pickImage(setLicencePhoto)}
          >
            {licencePhoto ? (
              <Image
                source={{ uri: licencePhoto }}
                style={styles.previewImage}
              />
            ) : (
              <>
                <Ionicons
                  name="cloud-upload-outline"
                  size={27}
                  color="#003585"
                />
                <Text style={styles.uploadText}>
                  Upload Driving Licence
                </Text>
                <Text style={styles.uploadHint}>
                  Tap to select photo
                </Text>
              </>
            )}
          </Pressable>

          {licencePhoto && (
            <View style={styles.imageActions}>
              <Pressable onPress={() => pickImage(setLicencePhoto)}>
                <Text style={styles.changeText}>Change Photo</Text>
              </Pressable>

              <Pressable onPress={() => removeImage(setLicencePhoto)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          )}

          {/* Vehicle Details */}
          <Text style={styles.sectionTitle}>Vehicle Details</Text>

          <Text style={styles.label}>Vehicle Type</Text>

          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={vehicleType}
              onValueChange={(itemValue) => setVehicleType(itemValue)}
              style={styles.picker}
            >
              <Picker.Item
                label="Select vehicle type"
                value=""
                color="#999"
              />
              <Picker.Item label="Car" value="Car" />
              <Picker.Item label="Motorcycle" value="Motorcycle" />
              <Picker.Item label="Scooter" value="Scooter" />
              <Picker.Item label="Other" value="Other" />
            </Picker>
          </View>

          {/* Vehicle Brand */}
          <Text style={styles.label}>Vehicle Brand</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Hyundai, Honda, Suzuki"
            placeholderTextColor="#999"
            value={vehicleBrand}
            onChangeText={setVehicleBrand}
          />

          {/* Vehicle Model */}
          <Text style={styles.label}>Vehicle Model</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. i20, Dio, Pulsar"
            placeholderTextColor="#999"
            value={vehicleModel}
            onChangeText={setVehicleModel}
          />

          {/* Registration Number */}
          <Text style={styles.label}>Vehicle Registration Number</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter vehicle number"
            placeholderTextColor="#999"
            value={vehicleNumber}
            onChangeText={setVehicleNumber}
            autoCapitalize="characters"
          />

          {/* Vehicle Color */}
          <Text style={styles.label}>Vehicle Colour</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. White, Black, Red"
            placeholderTextColor="#999"
            value={vehicleColor}
            onChangeText={setVehicleColor}
          />

          {/* Total Seats */}
          <Text style={styles.label}>Total Vehicle Seats</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter total seats including driver"
            placeholderTextColor="#999"
            keyboardType="number-pad"
            value={totalSeats}
            onChangeText={setTotalSeats}
          />

          <Text style={styles.helperText}>
            Enter the total seating capacity of your vehicle, including
            the driver's seat.
          </Text>

          {/* Vehicle Photo */}
          <Text style={styles.label}>Vehicle Photo</Text>

          <Pressable
            style={styles.uploadBox}
            onPress={() => pickImage(setVehiclePhoto)}
          >
            {vehiclePhoto ? (
              <Image
                source={{ uri: vehiclePhoto }}
                style={styles.previewImage}
              />
            ) : (
              <>
                <Ionicons
                  name="camera-outline"
                  size={27}
                  color="#003585"
                />
                <Text style={styles.uploadText}>
                  Upload Vehicle Photo
                </Text>
                <Text style={styles.uploadHint}>
                  Tap to select photo
                </Text>
              </>
            )}
          </Pressable>

          {vehiclePhoto && (
            <View style={styles.imageActions}>
              <Pressable onPress={() => pickImage(setVehiclePhoto)}>
                <Text style={styles.changeText}>Change Photo</Text>
              </Pressable>

              <Pressable onPress={() => removeImage(setVehiclePhoto)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          )}

          {/* Submit Button */}
          <Pressable
            style={styles.submitButton}
            onPress={handleSubmit}
          >
            <Text style={styles.submitText}>
              Submit for Verification
            </Text>
          </Pressable>

          {/* Verification Note */}
          <View style={styles.note}>
            <Ionicons
              name="shield-checkmark-outline"
              size={17}
              color="#17A528"
            />
            <Text style={styles.noteText}>
              Your details will be reviewed by admin before approval.
            </Text>

          <Link href='/driver_home'>Click</Link>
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
    paddingHorizontal: 22,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  backButton: {
    marginTop: 12,
    marginBottom: 20,
  },

  heading: {
    fontSize: 25,
    fontWeight: "700",
    color: "#003585",
  },

  subtitle: {
    fontSize: 14,
    color: "#777",
    marginTop: 7,
    marginBottom: 25,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#003585",
    marginTop: 18,
    marginBottom: 12,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
    marginTop: 13,
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#DDE2EA",
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#222",
  },

  helperText: {
    fontSize: 11,
    color: "#888",
    marginTop: 6,
  },

  pickerContainer: {
    height: 52,
    borderWidth: 1,
    borderColor: "#DDE2EA",
    borderRadius: 10,
    justifyContent: "center",
    overflow: "hidden",
  },

  picker: {
    height: 52,
    width: "100%",
    color: "#333",
  },

  uploadBox: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: "#C8D5E8",
    borderStyle: "dashed",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFD",
    overflow: "hidden",
  },

  uploadText: {
    color: "#003585",
    fontWeight: "600",
    fontSize: 13,
    marginTop: 5,
  },

  uploadHint: {
    fontSize: 11,
    color: "#888",
    marginTop: 3,
  },

  previewImage: {
    width: "100%",
    height: 160,
    resizeMode: "cover",
  },

  imageActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 20,
    marginTop: 9,
  },

  changeText: {
    color: "#003585",
    fontSize: 13,
    fontWeight: "600",
  },

  removeText: {
    color: "#D32F2F",
    fontSize: 13,
    fontWeight: "600",
  },

  submitButton: {
    height: 52,
    backgroundColor: "#17A528",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  note: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 15,
    marginBottom: 25,
    gap: 7,
  },

  noteText: {
    fontSize: 12,
    color: "#777",
    flexShrink: 1,
  },
});
