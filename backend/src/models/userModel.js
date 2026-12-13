import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    phoneNumber: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      trim: true,
      match: [/^9[6-8]\d{8}$/, "Invalid Nepali phone number"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },

    role: {
      type: String,
      enum: ["passanger", "driver"],
      default: "passanger"
    }

  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
