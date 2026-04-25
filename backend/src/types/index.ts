export interface AnalyzeRequest {
  code: string;
}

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

export interface AnalysisReport {
  status: "vulnerable" | "clean" | "error";
  total_issues: number;
  vulnerabilities: Vulnerability[];
  secure_code: string;
  ai_summary: string;
  message?: string;
  error?: string;
}
