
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

// SWITCH TO DRIVER MODE
export const switchToDriver = async (req, res) => {
  try {
    // Get logged-in user's ID from JWT middleware
    const userId = req.user.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check driver approval
    if (!user.roles.includes("driver")) {
      return res.status(403).json({
        success: false,
        message: "You are not approved as a driver",
      });
    }

    // Update activeMode in MongoDB
    user.activeMode = "driver";
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Successfully switched to Driver Mode",
      activeMode: user.activeMode,
    });

  } catch (error) {
    console.error("Switch Driver Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error. Unable to switch mode.",
    });
  }
};
