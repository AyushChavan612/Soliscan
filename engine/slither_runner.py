#!/usr/bin/env python3
"""
SoliScan — Slither Runner
Runs Slither static analysis on a Solidity file and parses the JSON output.
Handles pragma version detection and solc-select integration.
"""

import subprocess
import json
import re
import sys
import os


def debug_log(message):
    """Print debug messages to stderr."""
    print(f"[Slither Runner] {message}", file=sys.stderr)


def detect_pragma_version(filepath):
    """
    Auto-detect the Solidity pragma version from the source file.
    Returns the version string (e.g., '0.8.20') or None.
    """
    try:
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()

        # Match patterns like: pragma solidity ^0.8.20; or >=0.8.0 <0.9.0;
        patterns = [
            r"pragma\s+solidity\s+[\^~>=<]*\s*(\d+\.\d+\.\d+)",
            r"pragma\s+solidity\s+[\^~>=<]*\s*(\d+\.\d+\.\d+)\s*;",
        ]

        for pattern in patterns:
            match = re.search(pattern, content)
            if match:
                return match.group(1)

        return None
    except Exception as e:
        debug_log(f"Failed to detect pragma version: {e}")
        return None


def set_solc_version(version):
    """
    Use solc-select to set the active Solidity compiler version.
    Installs the version if not already installed.
    """
    try:
        # Try to use the version
        result = subprocess.run(
            ["solc-select", "use", version],
            capture_output=True,
            text=True,
            timeout=30
        )

        if result.returncode != 0:
            # Version might not be installed, try installing it
            debug_log(f"Installing solc {version}...")
            install_result = subprocess.run(
                ["solc-select", "install", version],
                capture_output=True,
                text=True,
                timeout=120
            )

            if install_result.returncode == 0:
                # Now use it
                subprocess.run(
                    ["solc-select", "use", version],
                    capture_output=True,
                    text=True,
                    timeout=30
                )
                debug_log(f"Installed and selected solc {version}")
            else:
                debug_log(f"Failed to install solc {version}: {install_result.stderr}")
        else:
            debug_log(f"Using solc {version}")

    except FileNotFoundError:
        debug_log("solc-select is not installed. Skipping version selection.")
    except subprocess.TimeoutExpired:
        debug_log("solc-select timed out.")
    except Exception as e:
        debug_log(f"Error setting solc version: {e}")


def run_slither(filepath):
    """
    Run Slither static analysis on the given Solidity file.

    Args:
        filepath: Path to the .sol file

    Returns:
        List of finding dictionaries with keys:
        - check: vulnerability type name
        - impact: severity level (High/Medium/Low/Informational)
        - description: human-readable description
        - line_number: source line number (if available)
        - source_snippet: relevant code snippet
        - recommendation: suggested fix
    """
    findings = []

    # Auto-detect and set the Solidity compiler version
    pragma_version = detect_pragma_version(filepath)
    if pragma_version:
        set_solc_version(pragma_version)
    else:
        debug_log("Could not detect pragma version. Using default solc.")

    try:
        # Run Slither with JSON output to stdout
        result = subprocess.run(
            ["slither", filepath, "--json", "-"],
            capture_output=True,
            text=True,
            timeout=60
        )

        # Slither outputs JSON to stdout even on non-zero exit codes
        stdout_output = result.stdout.strip()

        if not stdout_output:
            debug_log("Slither produced no output.")
            if result.stderr:
                debug_log(f"Slither stderr: {result.stderr[:500]}")

                # Check for compilation errors
                if "Compilation" in result.stderr or "Error" in result.stderr:
                    return [{
                        "check": "compilation-error",
                        "impact": "High",
                        "description": f"Solidity compilation failed: {result.stderr[:300]}",
                        "line_number": None,
                        "source_snippet": "",
                        "recommendation": "Fix the compilation errors in your Solidity code."
                    }]

            return findings

        # Parse the JSON output
        try:
            slither_output = json.loads(stdout_output)
        except json.JSONDecodeError:
            debug_log("Failed to parse Slither JSON output.")
            debug_log(f"Raw output: {stdout_output[:500]}")
            return findings

        # Extract detector results
        detectors = slither_output.get("results", {}).get("detectors", [])

        for detector in detectors:
            check = detector.get("check", "unknown")
            impact = detector.get("impact", "Informational")
            confidence = detector.get("confidence", "Low")
            description = detector.get("description", "No description available.")

            # Extract line numbers from source mapping
            line_number = None
            source_snippet = ""
            elements = detector.get("elements", [])

            if elements:
                first_element = elements[0]
                source_mapping = first_element.get("source_mapping", {})
                lines = source_mapping.get("lines", [])
                if lines:
                    line_number = lines[0]

                # Try to get the source snippet
                name = first_element.get("name", "")
                type_elem = first_element.get("type", "")
                if name:
                    source_snippet = f"{type_elem}: {name}" if type_elem else name

            # Determine recommendation based on check type
            recommendation = get_recommendation(check)

            finding = {
                "check": check,
                "impact": impact.upper() if impact else "INFORMATIONAL",
                "confidence": confidence,
                "description": description.strip(),
                "line_number": line_number,
                "source_snippet": source_snippet,
                "recommendation": recommendation
            }
            findings.append(finding)

        debug_log(f"Parsed {len(findings)} findings from Slither.")

    except FileNotFoundError:
        debug_log("Slither is not installed. Returning mock warning.")
        findings.append({
            "check": "slither-not-installed",
            "impact": "INFORMATIONAL",
            "description": (
                "Slither static analyzer is not installed. "
                "Install it with: pip install slither-analyzer. "
                "Falling back to AI-only analysis."
            ),
            "line_number": None,
            "source_snippet": "",
            "recommendation": "Install Slither for comprehensive static analysis: pip install slither-analyzer"
        })

    except subprocess.TimeoutExpired:
        debug_log("Slither analysis timed out after 60 seconds.")
        findings.append({
            "check": "analysis-timeout",
            "impact": "INFORMATIONAL",
            "description": "Slither analysis timed out after 60 seconds. The contract may be too complex.",
            "line_number": None,
            "source_snippet": "",
            "recommendation": "Try simplifying the contract or increasing the timeout."
        })

    except Exception as e:
        debug_log(f"Unexpected error running Slither: {e}")
        findings.append({
            "check": "slither-error",
            "impact": "INFORMATIONAL",
            "description": f"Slither encountered an error: {str(e)}",
            "line_number": None,
            "source_snippet": "",
            "recommendation": "Check Slither installation and Solidity file syntax."
        })

    return findings


def get_recommendation(check_name):
    """Return a recommendation based on the Slither detector check name."""
    recommendations = {
        "reentrancy-eth": "Use the Checks-Effects-Interactions pattern and OpenZeppelin's ReentrancyGuard.",
        "reentrancy-no-eth": "Use the Checks-Effects-Interactions pattern to prevent reentrancy.",
        "reentrancy-benign": "Apply the Checks-Effects-Interactions pattern as a best practice.",
        "reentrancy-events": "Emit events before external calls to ensure correct ordering.",
        "arbitrary-send-eth": "Restrict ETH transfer targets and add proper access control.",
        "controlled-delegatecall": "Avoid delegatecall with user-controlled targets.",
        "suicidal": "Add access control (onlyOwner modifier) to selfdestruct calls.",
        "unprotected-upgrade": "Add proper authorization checks to upgrade functions.",
        "unchecked-transfer": "Always check return values of ERC20 transfer/transferFrom calls.",
        "reentrancy-unlimited-gas": "Limit gas forwarded in external calls.",
        "shadowing-state": "Rename variables to avoid shadowing parent contract state variables.",
        "shadowing-local": "Rename local variables to avoid shadowing state variables.",
        "uninitialized-state": "Initialize all state variables in the constructor.",
        "uninitialized-local": "Initialize all local variables before use.",
        "unused-return": "Check and handle return values from external calls.",
        "tx-origin": "Use msg.sender instead of tx.origin for authentication.",
        "locked-ether": "Add a withdraw function to prevent permanently locked ETH.",
        "incorrect-equality": "Use >= or <= instead of == for balance checks.",
        "low-level-calls": "Use high-level Solidity calls instead of low-level call/delegatecall.",
        "naming-convention": "Follow Solidity naming conventions (camelCase for functions, PascalCase for contracts).",
        "pragma": "Pin the Solidity pragma to a specific version.",
        "solc-version": "Use a recent stable Solidity version (0.8.20+)."
    }
    return recommendations.get(check_name, "Review this finding and apply appropriate security best practices.")
