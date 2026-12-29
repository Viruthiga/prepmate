import { Router } from "express";
import { z } from "zod";
import * as contactController from "../controllers/contactController.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: z.string().trim().email("Enter a valid email address"),
  message: z.string().trim().min(10, "Write at least 10 characters").max(3000),
});

router.post(
  "/contact",
  authLimiter,
  validate(contactSchema),
  asyncHandler(contactController.submitContact),
);

export default router;
