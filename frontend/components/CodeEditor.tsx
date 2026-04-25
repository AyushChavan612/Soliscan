"use client";

import React from "react";
import dynamic from "next/dynamic";

// Dynamically import Monaco Editor — it doesn't support SSR
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-[500px] bg-card-bg rounded-lg flex items-center justify-center">
      <span className="text-muted text-sm">Loading editor...</span>
    </div>
  ),
});

/**
 * Pre-filled vulnerable reentrancy contract for the demo.
 * Loaded as the default value in the Monaco editor.
 */
const DEFAULT_CONTRACT = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VulnerableBank
 * @notice This contract has a classic reentrancy vulnerability.
 *         Use SoliScan to detect and fix it!
 */
contract VulnerableBank {
    mapping(address => uint256) public balances;

    event Deposit(address indexed user, uint256 amount);
    event Withdrawal(address indexed user, uint256 amount);

    function deposit() public payable {
        require(msg.value > 0, "Deposit must be greater than 0");
        balances[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw() public {
        uint256 amount = balances[msg.sender];
        require(amount > 0, "Insufficient balance");

        // VULNERABLE: reentrancy bug — external call before state update
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");

        // State update happens AFTER the external call (too late!)
        balances[msg.sender] = 0;

        emit Withdrawal(msg.sender, amount);
    }

    function getContractBalance() public view returns (uint256) {
        return address(this).balance;
    }
}`;

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
}

/**
 * Monaco Editor wrapper configured for Solidity editing.
 * Uses dynamic import with SSR disabled.
 */
export default function CodeEditor({ value, onChange }: CodeEditorProps) {
  return (
    <div className="monaco-container" id="code-editor-container">
      <MonacoEditor
        height="500px"
        defaultLanguage="sol"
        language="sol"
        value={value}
        theme="vs-dark"
        onChange={(val) => onChange(val || "")}
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
          padding: { top: 12 },
          automaticLayout: true,
          bracketPairColorization: { enabled: true },
          suggest: {
            showKeywords: true,
          },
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
  );
}

export { DEFAULT_CONTRACT };
