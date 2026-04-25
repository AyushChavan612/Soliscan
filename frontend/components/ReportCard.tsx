"use client";

import React, { useState } from "react";
import { ChevronDown, AlertTriangle, Crosshair, Zap } from "lucide-react";
import SeverityBadge from "./SeverityBadge";
import type { Vulnerability } from "../lib/api";

interface ReportCardProps {
  vulnerability: Vulnerability;
  index: number;
}

/**
 * Displays a single vulnerability finding as a card with
 * severity-colored left border and expandable accordion sections.
 */
export default function ReportCard({ vulnerability, index }: ReportCardProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const borderColor = {
    HIGH: "border-l-red-500",
    MEDIUM: "border-l-orange-500",
    LOW: "border-l-yellow-500",
    INFORMATIONAL: "border-l-gray-500",
  }[vulnerability.severity] || "border-l-gray-500";

  const sections = [
    {
      key: "description",
      label: "What is it?",
      icon: <AlertTriangle className="w-4 h-4" />,
      content: vulnerability.description,
    },
    {
      key: "attack_vector",
      label: "How would it be attacked?",
      icon: <Crosshair className="w-4 h-4" />,
      content: vulnerability.attack_vector,
    },
    {
      key: "impact",
      label: "What's the impact?",
      icon: <Zap className="w-4 h-4" />,
      content: vulnerability.impact,
    },
  ];

  return (
    <div
      className={`glass-card glass-card-hover border-l-4 ${borderColor} animate-float-in`}
      style={{ animationDelay: `${index * 100}ms` }}
      id={`report-card-${vulnerability.id}`}
    >
      {/* Header */}
      <div className="px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <SeverityBadge severity={vulnerability.severity} />
          <h3 className="text-[15px] font-semibold text-foreground">
            {vulnerability.name}
          </h3>
        </div>
        <span className="text-xs text-muted font-mono">{vulnerability.id}</span>
      </div>

      {/* Vulnerable code snippet */}
      {vulnerability.vulnerable_code_snippet && (
        <div className="mx-5 mb-3 px-3 py-2 rounded-lg bg-red-500/5 border border-red-500/10">
          <code className="text-xs text-red-400 font-mono break-all">
            {vulnerability.vulnerable_code_snippet}
          </code>
          {vulnerability.vulnerable_line && (
            <span className="ml-2 text-[10px] text-muted">
              Line {vulnerability.vulnerable_line}
            </span>
          )}
        </div>
      )}

      {/* Accordion sections */}
      <div className="border-t border-card-border">
        {sections.map((section) => (
          <div key={section.key} className="border-b border-card-border last:border-b-0">
            <button
              className="w-full px-5 py-3 flex items-center justify-between text-sm text-muted-foreground hover:text-foreground hover:bg-white/[0.02] transition-colors"
              onClick={() => toggleSection(section.key)}
              id={`accordion-${vulnerability.id}-${section.key}`}
            >
              <div className="flex items-center gap-2">
                {section.icon}
                <span className="font-medium">{section.label}</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  openSections[section.key] ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`accordion-content px-5 ${
                openSections[section.key] ? "open" : ""
              }`}
            >
              <p className="text-sm text-muted-foreground leading-relaxed pl-6">
                {section.content}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Footer with recommendation */}
      <div className="px-5 py-3 bg-white/[0.01] border-t border-card-border">
        <p className="text-xs text-muted">
          <span className="font-semibold text-accent-cyan">Recommendation:</span>{" "}
          {vulnerability.recommendation}
        </p>
      </div>
    </div>
  );
}
