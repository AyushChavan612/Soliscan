#!/usr/bin/env python3
"""
SoliScan — LLM Client
Handles communication with Google's Gemini API for AI-enhanced vulnerability analysis.
Includes retry logic, JSON parsing, and graceful error handling.
"""

import json
import sys
import os
import time
import re

from prompt_builder import build_analysis_prompt


def debug_log(message):
    """Print debug messages to stderr."""
    print(f"[LLM Client] {message}", file=sys.stderr)


def clean_json_response(response_text):
    """
    Clean the LLM response to extract valid JSON.
    Handles cases where the model wraps JSON in markdown code fences.
    """
    text = response_text.strip()

    # Remove markdown json code fences if present
    if text.startswith("```json"):
        text = text[7:]
    elif text.startswith("```"):
        text = text[3:]

    if text.endswith("```"):
        text = text[:-3]

    text = text.strip()

    # Try to find JSON object in the response
    # Look for the first { and last }
    first_brace = text.find("{")
    last_brace = text.rfind("}")

    if first_brace != -1 and last_brace != -1 and last_brace > first_brace:
        text = text[first_brace:last_brace + 1]

    return text


def enhance_with_ai(source_code, slither_findings, max_retries=2):
    """
    Send the source code and Slither findings to Gemini for AI-enhanced analysis.

    Args:
        source_code: The raw Solidity source code
        slither_findings: List of finding dictionaries from Slither
        max_retries: Maximum number of retry attempts

    Returns:
        Dictionary with keys:
        - enhanced_vulnerabilities: List of enhanced vulnerability descriptions
        - secure_code: Full rewritten secure contract
        - ai_summary: Executive summary of security posture

    Raises:
        Exception if AI enhancement fails after all retries
    """
    try:
        from google import genai
        from google.genai import types
    except ImportError:
        debug_log("google-genai package is not installed.")
        raise ImportError(
            "google-genai is not installed. "
            "Install with: pip install google-genai"
        )

    api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not set.")

    # Configure the Gemini API
    client = genai.Client(api_key=api_key)

    # Build the prompt
    prompt = build_analysis_prompt(source_code, slither_findings)

    last_error = None

    for attempt in range(max_retries):
        try:
            if attempt > 0:
                debug_log(f"Retry attempt {attempt + 1}/{max_retries}...")
                time.sleep(2)  # Wait 2 seconds before retry (rate limit handling)

            debug_log(f"Sending request to Gemini (attempt {attempt + 1})...")

            # Generate content
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    temperature=0.2,
                    max_output_tokens=4096,
                )
            )

            # Extract the text response
            response_text = response.text

            if not response_text:
                debug_log("Gemini returned empty response.")
                last_error = Exception("Empty response from Gemini")
                continue

            # Clean and parse the JSON response
            cleaned = clean_json_response(response_text)

            try:
                result = json.loads(cleaned)
            except json.JSONDecodeError as e:
                debug_log(f"Failed to parse JSON on attempt {attempt + 1}: {e}")
                debug_log(f"Raw response: {response_text[:500]}")

                # On last retry, try a stricter prompt
                if attempt < max_retries - 1:
                    prompt = (
                        "Your previous response was not valid JSON. "
                        "Please respond with ONLY a raw JSON object, no markdown, no backticks, no extra text.\n\n"
                        + prompt
                    )
                last_error = e
                continue

            # Validate the response structure
            if "enhanced_vulnerabilities" not in result:
                result["enhanced_vulnerabilities"] = []
            if "secure_code" not in result:
                result["secure_code"] = ""
            if "ai_summary" not in result:
                result["ai_summary"] = "AI analysis completed."

            debug_log("Successfully parsed AI response.")
            return result

        except json.JSONDecodeError as e:
            last_error = e
            debug_log(f"JSON parse error: {e}")
            continue

        except Exception as e:
            last_error = e
            error_str = str(e).lower()

            # Check for rate limiting
            if "429" in error_str or "rate" in error_str or "quota" in error_str:
                debug_log(f"Rate limited. Waiting before retry...")
                if attempt < max_retries - 1:
                    time.sleep(2)
                    continue

            # Check for API key issues
            if "401" in error_str or "403" in error_str or "api key" in error_str:
                raise ValueError(f"Gemini API authentication failed: {e}")

            debug_log(f"Gemini API error: {e}")
            continue

    # All retries exhausted
    raise Exception(
        f"AI enhancement failed after {max_retries} attempts. Last error: {last_error}"
    )
