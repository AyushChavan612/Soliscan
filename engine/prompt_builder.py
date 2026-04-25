#!/usr/bin/env python3
"""
SoliScan — Prompt Builder
Constructs structured prompts for the Gemini AI security audit.
"""


def build_analysis_prompt(source_code, slither_findings):
    """
    Build a structured prompt for the LLM security audit.

    Args:
        source_code: The raw Solidity source code
        slither_findings: List of finding dictionaries from Slither

    Returns:
        A formatted prompt string for the Gemini API
    """
    # Format Slither findings
    if slither_findings:
        findings_text = "\n".join(
            f"- [{f.get('impact', 'UNKNOWN')}] {f.get('check', 'unknown')}: {f.get('description', 'No description')}"
            for f in slither_findings
        )
    else:
        findings_text = "No vulnerabilities were detected by Slither static analysis."

    prompt = f"""You are a senior smart contract security auditor with expertise in Solidity.

I have run Slither static analysis on the following Solidity smart contract and found these vulnerabilities:

=== SLITHER FINDINGS ===
{findings_text}

=== SOLIDITY SOURCE CODE ===
```solidity
{source_code}
```

Your task:
1. For EACH vulnerability found by Slither, provide:
   - A plain-English explanation of why this is dangerous
   - The exact attack vector (how a hacker would exploit it step-by-step)
   - The real-world impact (what money/data could be stolen)

2. Rewrite the ENTIRE smart contract with ALL vulnerabilities fixed.
   Apply these best practices: use checks-effects-interactions pattern, use OpenZeppelin's ReentrancyGuard, use SafeMath or Solidity 0.8+ built-in overflow protection, add proper access control modifiers.

3. Write a 2-3 sentence executive summary of this contract's security posture.

Respond ONLY in this exact JSON format (no markdown, no extra text):
{{
  "enhanced_vulnerabilities": [
    {{
      "name": "...",
      "description": "...",
      "attack_vector": "...",
      "impact": "..."
    }}
  ],
  "secure_code": "// SPDX-License-Identifier: MIT\\npragma solidity ^0.8.20;\\n...",
  "ai_summary": "..."
}}"""

    return prompt
