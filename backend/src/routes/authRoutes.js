import { Router } from "express";
import { z } from "zod";
import * as authController from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/\d/, "Include at least one number"),
  confirmPassword: z.string().optional(),
  college: z.string().trim().min(2, "Enter your college name"),
  degree: z.string().trim().min(1, "Choose your degree"),
  department: z.string().trim().optional().default(""),
  graduationYear: z.coerce.number().int().min(1990).max(2100),
});

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

const resetPasswordSchema = z.object({
  accessToken: z.string().min(10, "Invalid reset token"),
  newPassword: z
    .string()
    .min(8, "Use at least 8 characters")
    .regex(/[A-Za-z]/, "Include at least one letter")
    .regex(/\d/, "Include at least one number"),
});

router.post("/register", authLimiter, validate(registerSchema), asyncHandler(authController.register));
router.post("/login", authLimiter, validate(loginSchema), asyncHandler(authController.login));
router.post("/logout", requireAuth, asyncHandler(authController.logout));
router.post(
  "/forgot-password",
  authLimiter,
  validate(forgotPasswordSchema),
  asyncHandler(authController.forgotPassword),
);
router.post(
  "/reset-password",
  authLimiter,
  validate(resetPasswordSchema),
  asyncHandler(authController.resetPassword),
);
router.get("/me", requireAuth, asyncHandler(authController.getCurrentUser));

export default router;
