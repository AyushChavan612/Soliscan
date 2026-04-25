import axios, { AxiosError } from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

/**
 * Shape of a single vulnerability in the analysis report.
 */
export interface Vulnerability {
  id: string;
  name: string;
  severity: "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL";
  vulnerable_line: number | null;
  vulnerable_code_snippet: string;
  description: string;
  attack_vector: string;
  impact: string;
  recommendation: string;
}

/**
 * Shape of the full analysis report returned by the backend.
 */
export interface AnalysisReport {
  status: "vulnerable" | "clean" | "error";
  total_issues: number;
  vulnerabilities: Vulnerability[];
  secure_code: string;
  ai_summary: string;
  message?: string;
  error?: string;
}

/**
 * Send Solidity code to the backend for analysis.
 *
 * @param code - The raw Solidity source code to analyze
 * @returns The structured analysis report
 * @throws Error with a descriptive message if the request fails
 */
export async function analyzeContract(code: string): Promise<AnalysisReport> {
  try {
    const response = await axios.post<AnalysisReport>(
      `${API_BASE_URL}/api/analyze`,
      { code },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 120000, // 2 minutes — the analysis can take a while
      }
    );

    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) {
      // Server responded with an error status
      if (error.response) {
        const data = error.response.data as Record<string, string>;
        const message =
          data?.error ||
          data?.message ||
          `Server error: ${error.response.status}`;
        throw new Error(message);
      }

      // Request was made but no response received
      if (error.request) {
        throw new Error(
          "Cannot reach the SoliScan backend. Please ensure the server is running on port 5000."
        );
      }
    }

    // Something else went wrong
    throw new Error(
      `Analysis request failed: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
