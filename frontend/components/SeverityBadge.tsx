"use client";

import React from "react";

interface SeverityBadgeProps {
  severity: "HIGH" | "MEDIUM" | "LOW" | "INFORMATIONAL";
}

/**
 * Pill-shaped severity badge with color coding.
 * HIGH=red, MEDIUM=orange, LOW=yellow, INFORMATIONAL=gray.
 */
export default function SeverityBadge({ severity }: SeverityBadgeProps) {
  const badgeClass = {
    HIGH: "badge-high",
    MEDIUM: "badge-medium",
    LOW: "badge-low",
    INFORMATIONAL: "badge-informational",
  }[severity] || "badge-informational";

  const icon = {
    HIGH: "🔴",
    MEDIUM: "🟠",
    LOW: "🟡",
    INFORMATIONAL: "ℹ️",
  }[severity] || "ℹ️";

  return (
    <span className={`badge ${badgeClass}`} id={`severity-badge-${severity.toLowerCase()}`}>
      <span className="mr-1 text-[10px]">{icon}</span>
      {severity}
    </span>
  );
}
