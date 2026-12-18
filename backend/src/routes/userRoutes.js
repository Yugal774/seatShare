
import express from "express";

import {
  registerUser,
  loginUser,
  switchMode,
  changePassword,
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.put("/switch-mode", authMiddleware, switchMode);

router.put("/change-password", authMiddleware, changePassword);

export default router;