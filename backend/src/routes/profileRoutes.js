import { Router } from "express";
import { z } from "zod";
import * as profileController from "../controllers/profileController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").optional(),
  college: z.string().trim().min(2, "Enter your college name").optional(),
  collegeName: z.string().trim().min(2, "Enter your college name").optional(),
  degree: z.string().trim().min(1, "Choose your degree").optional(),
  department: z.string().trim().optional(),
  phone: z.string().trim().max(24).optional(),
  avatarUrl: z.string().url().optional().nullable(),
  graduationYear: z.coerce.number().int().min(1990).max(2100).optional(),
});

router.get("/profile", requireAuth, asyncHandler(profileController.getProfile));
router.patch(
  "/profile",
  requireAuth,
  validate(updateProfileSchema),
  asyncHandler(profileController.updateProfile),
);
router.get("/profiles/me", requireAuth, asyncHandler(profileController.getProfile));
router.put(
  "/profiles/me",
  requireAuth,
  validate(updateProfileSchema),
  asyncHandler(profileController.updateProfile),
);

export default router;
