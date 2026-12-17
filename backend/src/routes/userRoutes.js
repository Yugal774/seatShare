import express from "express";
import { 
    registerUser,
    loginUser, 
    switchToDriver,
} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";


const router = express.Router();e

router.post("/register", registerUser);
router.post("/login", loginUser);
router.put("/switch-to-driver", authMiddleware, switchToDriver);

export default router;