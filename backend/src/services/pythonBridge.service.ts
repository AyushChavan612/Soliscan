import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import { v4 as uuidv4 } from "uuid";
import { config } from "../config";
import { logger } from "../utils/logger";
import { AnalysisReport } from "../types";

export class PythonBridgeService {
  /**
   * Run the Solidity analysis engine.
   *
   * @param solidityCode - The raw Solidity source code to analyze
   * @returns The parsed JSON analysis report
   * @throws Error if the analysis fails or times out
   */
  public async runAnalysis(solidityCode: string): Promise<AnalysisReport> {
    return new Promise((resolve, reject) => {
      const tempDir = os.tmpdir();
      const tempFileName = `contract_${Date.now()}_${uuidv4().slice(0, 8)}.sol`;
      const tempFilePath = path.join(tempDir, tempFileName);

      let processKilled = false;
      let timeoutHandle: NodeJS.Timeout | null = null;

      const cleanup = () => {
        try {
          if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
            logger.debug(`Cleaned up temp file: ${tempFileName}`);
          }
        } catch (err: any) {
          logger.error(`Failed to clean up temp file: ${err.message}`);
        }
      };

      try {
        fs.writeFileSync(tempFilePath, solidityCode, "utf-8");
        logger.debug(`Wrote code to ${tempFilePath}`);

        const resolvedEnginePath = path.resolve(config.pythonEnginePath);

        if (!fs.existsSync(resolvedEnginePath)) {
          cleanup();
          return reject(
            new Error(
              `Python engine not found at: ${resolvedEnginePath}. ` +
                `Check the PYTHON_ENGINE_PATH environment variable.`
            )
          );
        }

        const pythonProcess = spawn(path.join(__dirname, "../../../venv/bin/python"), [resolvedEnginePath, "--file", tempFilePath], {
          cwd: path.dirname(resolvedEnginePath),
          env: {
            ...process.env,
            PYTHONUNBUFFERED: "1",
          },
          stdio: ["pipe", "pipe", "pipe"],
        });

        let stdout = "";
        let stderr = "";

        pythonProcess.stdout.on("data", (data) => {
          stdout += data.toString();
        });

        pythonProcess.stderr.on("data", (data) => {
          const msg = data.toString();
          stderr += msg;
          process.stdout.write(`[Python] ${msg}`);
        });

        timeoutHandle = setTimeout(() => {
          processKilled = true;
          pythonProcess.kill("SIGKILL");
          cleanup();
          reject(
            new Error(
              "Analysis timed out after 60 seconds. The contract may be too complex or Slither may be unresponsive."
            )
          );
        }, config.processTimeoutMs);

        pythonProcess.on("close", (code) => {
          if (timeoutHandle) clearTimeout(timeoutHandle);
          cleanup();

          if (processKilled) return;

          if (code === 0) {
            try {
              const trimmed = stdout.trim();
              if (!trimmed) {
                return reject(new Error("Python engine returned empty output."));
              }
              const result: AnalysisReport = JSON.parse(trimmed);
              return resolve(result);
            } catch (parseError: any) {
              logger.error("Failed to parse JSON:", stdout.slice(0, 500));
              return reject(new Error(`Failed to parse analysis output: ${parseError.message}`));
            }
          } else {
            let errorMessage = "Analysis engine exited with an error.";
            try {
              const stderrTrimmed = stderr.trim();
              const lines = stderrTrimmed.split("\n");
              for (let i = lines.length - 1; i >= 0; i--) {
                const line = lines[i].trim();
                if (line.startsWith("{")) {
                  const errorObj = JSON.parse(line);
                  if (errorObj.message) {
                    errorMessage = errorObj.message;
                    break;
                  }
                }
              }
            } catch {
              if (stderr.trim()) {
                errorMessage = stderr.trim().slice(-300);
              }
            }
            return reject(new Error(errorMessage));
          }
        });

        pythonProcess.on("error", (err: any) => {
          if (timeoutHandle) clearTimeout(timeoutHandle);
          cleanup();

          if (err.code === "ENOENT") {
            return reject(new Error("Python 3 is not installed or not in PATH. Please install Python 3.10+."));
          }
          return reject(new Error(`Failed to start Python engine: ${err.message}`));
        });
      } catch (err: any) {
        cleanup();
        reject(new Error(`Failed to prepare analysis: ${err.message}`));
      }
    });
  }
}
