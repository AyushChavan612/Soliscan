import { Request, Response, NextFunction } from "express";

export const validateAnalyzeRequest = (req: Request, res: Response, next: NextFunction) => {
  const { code } = req.body;

  if (!code || typeof code !== "string" || code.trim().length === 0) {
    return res.status(400).json({
      error: "No Solidity code provided",
      message: "Please provide Solidity source code in the 'code' field.",
    });
  }

  const trimmedCode = code.trim();
  if (
    !trimmedCode.includes("pragma solidity") &&
    !trimmedCode.includes("contract ") &&
    !trimmedCode.includes("interface ") &&
    !trimmedCode.includes("library ")
  ) {
    return res.status(400).json({
      error: "Invalid Solidity code",
      message:
        "The submitted code does not appear to be valid Solidity. " +
        "Ensure it includes a pragma statement and contract definition.",
    });
  }

  next();
};
