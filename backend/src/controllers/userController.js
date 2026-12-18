
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    const { fullName, phoneNumber, password } = req.body || {};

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

    // 8. Create user
    // roles and activeMode use the defaults in userModel.js
    const newUser = await User.create({
      fullName: name,
      phoneNumber: phone,
      password: hashedPassword,
    });

    // 9. Generate JWT token
    const token = jwt.sign(
      { userId: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 10. Send response
    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        id: newUser._id,
        fullName: newUser.fullName,
        phoneNumber: newUser.phoneNumber,
        roles: newUser.roles,
        activeMode: newUser.activeMode,
        createdAt: newUser.createdAt,
      },
    });

  } catch (error) {
    console.error("Registration Error:", error);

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


// LOGIN USER
export const loginUser = async (req, res) => {
  try {
    const { phoneNumber, password } = req.body || {};

    // 1. Check required fields
    if (!phoneNumber || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter phone number and password",
      });
    }

    // 2. Normalize phone number
    const phone = String(phoneNumber).trim();

    // 3. Find user
    const user = await User.findOne({
      phoneNumber: phone,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone number or password",
      });
    }

    // 4. Compare password
    const isMatch = await bcrypt.compare(
      String(password),
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone number or password",
      });
    }

    // 5. Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // 6. Send response
    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        roles: user.roles,
        activeMode: user.activeMode,
      },
    });

  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error. Please try again later.",
    });
  }
};


// SWITCH BETWEEN PASSENGER AND DRIVER MODE
export const switchMode = async (req, res) => {
  try {
    const { activeMode } = req.body;

    // Get logged-in user's ID from JWT middleware
    const userId = req.user.userId;

    // Validate requested mode
    if (!["passenger", "driver"].includes(activeMode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mode selected",
      });
    }

    // Find user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check user permission
    const userRoles = user.roles.map((role) => role.toLowerCase());

    if (!userRoles.includes(activeMode)) {
      return res.status(403).json({
        success: false,
        message: `You are not approved for ${activeMode} mode`,
      });
    }

    // Update active mode
    user.activeMode = activeMode;
    await user.save();

    // Send updated user information
    return res.status(200).json({
      success: true,
      message: `Successfully switched to ${activeMode} mode`,
      user: {
        _id: user._id,
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        roles: user.roles,
        activeMode: user.activeMode,
        vehicleName: user.vehicleName,
        vehicleNumber: user.vehicleNumber,
        vehicleType: user.vehicleType,
        totalSeats: user.totalSeats,
      },
    });

  } catch (error) {
    console.error("Switch Mode Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error. Unable to switch mode.",
    });
  }
};


// CHANGE ADMIN PASSWORD
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body || {};

    // Check required fields
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide your current and new password.",
      });
    }

    const password = String(newPassword);

    // Validate new password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Add at least one capital letter.",
      });
    }

    if (!/[0-9]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Add at least one number.",
      });
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-+=]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Add at least one special character.",
      });
    }

    // Find logged-in user and include password
    const user = await User.findById(userId).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(
      String(currentPassword),
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    // Prevent reusing current password
    const isSamePassword = await bcrypt.compare(
      password,
      user.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "Your new password must be different.",
      });
    }

    // Hash and save new password
    user.password = await bcrypt.hash(password, 12);
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });

  } catch (error) {
    console.error("Change Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error. Unable to change password.",
    });
  }
};

