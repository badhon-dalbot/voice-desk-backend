
import express from "express";
import cors from "cors";
import env from "./config/env.js";
import healthRoutes from "./routes/health.route.js";
import authRoutes from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
import {
  notFound,
  errorHandler,
} from "./middlewares/error.middleware.js";
import adminRoutes from "./routes/admin.route.js";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);


app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());



// Root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to VoiceDesk BD API",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
