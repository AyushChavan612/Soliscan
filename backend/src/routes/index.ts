import { Router } from "express";
import { analyzeRoutes } from "./analyze.routes";

const router = Router();

// Health check
router.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "SoliScan Backend",
    timestamp: new Date().toISOString(),
  });
});

// Analyze routes
router.use("/", analyzeRoutes);

export { router as rootRouter };
