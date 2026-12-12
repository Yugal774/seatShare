import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const { fullName, phoneNumber, password } = req.body || {};
    console.log("dhafre");

    // 1. Check required fields
    if (!fullName || !phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields",
      });
    }

    // 2. Normalize input
    const name = String(fullName).trim();
    const phone = String(phoneNumber).trim();
    const userPassword = String(password);

    // 3. Validate name
    if (name.length < 3 || name.length > 60) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 3 to 60 characters",
      });
    }

    // 4. Validate phone number
    if (!/^9[6-8]\d{8}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit Nepali phone number",
      });
    }

    // 5. Validate password
    if (!/[A-Z]/.test(userPassword)) {
      return res.status(400).json({
        success: false,
        message: "Add at least one capital letter.",
      });
    }

    if (!/[0-9]/.test(userPassword)) {
      return res.status(400).json({
        success: false,
        message: "Add at least one number.",
      });
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-+=]/.test(userPassword)) {
      return res.status(400).json({
        success: false,
        message: "Add at least one special character.",
      });
    }

    // 6. Check existing phone number
    const existingUser = await User.findOne({
      phoneNumber: phone,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This phone number is already registered",
      });
    }

    // 7. Hash password
    const hashedPassword = await bcrypt.hash(userPassword, 12);

    // 8. Save user in MongoDB
    const newUser = await User.create({
      fullName: name,
      phoneNumber: phone,
      password: hashedPassword,
    });

    // 9. Generate JWT token
    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    // 10. Send success response
    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        phoneNumber: newUser.phoneNumber,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);

    // Handle duplicate phone number
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This phone number is already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error. Please try again later.",
    });
  }
};
