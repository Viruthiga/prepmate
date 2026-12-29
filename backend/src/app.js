import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { apiLimiter } from "./middleware/rateLimitMiddleware.js";
import { HttpError } from "./utils/response.js";
import adminRoutes from "./routes/adminRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import aptitudeRoutes from "./routes/aptitudeRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import interviewRoutes from "./routes/interviewRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";
import testRoutes from "./routes/testRoutes.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server requests (e.g., Postman, curl)
      if (!origin) return callback(null, true);
      if (env.allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      return callback(new HttpError(403, "Origin not allowed by CORS policy", { code: "CORS_BLOCKED" }));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(apiLimiter);

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "prepmate-backend",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Mount all REST API modules under /api/v1
const v1 = express.Router();
v1.use("/auth", authRoutes);
v1.use(profileRoutes);
v1.use(aptitudeRoutes);
v1.use(companyRoutes);
v1.use(testRoutes);
v1.use(interviewRoutes);
v1.use(resumeRoutes);
v1.use(analyticsRoutes);
v1.use(aiRoutes);
v1.use(contactRoutes);
v1.use(adminRoutes);

app.use("/api/v1", v1);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
