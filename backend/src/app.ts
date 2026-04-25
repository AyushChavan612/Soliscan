import express, { Application } from "express";
import cors from "cors";
import { config } from "./config";
import { rootRouter } from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app: Application = express();

// --- Middleware ---

// Enable CORS for the frontend
app.use(
  cors({
    origin: config.corsOrigins,
    methods: ["POST", "GET", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

// Parse JSON bodies up to 2MB
app.use(express.json({ limit: "2mb" }));

// --- Routes ---
app.use("/api", rootRouter);

// --- Error Handling ---

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.path} not found`,
  });
});

// Global error handler
app.use(errorHandler);

export default app;
