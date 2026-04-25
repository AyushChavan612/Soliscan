import { Router } from "express";
import { AnalyzeController } from "../controllers/analyze.controller";
import { validateAnalyzeRequest } from "../middleware/validateRequest";

const router = Router();
const analyzeController = new AnalyzeController();

/**
 * POST /api/analyze
 * Body: { code: string }
 * Response: JSON vulnerability report
 */
router.post("/analyze", validateAnalyzeRequest, analyzeController.analyzeContract);

export { router as analyzeRoutes };
