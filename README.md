# KANAKKU (கணக்கு / कणक्कु)
### Voice-First AI Consumer Protection & Service-Price Intelligence Platform for India
> **Speak up. Know the cost. Don’t get overcharged.**

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Frontend: React + Vite + TypeScript](https://img.shields.io/badge/Frontend-React_18_%7C_Vite_%7C_TypeScript-blue)](https://vitejs.dev)
[![Backend: FastAPI](https://img.shields.io/badge/Backend-FastAPI-teal)](https://fastapi.tiangolo.com)
[![Database: SQLite + Async SQLAlchemy](https://img.shields.io/badge/Database-SQLite_%7C_SQLAlchemy_Async-lightgrey)](https://www.sqlalchemy.org)
[![Tested: 100% Passing](https://img.shields.io/badge/Tests-10%2F10_Passing-brightgreen)](backend/tests)

---

## 1. Problem Statement & Mission

Millions of Indian households hire local plumbers, electricians, mechanics, and appliance technicians. Transactions are almost entirely verbal, quotes lack itemized transparency, and customers frequently pay inflated rates because they lack technical domain knowledge to question repairs.

**KANAKKU** is an intelligent, voice-first consumer advocate designed specifically for Indian consumers. Customers speak naturally in their regional language or mixed speech (code-switching like Tamil + English or Hindi + English), understand whether the suggested repair is truly necessary, and compare quotes against verified Indian market benchmarks before locking in verbal agreements.

---

## 2. Key Features

- **Voice-First Natural Interaction**:
  - Continuous speech-to-text with support for **English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Malayalam (മലയാളം), and Kannada (ಕನ್ನಡ)**.
  - Handles real Indian code-switching (e.g. *"Anna, kitchen sink pipe leak aagudhu. Plumber vandhu full pipe change pannanum nu solraaru. ₹2,500 kekkuraaru. Is that reasonable?"*).
  - Live audio volume visualizer with real-time waveform reactions.
  - Text-to-speech audio player to listen to analysis reports aloud.

- **Intelligent Information Extraction**:
  - Automatically identifies service category (Plumbing, Electrical, AC/Refrigeration, Washing Machine, Carpentry, Automobile, Painting, Appliances).
  - Extracts quoted price, problem symptoms, technician recommendations, and missing parameters.
  - Supports live Gemini LLM extraction when `GEMINI_API_KEY` is provided, with an intelligent native Indian rule-based NLP fallback engine requiring zero external dependencies.

- **Dedicated Pricing Intelligence Engine**:
  - Real Indian market price benchmarks based on published service standards (Urban Company rate cards, hardware retail catalogues, and local metro technician guilds).
  - Transparent price classification:
    - **Within Standard Range**
    - **Above Indicative Benchmark** (flags discrepancy amount)
    - **Below Standard Range** (alerts user to check parts durability)
    - **Insufficient Local Data** (never fabricates fictitious estimates)
  - Clear separation of **Estimated Replacement Parts** vs. **Skilled Labour & Visiting Fees**.

- **Understand Your Repair**:
  - Explains what the actual problem is in simple, non-jargon language.
  - Assesses whether full replacement is truly necessary (e.g., distinguishing a cracked pipe from a worn rubber washer/coupling).
  - Suggests 3–5 sharp, practical questions to ask the technician before authorizing work (with 1-click clipboard copy).
  - Highlights safe, cost-saving repair alternatives.

- **Verbal Service Agreement & Bill Tracker**:
  - Lock verbal quotes before work starts (Provider Name, Phone, Category, Agreed Price, Date, Warranty Period).
  - When the final invoice arrives, compare the final bill against the agreed amount.
  - Flags unauthorized travel/visit fees, unexpected line items, and significant discrepancies.

---

## 3. Architecture & Tech Stack

```text
                                  KANAKKU ARCHITECTURE
 ┌────────────────────────────────────────────────────────────────────────────────────────┐
 │                                   FRONTEND LAYER                                       │
 │   React 18 + TypeScript + Vite 6 + Tailwind CSS (Mobile-First Responsive Design)       │
 │   • Web Speech API (Multilingual STT)    • AudioContext Real-Time Waveform Visualizer   │
 │   • Web Speech Synthesis (TTS Player)    • Visual PriceMeter Gauge Bar                 │
 └───────────────────────────────────────────┬────────────────────────────────────────────┘
                                             │ HTTP REST / JSON
 ┌───────────────────────────────────────────▼────────────────────────────────────────────┐
 │                                   BACKEND LAYER                                        │
 │   FastAPI (Python 3.13) + Pydantic v2 + Uvicorn                                        │
 │   • /api/chat/query          • /api/pricing/benchmarks      • /api/agreements          │
 │   • /api/pricing/analyze     • /api/agreements/compare-bill • /api/categories          │
 └──────────────────────┬───────────────────────────────────────────┬─────────────────────┘
                        │                                           │
 ┌──────────────────────▼──────────┐                     ┌──────────▼─────────────────────┐
 │       AI & PRICING ENGINE       │                     │        PERSISTENCE LAYER       │
 │ • Indian NLP Extraction Engine  │                     │ SQLite + Async SQLAlchemy 2.0  │
 │ • Gemini 2.5 Structured Schema  │                     │ • Conversations & Messages     │
 │ • Price Range Classifier        │                     │ • 2026 Price Benchmark Seeds   │
 │ • Repair Necessity Explainer    │                     │ • Service Agreements           │
 │ • Bill Discrepancy Comparator   │                     │ • Final Bill Comparisons       │
 └─────────────────────────────────┘                     └────────────────────────────────┘
```

---

## 4. Quick Start (Single Command)

To run both the backend and frontend simultaneously with a single script:

```bash
# Clone the repository
git clone https://github.com/sickn33/agentic-awesome-skills.git
cd Kanakku

# Start both backend (port 8000) and frontend (port 5173)
./run.sh
```

Open your browser at:
- **Web Application**: [http://localhost:5173](http://localhost:5173)
- **Interactive API Documentation (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 5. Manual Setup & Installation

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- `uv` (recommended) or `pip`

### Backend Setup

```bash
cd backend

# Create virtual environment and install dependencies
uv venv .venv
source .venv/bin/activate
uv pip install -r <(cat <<EOF
fastapi
uvicorn[standard]
pydantic
sqlalchemy
aiosqlite
greenlet
python-multipart
httpx
pytest
pytest-asyncio
python-dotenv
google-genai
EOF
)

# Start backend server
PYTHONPATH=. .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 6. Environment Variables

Create a `backend/.env` file (optional):

```env
# Server settings
ENVIRONMENT=development
DATABASE_URL=sqlite+aiosqlite:///./kanakku.db

# Optional AI Provider Keys
# If unset, Kanakku automatically uses its high-accuracy local Indian NLP extraction engine.
GEMINI_API_KEY=your_gemini_api_key_here
GROQ_API_KEY=your_groq_api_key_for_whisper_here
OPENAI_API_KEY=your_openai_api_key_here
```

---

## 7. Testing Instructions

The backend includes a comprehensive, automated test suite covering all extraction patterns, currency formats, pricing evaluation bands, bill comparisons, and full REST endpoints:

```bash
cd backend
PYTHONPATH=. .venv/bin/pytest -v
```

Expected output:
```text
tests/test_ai_extractor.py::test_extract_indian_price PASSED             [ 10%]
tests/test_ai_extractor.py::test_detect_category_and_repair PASSED       [ 20%]
tests/test_ai_extractor.py::test_ai_extractor_demonstration_scenario PASSED [ 30%]
tests/test_api_routes.py::test_health_endpoint PASSED                    [ 40%]
tests/test_api_routes.py::test_categories_endpoint PASSED                [ 50%]
tests/test_api_routes.py::test_chat_query_demonstration_scenario PASSED  [ 60%]
tests/test_api_routes.py::test_agreements_crud_and_bill_comparison PASSED [ 70%]
tests/test_pricing_engine.py::test_pricing_evaluation PASSED             [ 80%]
tests/test_pricing_engine.py::test_repair_explainer PASSED               [ 90%]
tests/test_pricing_engine.py::test_bill_comparator PASSED                [100%]
============================== 10 passed in 0.49s ==============================
```

To test the frontend production build:
```bash
cd frontend
npm run build
```

---

## 8. Demonstration Scenario Walkthrough

To execute the complete demonstration scenario required by the hackathon rubric:

1. **Open KANAKKU** at [http://localhost:5173](http://localhost:5173).
2. **Choose Tamil (தமிழ்) or English** from the language switcher.
3. **Tap the central Microphone button** (or select the first quick scenario pill on the home screen):
   > *"Anna, kitchen sink pipe leak aagudhu. Plumber vandhu full pipe change pannanum nu solraaru. ₹2,500 kekkuraaru. Is that reasonable?"*
4. **KANAKKU extracts**:
   - Category: Plumbing
   - Repair Type: Kitchen Sink Waste Pipe Replacement
   - Quoted Amount: ₹2,500
   - Problem Description: Water leakage observed
5. **KANAKKU Evaluates**:
   - Verified Market Range: ₹650 – ₹1,400 (Material: ₹180–₹450, Labour: ₹300–₹500).
   - Verdict: **Above Indicative Benchmark** by ₹1,100.
6. **KANAKKU Explains**:
   - Assesses necessity: If leak is only from the joint/thread, a ₹30 rubber washer or Teflon tape fixes it without full pipe replacement.
   - Provides 5 critical questions to ask the technician (e.g. *"Does ₹2,500 include both parts and labour?", "Can you show me the physical crack?"*).
7. **Lock Agreement**:
   - Tap **"Lock & Save Agreement"**. Enter provider name (e.g. *"Murugan Plumbing"*) and agreed price (e.g. ₹1,200).
8. **Final Bill Comparison**:
   - Under **"Bill Compare"**, enter a final bill of ₹1,750 with an unexpected *"Sunday Visit Fee (₹550)"*.
   - KANAKKU detects a **Significant Discrepancy (+45%)** and flags the unauthorized charge for clarification before payment.

---

## 9. Known Limitations & Roadmap

- **Browser-Native Speech Recognition**: Web Speech API is supported natively on Chromium browsers (Chrome, Edge, Brave, Opera) and Android WebViews. For Firefox and Safari desktop, users can use the integrated text input or connect `GROQ_API_KEY` for Whisper transcription.
- **Physical Equipment Diagnostics**: KANAKKU advises customers on questions to ask and price bands, but explicitly avoids claiming certainty regarding physical component failure without on-site visual inspection.
- **Roadmap (P2)**:
  - Mobile app via React Native / Flutter with offline vector database.
  - Community crowdsourced price updates with geographic GPS geofencing.
  - UPI payment integration with escrow lock.

---

## 10. License
MIT License. Open source for Indian consumer protection.
