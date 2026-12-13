
import express from "express";
import upload from "../middleware/upload.js";
import { registerDriver } from "../controllers/driverController.js";

const router = express.Router();

router.post(
  "/register",
  upload.fields([
    { name: "licensePhoto", maxCount: 1 },
    { name: "blueBookPhoto", maxCount: 1 },
  ]),
  registerDriver
);

export default router;
