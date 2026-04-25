# 🛡️ SoliScan — AI-Driven Vulnerability Analyzer for Solidity Smart Contracts

![SoliScan Banner](https://img.shields.io/badge/SoliScan-v1.0-blue?style=for-the-badge&logo=ethereum)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js)
![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python)

SoliScan is a **production-ready web application** that allows blockchain developers to paste Solidity smart contract code into a beautiful web interface and receive a comprehensive security audit powered by **Slither static analysis** and **Gemini AI**.

> 📸 *Screenshot placeholder — run the app to see the stunning dark-theme security dashboard*

---

## ✨ Features

- 🔍 **Static Analysis** — Runs [Slither](https://github.com/crytic/slither) to detect 80+ vulnerability patterns
- 🤖 **AI Enhancement** — Uses Gemini 1.5 Flash to explain findings in plain English
- 🛠️ **Auto-Patching** — Generates a fully rewritten, secure version of your contract
- 📊 **Visual Reports** — Beautiful cards with severity badges, attack vectors, and impact analysis
- ✏️ **Monaco Editor** — VS Code-quality code editor with Solidity syntax highlighting
- ⚡ **Graceful Fallbacks** — Works with Slither-only, AI-only, or both combined

---

## 🏗️ Architecture

```
┌─────────────────┐     HTTP POST      ┌──────────────────┐     spawn      ┌──────────────────┐
│                 │   /api/analyze      │                  │   python3      │                  │
│   Next.js 14    │ ──────────────────► │   Express.js     │ ────────────►  │  Python Engine   │
│   Frontend      │                     │   Backend        │                │                  │
│   :3000         │ ◄────────────────── │   :5000          │ ◄──────────── │  - Slither       │
│                 │     JSON Report     │                  │   JSON stdout  │  - Gemini AI     │
└─────────────────┘                     └──────────────────┘               └──────────────────┘
```

---

## 📁 Folder Structure

```
soliscan/
├── frontend/                    ← Next.js 14 App (TypeScript + Tailwind)
│   ├── app/
│   │   ├── layout.tsx           ← Root layout with fonts & metadata
│   │   ├── page.tsx             ← Main two-column dashboard
│   │   └── globals.css          ← Dark theme design system
│   ├── components/
│   │   ├── CodeEditor.tsx       ← Monaco editor with Solidity support
│   │   ├── ReportCard.tsx       ← Vulnerability finding card
│   │   ├── SecureCodeViewer.tsx ← AI-patched code viewer
│   │   ├── SeverityBadge.tsx    ← HIGH/MEDIUM/LOW/INFO badges
│   │   └── LoadingSpinner.tsx   ← Animated loading states
│   └── lib/
│       └── api.ts               ← Typed Axios API client
│
├── backend/                     ← Express.js API server
│   └── src/
│       ├── index.js             ← Server entry point (port 5000)
│       ├── routes/analyze.js    ← POST /api/analyze endpoint
│       └── services/pythonBridge.js ← Python child process manager
│
├── engine/                      ← Python security analysis engine
│   ├── analyzer.py              ← Main orchestrator
│   ├── slither_runner.py        ← Slither subprocess wrapper
│   ├── llm_client.py            ← Gemini API integration
│   ├── prompt_builder.py        ← Structured audit prompt builder
│   └── requirements.txt         ← Python dependencies
│
├── sample_contracts/            ← Intentionally vulnerable test contracts
│   ├── vulnerable_reentrancy.sol
│   ├── vulnerable_overflow.sol
│   └── vulnerable_access_control.sol
│
└── README.md
```

---

## 📋 Prerequisites

| Tool         | Version  | Check Command          |
|-------------|----------|------------------------|
| Node.js     | 20+      | `node --version`       |
| npm         | 10+      | `npm --version`        |
| Python      | 3.10+    | `python3 --version`    |
| pip         | latest   | `pip3 --version`       |

---

## 🚀 One-Time Setup

### 1. Python Engine Dependencies

```bash
# Create and activate a Virtual Environment
python3 -m venv venv
source venv/bin/activate

# Install Python packages
pip install -r engine/requirements.txt

# Install and select the Solidity compiler
solc-select install 0.8.20
solc-select use 0.8.20
```

### 2. Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### 3. Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### 4. Configure API Keys

```bash
# Copy the example env file
cp engine/.env.example engine/.env

# Edit engine/.env and add your Gemini API key
# GEMINI_API_KEY=your_actual_key_here
```

### 🔑 How to Get a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key and paste it into `engine/.env`

---

## 🏃 How to Run

Open **2 terminal windows**:

### Terminal 1: Backend

```bash
cd backend
npm run dev
# → 🛡️ SoliScan Backend running on http://localhost:5000
```
*(Note: You do not need to activate the virtual environment here, as the backend is hardcoded to use the `venv` directly!)*

### Terminal 2: Frontend

```bash
cd frontend
npm run dev
# → ▲ Next.js 14 running on http://localhost:3000
```

> The Python engine is spawned automatically by the backend — no separate terminal needed.

---

## 🧪 How to Test

1. Open **http://localhost:3000** in your browser
2. The **VulnerableBank** reentrancy contract is pre-loaded in the editor
3. Click **"Analyze Contract"**
4. Watch the progressive loading animation
5. Review the vulnerability report with:
   - AI-generated explanations
   - Attack vector descriptions
   - Real-world impact analysis
6. Switch to the **"Secure Code"** tab to see the patched contract

---

## 🔍 Vulnerability Types Detected

SoliScan leverages Slither's comprehensive detector suite. Top detectors include:

| Detector | Severity | Description |
|----------|----------|-------------|
| `reentrancy-eth` | 🔴 HIGH | Reentrancy vulnerabilities with ETH transfers |
| `suicidal` | 🔴 HIGH | Unprotected selfdestruct calls |
| `arbitrary-send-eth` | 🔴 HIGH | Arbitrary ETH sends to user-controlled addresses |
| `unchecked-transfer` | 🟠 MEDIUM | Unchecked ERC20 transfer return values |
| `tx-origin` | 🟠 MEDIUM | Using tx.origin for authentication |

Plus 75+ additional detectors covering access control, integer overflow, shadowing, reentrancy patterns, and more.

---

## ⚠️ Error Handling

SoliScan handles all failure cases gracefully:

| Scenario | Behavior |
|----------|----------|
| Slither not installed | Falls back to AI-only analysis |
| Gemini API key missing | Returns Slither-only results |
| Gemini rate limited | Retries once after 2s, then returns Slither results |
| Invalid Solidity code | Returns compilation error with details |
| Empty code submitted | Frontend validation prevents submission |
| Python process hangs | Killed after 60 seconds with timeout error |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS v4 |
| Code Editor | Monaco Editor (@monaco-editor/react) |
| Icons | Lucide React |
| Backend | Express.js, Node.js 20+ |
| Process Bridge | Node.js child_process.spawn |
| Static Analysis | Slither (Python) |
| AI Enhancement | Google Gemini 1.5 Flash |
| Solidity Compiler | solc via solc-select |

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

---

<p align="center">
  Built with 🛡️ for the blockchain security community
</p>
