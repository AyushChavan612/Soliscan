"use client";

import React from "react";
import { Shield, Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  /** Current loading phase message */
  statusText?: string;
}

/**
 * Animated loading spinner with progressive status messages.
 * Displayed during the analysis process.
 */
export default function LoadingSpinner({ statusText }: LoadingSpinnerProps) {
  return (
    <div
      className="flex flex-col items-center justify-center py-16 animate-float-in"
      id="loading-spinner"
    >
      {/* Animated shield with scan line */}
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full bg-accent-blue/10 animate-ping" />
        <div className="relative w-20 h-20 flex items-center justify-center rounded-full bg-card-bg border border-card-border">
          <Shield className="w-10 h-10 text-accent-blue animate-pulse" />
        </div>
        {/* Orbiting dot */}
        <div className="absolute inset-[-8px] animate-spin-slow">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-accent-cyan" />
        </div>
      </div>

      {/* Status text */}
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin text-accent-blue" />
        <span className="text-sm font-medium">{statusText || "Analyzing..."}</span>
      </div>

      {/* Progress bar shimmer */}
      <div className="mt-6 w-64 h-1 rounded-full bg-card-border overflow-hidden">
        <div className="h-full w-full animate-shimmer rounded-full bg-gradient-to-r from-transparent via-accent-blue/40 to-transparent bg-[length:200%_100%]" />
      </div>
    </div>
  );
}
