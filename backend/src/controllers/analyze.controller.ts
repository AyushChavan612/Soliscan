import { Request, Response, NextFunction } from "express";
import { PythonBridgeService } from "../services/pythonBridge.service";
import { logger } from "../utils/logger";
import { AnalyzeRequest } from "../types";

export class AnalyzeController {
  private pythonBridgeService: PythonBridgeService;

  constructor() {
    this.pythonBridgeService = new PythonBridgeService();
  }

  public analyzeContract = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code } = req.body as AnalyzeRequest;

      logger.info(`Received ${code.length} chars of Solidity code. Starting analysis...`);

      const result = await this.pythonBridgeService.runAnalysis(code);

      logger.info(`Analysis complete. Status: ${result.status}, Issues: ${result.total_issues || 0}`);

      return res.json(result);
    } catch (error: any) {
      logger.error("Analyze Error:", error.message);
      
      const statusCode = error.message.includes("timeout") ? 504 : 500;
      
      res.status(statusCode).json({
        error: error.message || "Analysis failed",
        status: "error",
      });
    }
  };
}
