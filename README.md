# 🧠 Knowledge-Augmented Prompt System
## The ContextOps Platform for AI-Native Software Development

[![Status](https://img.shields.io/badge/Status-Production--Ready-emerald?style=for-the-badge)](https://github.com/your-username/context-lens)
[![MCP](https://img.shields.io/badge/MCP-Native-blueviolet?style=for-the-badge)](https://modelcontextprotocol.io)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

**Knowledge-Augmented Prompt System** (also known as *Context Lens*) is the missing link between your high-level intent and project-perfect code. It is a specialized **ContextOps** platform designed to sit between LLMs and your institutional knowledge, ensuring every AI-generated line of code follows your specific project standards.

---

## 🌪 The Problem: The "Intent-to-Code" Gap
Modern AI assistants (Cursor, Claude, Copilot) are brilliant at syntax but blind to your specific project context. They don't know your:
- **Architecture Specs**: Which patterns to follow?
- **UI/UX Guidelines**: Which design tokens to use?
- **Governance Rules**: What are your security protocols?

This gap causes "vibe-rot"—code that looks good but fails your internal standards.

## 🏮 The Solution: Context Engineering
Our platform allows you to index your project’s "truth" (BRDs, Figma specs, System Designs) and inject it dynamically into your AI prompts. It’s not just RAG; it’s **Lensing**.

---

## 🔌 The Main Thing: MCP Native Integration
We believe context belongs where you code. Our **Model Context Protocol (MCP)** server allows you to use your project knowledge directly inside **Claude Desktop, Cursor, and IDEs**.

### 1-Minute Setup
```bash
# Install dependencies
cd MCP && pip install -r requirements.txt

# Configure your assistant (e.g., claude_desktop_config.json)
{
  "mcpServers": {
    "context-lens": {
      "command": "python",
      "args": ["/absolute/path/to/MCP/mcp_server.py"],
      "env": { "API_BASE_URL": "http://localhost:8000/api/v1" }
    }
  }
}
```

### Direct Usage
Just ask: *"Enhance my prompt for project `[project-id]`: Implement a new user dashboard."*
The AI will fetch your specific UI/UX and Architecture guidelines to generate perfect, lensed code.

---

## ✨ Core Features

| Feature | Description |
| :--- | :--- |
| **Context Workspaces** | Isolated project environments. No data leakage between clients or products. |
| **RAG Playground** | Real-time verification of your "Lens". See the retrieval score and trace the source docs. |
| **Smart Taxonomy** | Categorize docs by Business, Architecture, or Governance for specialized retrieval. |
| **Serverless Vectors** | High-performance SQLite + NumPy similarity search. Zero-external infrastructure. |
| **Burn Analytics** | Monitor token usage and "Context Health" metrics per project. |

---

## 🏗 Technology Stack

- **Backend**: FastAPI (Python 3.11+) + SQLAlchemy
- **Intelligence**: OpenAI GPT-4o + LangChain
- **Frontend**: Vite + React + Vanilla CSS (Premium Glassmorphism)
- **Vectors**: NumPy-based Cosine Similarity (Fully Portable)
- **Protocol**: Model Context Protocol (MCP)

---

## 🚦 Getting Started

### 1. Prerequisites
- Python 3.11+ & Node.js 18+
- [OpenAI API Key](https://platform.openai.com/)

### 2. Backend Setup
```bash
cd API
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env # Add your OPENAI_API_KEY
uvicorn main:app --reload --port 8000
```

### 3. Frontend Setup
```bash
cd UI
npm install
npm run dev
```

### 4. Index Knowledge
1. Open `http://localhost:5173/projects`.
2. Create your first workspace and click **"Manage Context"**.
3. Upload your `.md`, `.pdf`, or `.txt` requirements.

---

## 🤝 For "Vibe Coders"
If you are building at lightspeed with AI, context is your only bottleneck. **Knowledge-Augmented Prompt System** ensures your "vibes" are backed by institutional truth. 

**Stop guessing. Start Lensing.**

---

*Built with ❤️ for the next generation of software development.*
