import dotenv from "dotenv";
import path from "path";

// Load environment variables from backend directory
dotenv.config({ path: path.join(__dirname, "../../.env") });

// Also load engine .env so GEMINI_API_KEY is available (if the process runs from the backend root)
dotenv.config({ path: path.join(__dirname, "../../../engine/.env") });

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  pythonEnginePath:
    process.env.PYTHON_ENGINE_PATH ||
    path.join(__dirname, "../../../engine/analyzer.py"),
  processTimeoutMs: 60000, // 60 seconds
  corsOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:3001",
  ],
};
