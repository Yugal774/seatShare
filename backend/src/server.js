import cors from "cors";
import "dotenv/config";
import express from "express";

import connectDB from "./config/db.js";
import authRoutes from "./routes/userRoutes.js";
import driverRoutes from "./routes/driverRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "SeatShare Backend is running!",
    url: "http://localhost:5000",
    api: "/api/auth/register",
  });
});

// API routes
app.use("/api/auth", authRoutes);

app.use("/api/driver", driverRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("================================");
      console.log("SeatShare Backend Started!");
      console.log("Server: Running");
      console.log(`URL: http://localhost:${PORT}`);
      console.log(`API: http://localhost:${PORT}/api/auth/register`);
      console.log("Database: Connected");
      console.log("================================");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer(); 