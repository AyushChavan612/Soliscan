#!/usr/bin/env python3
"""
SoliScan — Main Analysis Orchestrator
Accepts a Solidity file path via CLI, runs Slither analysis,
enhances findings with Gemini AI, and outputs a structured JSON report.
"""

import argparse
import json
import sys
import os
import traceback

# Add engine directory to path for local imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from slither_runner import run_slither
from llm_client import enhance_with_ai

# Load environment variables from engine/.env (optional dependency)
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))
except ImportError:
    pass  # python-dotenv not installed; env vars must be set externally


def debug_log(message):
    """Print debug messages to stderr so they don't pollute JSON stdout."""
    print(f"[SoliScan Engine] {message}", file=sys.stderr)


def build_report(source_code, slither_findings, ai_result=None):
    """
    Build the final JSON report combining Slither findings and AI enhancements.
    """
    vulnerabilities = []
    secure_code = ""
    ai_summary = ""

    if ai_result and "enhanced_vulnerabilities" in ai_result:
        # Merge Slither findings with AI enhancements
        enhanced = ai_result.get("enhanced_vulnerabilities", [])
        secure_code = ai_result.get("secure_code", "")
        ai_summary = ai_result.get("ai_summary", "")

        for idx, finding in enumerate(slither_findings):
            # Try to match AI enhancement by name
            ai_match = None
            for enh in enhanced:
                if enh.get("name", "").lower() in finding.get("check", "").lower() or \
                   finding.get("check", "").lower() in enh.get("name", "").lower():
                    ai_match = enh
                    break

            # If no match found by name, use by index
            if not ai_match and idx < len(enhanced):
                ai_match = enhanced[idx]

            vuln = {
                "id": f"VULN-{idx + 1:03d}",
                "name": ai_match.get("name", finding.get("check", "Unknown")) if ai_match else finding.get("check", "Unknown"),
                "severity": finding.get("impact", "MEDIUM").upper(),
                "vulnerable_line": finding.get("line_number", None),
                "vulnerable_code_snippet": finding.get("source_snippet", ""),
                "description": ai_match.get("description", finding.get("description", "")) if ai_match else finding.get("description", ""),
                "attack_vector": ai_match.get("attack_vector", "See Slither output for details.") if ai_match else "See Slither output for details.",
                "impact": ai_match.get("impact", "Potential security risk.") if ai_match else "Potential security risk.",
                "recommendation": finding.get("recommendation", "Review and fix this vulnerability.")
            }
            vulnerabilities.append(vuln)

        # Add any AI-found vulnerabilities not in Slither results
        if len(enhanced) > len(slither_findings):
            for idx in range(len(slither_findings), len(enhanced)):
                enh = enhanced[idx]
                vuln = {
                    "id": f"VULN-{len(vulnerabilities) + 1:03d}",
                    "name": enh.get("name", "AI-Detected Issue"),
                    "severity": "MEDIUM",
                    "vulnerable_line": None,
                    "vulnerable_code_snippet": "",
                    "description": enh.get("description", ""),
                    "attack_vector": enh.get("attack_vector", ""),
                    "impact": enh.get("impact", ""),
                    "recommendation": "Review and apply the AI-suggested fix."
                }
                vulnerabilities.append(vuln)
    else:
        # Slither-only results (no AI enhancement)
        for idx, finding in enumerate(slither_findings):
            vuln = {
                "id": f"VULN-{idx + 1:03d}",
                "name": finding.get("check", "Unknown Vulnerability"),
                "severity": finding.get("impact", "MEDIUM").upper(),
                "vulnerable_line": finding.get("line_number", None),
                "vulnerable_code_snippet": finding.get("source_snippet", ""),
                "description": finding.get("description", "No description available."),
                "attack_vector": "See Slither documentation for details on this detector.",
                "impact": "Potential security risk identified by static analysis.",
                "recommendation": finding.get("recommendation", "Review and fix this vulnerability.")
            }
            vulnerabilities.append(vuln)
        ai_summary = "AI enhancement was not available. Results are based on Slither static analysis only."

    total_issues = len(vulnerabilities)
    status = "vulnerable" if total_issues > 0 else "clean"

    if status == "clean":
        ai_summary = ai_summary or "No vulnerabilities were detected in this smart contract. The code appears to follow security best practices."
        secure_code = secure_code or source_code

    return {
        "status": status,
        "total_issues": total_issues,
        "vulnerabilities": vulnerabilities,
        "secure_code": secure_code,
        "ai_summary": ai_summary
    }


def main():
    parser = argparse.ArgumentParser(description="SoliScan — Solidity Vulnerability Analyzer")
    parser.add_argument("--file", required=True, help="Path to the Solidity file to analyze")
    args = parser.parse_args()

    filepath = args.file

    if not os.path.exists(filepath):
        error_report = {
            "status": "error",
            "message": f"File not found: {filepath}"
        }
        print(json.dumps(error_report), file=sys.stderr)
        sys.exit(1)

    try:
        # Read the source code
        with open(filepath, "r", encoding="utf-8") as f:
            source_code = f.read()

        if not source_code.strip():
            error_report = {
                "status": "error",
                "message": "Empty Solidity file provided."
            }
            print(json.dumps(error_report), file=sys.stderr)
            sys.exit(1)

        debug_log("Starting Slither analysis...")

        # Step 1: Run Slither static analysis
        slither_findings = run_slither(filepath)
        debug_log(f"Slither found {len(slither_findings)} issue(s).")

        # Step 2: Enhance with AI if findings exist or for general analysis
        ai_result = None
        gemini_key = os.environ.get("GEMINI_API_KEY", "")

        if gemini_key:
            try:
                debug_log("Sending to Gemini AI for enhancement...")
                ai_result = enhance_with_ai(source_code, slither_findings)
                debug_log("AI enhancement complete.")
            except Exception as e:
                debug_log(f"AI enhancement failed: {str(e)}")
                ai_result = None
        else:
            debug_log("GEMINI_API_KEY not set. Skipping AI enhancement.")

        # Step 3: Build and output the final report
        report = build_report(source_code, slither_findings, ai_result)

        # Output ONLY valid JSON to stdout
        print(json.dumps(report, indent=2))
        sys.exit(0)

    except Exception as e:
        debug_log(f"Fatal error: {traceback.format_exc()}")
        error_report = {
            "status": "error",
            "message": f"Analysis failed: {str(e)}"
        }
        print(json.dumps(error_report), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
