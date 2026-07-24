# Insight Observer (React + Vite) - Homework 1

An AI-powered multimodal web application built for the **Generative AI and Social Media (Summer 2026)** course. 

The **Insight Observer** tracks a user's facial reactions via webcam while watching a YouTube video, conducts an interactive post-video interview (referencing timestamped facial micro-expressions), and synthesizes a final multimodal sentiment report using model `gpt-5.6-luna`.

---

## 🛠️ Stack & Architecture
- **Framework**: React + Vite (JavaScript)
- **Styling**: Modern Vanilla CSS Glassmorphism Design System (`src/index.css`)
- **AI Model**: `const MODEL = 'gpt-5.6-luna'` (OpenAI API)
- **Icons**: `lucide-react`

---

## 🚀 Getting Started & Local Setup

### 1. Prerequisites
Ensure you have **Node.js** (v18+) installed.

### 2. Installation
Clone or download the repository, open a terminal in the project root, and install dependencies:
```bash
npm install
```

### 3. Environment Variables Setup
Create a `.env` file in the root directory (this file is excluded from Git via `.gitignore`):
```bash
touch .env
```

Add your OpenAI API Key to `.env`:
```env
VITE_OPENAI_API_KEY=sk-proj-your_openai_api_key_here
```
*(A template is available in `.env.example`)*

### 4. Run Development Server
Start the local Vite development server:
```bash
npm run dev
```
Open your browser and navigate to: `http://localhost:5173`

---

## 📁 Repository Structure

```text
insight-observer/
├── package.json          # Project manifest & dependencies
├── vite.config.js        # Vite build configuration
├── index.html            # Main HTML shell & Google Fonts
├── README.md             # Project documentation & setup instructions
├── .gitignore            # Excludes node_modules, .env, and local secrets
├── src/
│   ├── main.jsx          # App entrypoint
│   ├── App.jsx           # Master 4-stage layout manager
│   ├── index.css         # Dark-mode glassmorphism design system
│   ├── services/
│   │   ├── youtube.js    # YouTube URL metadata & transcript extraction
│   │   └── ai.js         # OpenAI API service (gpt-5.6-luna)
│   └── components/
│       ├── WebcamSampler.jsx # Webcam reaction sampling (max 20 frames)
│       ├── Chatbot.jsx       # Post-video AI interviewer component
│       └── ReportView.jsx    # Final sentiment report viewer
└── ai_grading/           # AI Autograder directory
    ├── video_metadata.json   # Extracted metadata for test video run
    ├── visual_evaluation.txt # Visual evaluation text output (gpt-5.6-luna)
    ├── final_prompt.txt      # Exact synthesis prompt sent to model
    └── final_report.txt      # Final synthesis report output
```

---

## 🧪 Test Video
Test the application using the official trailer for *The Odyssey*:
`https://www.youtube.com/watch?v=Mzw2ttJD2qQ`

---

## 🔒 Security
No API keys or credentials are committed to this repository. All secret keys are read strictly from local environment variables via `import.meta.env.VITE_OPENAI_API_KEY`.
