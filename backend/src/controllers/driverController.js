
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
