import express from "express";
import upload from "../middleware/upload.js";

// Import driver controller functions
import {
  registerDriver,
  getDriverDetails,
} from "../controllers/driverController.js";

// Import authentication middleware
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Route to submit a new driver registration application
router.post(
  "/register",
  upload.fields([
    { name: "licensePhoto", maxCount: 1 },
    { name: "blueBookPhoto", maxCount: 1 },
  ]),
  registerDriver
);

// Route to get the logged-in driver's vehicle and application details
// authMiddleware verifies the JWT token before accessing driver details
router.get(
  "/profile",
  authMiddleware,
  getDriverDetails
);

export default router;