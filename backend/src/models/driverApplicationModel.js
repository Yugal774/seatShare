
import mongoose from "mongoose";

const driverApplicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    licenseNumber: {
      type: String,
      required: true,
      trim: true,
    },

    licenseImage: {
      type: String,
      required: true,
    },

    vehicleNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    vehicleName: {
      type: String,
      required: true,
      trim: true,
    },

    vehicleType: {
      type: String,
      required: true,
      enum: ["Bike", "Scooter", "Car", "SUV", "MPV"],
    },

    totalSeats: {
      type: Number,
      required: true,
      min: 2,
      max: 15,
    },

    blueBookImage: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const DriverApplication = mongoose.model(
  "DriverApplication",
  driverApplicationSchema
);

export default DriverApplication;
