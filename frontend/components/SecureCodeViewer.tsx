"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { Check, Copy, ShieldCheck } from "lucide-react";

// Dynamically import Monaco Editor — it doesn't support SSR
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] bg-card-bg rounded-lg flex items-center justify-center">
      <span className="text-muted text-sm">Loading editor...</span>
    </div>
  ),
});

interface SecureCodeViewerProps {
  code: string;
}

/**
 * Read-only Monaco editor showing the AI-patched secure contract
 * with a green header bar and copy button.
 */
export default function SecureCodeViewer({ code }: SecureCodeViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback to textarea trick for browsers without clipboard API
      const textarea = document.createElement("textarea");
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="glass-card overflow-hidden animate-float-in" id="secure-code-viewer">
      {/* Green header bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-green-500/10 border-b border-green-500/20">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-green-400" />
          <span className="text-sm font-semibold text-green-400">
            ✓ AI-Patched Secure Contract
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 transition-all"
          id="copy-code-button"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied!
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Code
            </>
          )}
        </button>
      </div>

      {/* Read-only Monaco editor */}
      <div className="h-[500px]">
        <MonacoEditor
          height="500px"
          defaultLanguage="sol"
          language="sol"
          value={code}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            wordWrap: "on",
            padding: { top: 12 },
            renderLineHighlight: "none",
            domReadOnly: true,
          }}
          beforeMount={(monaco) => {
            // Register Solidity language if not already registered
            if (
              !monaco.languages
                .getLanguages()
                .some((lang: { id: string }) => lang.id === "sol")
            ) {
              monaco.languages.register({ id: "sol" });
              monaco.languages.setMonarchTokensProvider("sol", {
                keywords: [
                  "pragma",
                  "solidity",
                  "contract",
                  "interface",
                  "library",
                  "function",
                  "modifier",
                  "event",
                  "struct",
                  "enum",
                  "mapping",
                  "address",
                  "uint256",
                  "uint8",
                  "int256",
                  "bool",
                  "string",
                  "bytes",
                  "bytes32",
                  "public",
                  "private",
                  "internal",
                  "external",
                  "view",
                  "pure",
                  "payable",
                  "returns",
                  "return",
                  "if",
                  "else",
                  "for",
                  "while",
                  "do",
                  "require",
                  "assert",
                  "revert",
                  "emit",
                  "import",
                  "using",
                  "is",
                  "new",
                  "delete",
                  "msg",
                  "block",
                  "tx",
                  "this",
                  "super",
                  "selfdestruct",
                  "memory",
                  "storage",
                  "calldata",
                  "constructor",
                  "receive",
                  "fallback",
                  "virtual",
                  "override",
                  "abstract",
                  "immutable",
                  "constant",
                  "indexed",
                  "anonymous",
                ],
                operators: [
                  "=",
                  ">",
                  "<",
                  "!",
                  "~",
                  "?",
                  ":",
                  "==",
                  "<=",
                  ">=",
                  "!=",
                  "&&",
                  "||",
                  "++",
                  "--",
                  "+",
                  "-",
                  "*",
                  "/",
                  "&",
                  "|",
                  "^",
                  "%",
                  "<<",
                  ">>",
                  "+=",
                  "-=",
                  "*=",
                  "/=",
                ],
                tokenizer: {
                  root: [
                    [/\/\/.*$/, "comment"],
                    [/\/\*/, "comment", "@comment"],
                    [
                      /[a-zA-Z_]\w*/,
                      {
                        cases: {
                          "@keywords": "keyword",
                          "@default": "identifier",
                        },
                      },
                    ],
                    [/[{}()\[\]]/, "@brackets"],
                    [/0x[0-9a-fA-F]+/, "number.hex"],
                    [/\d+/, "number"],
                    [/"([^"\\]|\\.)*$/, "string.invalid"],
                    [/"/, "string", "@string"],
                  ],
                  comment: [
                    [/[^\/*]+/, "comment"],
                    [/\*\//, "comment", "@pop"],
                    [/[\/*]/, "comment"],
                  ],
                  string: [
                    [/[^\\"]+/, "string"],
                    [/"/, "string", "@pop"],
                  ],
                },
              });
            }
          }}
        />
      </div>
    </div>
  );
}
