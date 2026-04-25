"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Shield,
  Search,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  FileCode2,
  Lock,
  Info,
} from "lucide-react";
import CodeEditor, { DEFAULT_CONTRACT } from "../components/CodeEditor";
import ReportCard from "../components/ReportCard";
import SecureCodeViewer from "../components/SecureCodeViewer";
import LoadingSpinner from "../components/LoadingSpinner";
import { analyzeContract, AnalysisReport } from "../lib/api";

/**
 * Loading phase messages — simulates progress for better UX.
 */
const LOADING_PHASES = [
  { message: "Initializing Slither...", duration: 1200 },
  { message: "Running static analysis...", duration: 2500 },
  { message: "Scanning for reentrancy patterns...", duration: 2000 },
  { message: "Consulting AI auditor...", duration: 3000 },
  { message: "Generating secure contract...", duration: 2000 },
];

export default function DashboardPage() {
  const [code, setCode] = useState(DEFAULT_CONTRACT);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"vulnerabilities" | "secure_code">(
    "vulnerabilities"
  );

  /**
   * Simulate progressive loading phases for better user experience.
   * The actual analysis continues in the background.
   */
  const runLoadingAnimation = useCallback(() => {
    let phaseIndex = 0;
    setLoadingPhase(LOADING_PHASES[0].message);

    const advancePhase = () => {
      phaseIndex++;
      if (phaseIndex < LOADING_PHASES.length) {
        setLoadingPhase(LOADING_PHASES[phaseIndex].message);
        setTimeout(advancePhase, LOADING_PHASES[phaseIndex].duration);
      }
    };

    setTimeout(advancePhase, LOADING_PHASES[0].duration);
  }, []);

  /**
   * Handle the "Analyze Contract" button click.
   */
  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Please paste some Solidity code to analyze.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setReport(null);
    setActiveTab("vulnerabilities");

    // Start the loading animation
    runLoadingAnimation();

    try {
      const result = await analyzeContract(code);

      if (result.status === "error") {
        setError(result.message || result.error || "Analysis failed");
      } else {
        setReport(result);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred"
      );
    } finally {
      setIsLoading(false);
      setLoadingPhase("");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ─── Top Navbar ─── */}
      <header className="sticky top-0 z-50 border-b border-card-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-blue to-accent-cyan flex items-center justify-center shadow-lg shadow-accent-blue/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight" id="app-logo">
                Soli<span className="text-accent-blue">Scan</span>
              </h1>
              <p className="text-[10px] text-muted tracking-widest uppercase">
                Smart Contract Security
              </p>
            </div>
          </div>

          {/* Tagline */}
          <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="w-4 h-4" />
            <span>AI-Driven Vulnerability Analyzer for Solidity</span>
          </div>
        </div>
      </header>

      {/* ─── Main Content ─── */}
      <main className="flex-1 max-w-[1600px] mx-auto w-full px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
          {/* ─── LEFT COLUMN: Code Editor ─── */}
          <div className="flex flex-col gap-4">
            {/* Section header */}
            <div className="flex items-center gap-2">
              <FileCode2 className="w-5 h-5 text-accent-blue" />
              <h2 className="text-base font-semibold">Paste Your Contract</h2>
            </div>

            {/* Monaco Editor */}
            <CodeEditor value={code} onChange={setCode} />

            {/* Analyze button */}
            <button
              onClick={handleAnalyze}
              disabled={isLoading || !code.trim()}
              className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
              id="analyze-button"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Analyze Contract
                </>
              )}
            </button>

            {/* Disclaimer */}
            <p className="text-[11px] text-muted text-center flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" />
              Code is not stored. Analysis runs locally.
            </p>
          </div>

          {/* ─── RIGHT COLUMN: Report Panel ─── */}
          <div className="flex flex-col gap-4 min-h-[600px]">
            {/* Error State */}
            {error && (
              <div
                className="glass-card p-4 border-l-4 border-l-red-500 animate-float-in"
                id="error-banner"
              >
                <div className="flex items-center gap-2 text-red-400 mb-1">
                  <AlertTriangle className="w-5 h-5" />
                  <span className="font-semibold text-sm">Analysis Error</span>
                </div>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
            )}

            {/* Loading State */}
            {isLoading && <LoadingSpinner statusText={loadingPhase} />}

            {/* Empty State */}
            {!isLoading && !report && !error && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-20 animate-float-in">
                <div className="w-24 h-24 rounded-2xl bg-card-bg border border-card-border flex items-center justify-center mb-6">
                  <ShieldAlert className="w-12 h-12 text-card-border" />
                </div>
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                  Your security report will appear here
                </h3>
                <p className="text-sm text-muted max-w-[300px]">
                  Paste a Solidity smart contract on the left and click
                  &quot;Analyze Contract&quot; to get started.
                </p>
              </div>
            )}

            {/* Report Results */}
            {!isLoading && report && (
              <div className="flex flex-col gap-4 animate-float-in">
                {/* AI Summary Card */}
                {report.ai_summary && (
                  <div
                    className="glass-card p-4 bg-accent-blue/5 border-accent-blue/20"
                    id="ai-summary-card"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Info className="w-4 h-4 text-accent-blue" />
                      <span className="text-xs font-semibold text-accent-blue uppercase tracking-wider">
                        AI Security Summary
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground italic leading-relaxed">
                      {report.ai_summary}
                    </p>
                  </div>
                )}

                {/* Status Banner */}
                {report.status === "vulnerable" ? (
                  <div
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20"
                    id="status-banner-vulnerable"
                  >
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <span className="text-sm font-semibold text-red-400">
                      ⚠ {report.total_issues} Vulnerabilit
                      {report.total_issues === 1 ? "y" : "ies"} Found
                    </span>
                  </div>
                ) : (
                  <div
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/20"
                    id="status-banner-clean"
                  >
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                    <span className="text-sm font-semibold text-green-400">
                      ✓ Contract Secure
                    </span>
                  </div>
                )}

                {/* Tabs */}
                <div className="flex border-b border-card-border">
                  <button
                    className={`tab-button ${
                      activeTab === "vulnerabilities" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("vulnerabilities")}
                    id="tab-vulnerabilities"
                  >
                    <span className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      Vulnerabilities
                      {report.total_issues > 0 && (
                        <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400">
                          {report.total_issues}
                        </span>
                      )}
                    </span>
                  </button>
                  <button
                    className={`tab-button ${
                      activeTab === "secure_code" ? "active" : ""
                    }`}
                    onClick={() => setActiveTab("secure_code")}
                    id="tab-secure-code"
                  >
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Secure Code
                    </span>
                  </button>
                </div>

                {/* Tab Content */}
                {activeTab === "vulnerabilities" && (
                  <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto pr-1">
                    {report.vulnerabilities.length > 0 ? (
                      report.vulnerabilities.map((vuln, index) => (
                        <ReportCard
                          key={vuln.id}
                          vulnerability={vuln}
                          index={index}
                        />
                      ))
                    ) : (
                      <div className="text-center py-12 text-muted-foreground text-sm">
                        No vulnerabilities detected. Your contract looks good!
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "secure_code" && report.secure_code && (
                  <SecureCodeViewer code={report.secure_code} />
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ─── Footer ─── */}
      <footer className="border-t border-card-border py-4 mt-auto">
        <div className="max-w-[1600px] mx-auto px-6 flex items-center justify-between text-[11px] text-muted">
          <span>
            SoliScan v1.0 — Powered by Slither & Gemini AI
          </span>
          <span>Built for blockchain security research</span>
        </div>
      </footer>
    </div>
  );
}
