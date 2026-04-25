import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Unhandled error: ${err.message}`);
  logger.error(err.stack);

  const statusCode = err.status || err.statusCode || 500;
  
  res.status(statusCode).json({
    error: err.message || "An unexpected error occurred",
    status: "error",
  });
};
