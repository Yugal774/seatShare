
import DriverApplication from "../models/driverApplicationModel.js";

export const registerDriver = async (req, res) => {
  try {
    const {
      userId,
      licenseNumber,
      vehicleNumber,
      vehicleName,
      vehicleType,
      totalSeats,
    } = req.body;

    // Check required fields
    if (
      !userId ||
      !licenseNumber ||
      !vehicleNumber ||
      !vehicleName ||
      !vehicleType ||
      !totalSeats
    ) {
      return res.status(400).json({
        message: "All fields are required.",
      });
    }

    // Check uploaded images
    if (
      !req.files?.licensePhoto ||
      !req.files?.blueBookPhoto
    ) {
      return res.status(400).json({
        message: "Both images are required.",
      });
    }

    // Check existing application
    const existingApplication = await DriverApplication.findOne({
      user: userId,
    });

    if (existingApplication) {
      return res.status(400).json({
        message: "You have already submitted a driver application.",
      });
    }

    // Save application
    const application = await DriverApplication.create({
      user: userId,
      licenseNumber,
      licenseImage: req.files.licensePhoto[0].path,
      vehicleNumber,
      vehicleName,
      vehicleType,
      totalSeats: Number(totalSeats),
      blueBookImage: req.files.blueBookPhoto[0].path,
    });

    return res.status(201).json({
      message: "Driver application submitted successfully!",
      application,
    });
  } catch (error) {
  console.log("Driver registration error:", error);

  return res.status(500).json({
    message: error.message,
  });
}
};

// Get the logged-in driver's vehicle and application details
export const getDriverDetails = async (req, res) => {
  try {
    // Get the logged-in user's ID from the authentication middleware
    const userId = req.user.userId;

    // Find the driver application linked to this user ID
    const application = await DriverApplication.findOne({
      user: userId,
    });

    // Check whether the user has submitted a driver application
    if (!application) {
      return res.status(404).json({
        message: "Driver application not found.",
      });
    }

    // Send the driver's details to the frontend
    return res.status(200).json({
      message: "Driver details fetched successfully.",
      driver: application,
    });

  } catch (error) {
    // Display the error in the backend terminal
    console.log("Get driver details error:", error);

    // Send an error response to the frontend
    return res.status(500).json({
      message: "Failed to fetch driver details.",
      error: error.message,
    });
  }
};