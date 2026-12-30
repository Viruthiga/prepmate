import { Router } from "express";
import * as companyController from "../controllers/companyController.js";
import { asyncHandler } from "../utils/response.js";

const router = Router();

router.get("/companies", asyncHandler(companyController.listCompanies));
router.get("/companies/:id", asyncHandler(companyController.getCompany));
router.get("/companies/:id/questions", asyncHandler(companyController.getCompanyQuestions));

export default router;
