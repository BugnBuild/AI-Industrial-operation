# PlantMind AI

Industrial operations brain with GraphRAG, multi-agent AI, and knowledge graph.

[![Live on Vercel](https://img.shields.io/badge/Live-Vercel-000?logo=vercel&logoColor=white)](https://trae20was5yt.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-BugnBuild%2FAI--Industrial--operation-181717?logo=github)](https://github.com/BugnBuild/AI-Industrial-operation)

**🌐 Live Demo:** https://trae20was5yt.vercel.app

## Features

- 🤖 **Multi-Agent System**: Maintenance, Compliance, Knowledge, and RCA agents
- 🕸️ **Knowledge Graph**: Neo4j-backed entity relationships
- 📊 **GraphRAG**: Document-augmented LLM reasoning
- 🔐 **Authentication**: Admin & User roles with profile management
- 🔔 **Live Notifications**: Equipment alerts, compliance issues, incident tracking
- 📄 **Document Intelligence**: PDF/Excel OCR + entity extraction
- 🗺️ **Plant Map**: Interactive equipment layout with risk visualization
- 🛡️ **Offline / Standalone Mode**: Frontend falls back to in-memory mock data for all endpoints so the app always works

## Latest Updates

- ✅ **Auth flow fully fixed**: `AuthProvider` now exposes a real `loading` state, preventing redirect races during token hydration
- ✅ **Login sub-routes**: `/login/admin` and `/login/user` are now recognized by `AuthGuard` and `AppShell`
- ✅ **Robust API layer**: Every endpoint in `api.ts` uses `tryRealOrMock<T>()` with in-memory datasets so the site works even if the backend/network is unreachable
- ✅ **Role-based login forms**: `LoginForm` component with demo credentials for both Admin and Maintenance User
- ✅ **Production build verified**, frontend live at [https://trae20was5yt.vercel.app](https://trae20was5yt.vercel.app)

## Tech Stack

**Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4  
**Backend**: FastAPI, Neo4j, OpenAI/Ollama, pypdf, openpyxl  
**Deployment**: Vercel (frontend), Docker (backend + Neo4j)

---

## Quick Start

**Live site**: Visit [https://trae20was5yt.vercel.app](https://trae20was5yt.vercel.app)

**Demo credentials:**
- Admin: `admin / admin123`
- User: `tom / user123`

---

## 🚀 Deploy to Vercel (Frontend Only)

The frontend runs standalone with in-memory mock data (equipment, knowledge graph, documents, incidents, multi-agent chat, work orders, plant map) when the backend `NEXT_PUBLIC_API_URL` is not set.

### 1. Use the existing GitHub repo

```bash
git clone https://github.com/BugnBuild/AI-Industrial-operation.git
cd AI-Industrial-operation
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New** → **Project**
3. Import the `BugnBuild/AI-Industrial-operation` repository
4. **Root Directory**: `frontend`
5. **Framework Preset**: Next.js (auto-detected)
6. **Environment Variables** (optional — leave empty for frontend-only demo):
   - `NEXT_PUBLIC_API_URL` → (leave blank or set to your backend URL when ready)
7. Click **Deploy**

Your frontend will be live in ~2 minutes.

---

## 🐳 Run Locally with Docker

```bash
# Start Neo4j
docker-compose up -d

# Backend (terminal 1)
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000

# Frontend (terminal 2)
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

---

## Environment Variables

### Backend (`.env`)

```env
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=plantmind123
USE_NEO4J=true

# LLM Provider: mock | openai | ollama
LLM_PROVIDER=mock
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2
```

### Frontend (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

> Leave `NEXT_PUBLIC_API_URL` unset on Vercel to run frontend-only with mock data.

---

## Project Structure

```
AI-Industrial-operation/
├── frontend/              # Next.js app (deployed to Vercel)
│   ├── src/
│   │   ├── app/          # Pages (dashboard, login/admin, login/user, chat, documents, etc.)
│   │   ├── components/   # AuthGuard, AppShell, Sidebar, LoginForm, KnowledgeGraph, PlantMap, AIChat, ...
│   │   └── lib/          # api.ts  (tryRealOrMock fallback), auth.tsx, types.ts, utils.ts, notifications.ts
│   ├── public/
│   ├── package.json
│   └── next.config.ts
├── backend/              # FastAPI server
│   ├── services/         # Neo4j, LLM, GraphRAG, documents, auth_service
│   ├── data/             # Demo data (equipment, incidents, compliance, documents)
│   ├── scripts/          # Sample PDF generator, Kaggle importer
│   ├── main.py           # FastAPI app (health, auth, dashboard, equipment, graph, documents, chat, work-orders, compliance, incidents, plant-map, kaggle)
│   ├── db.py             # SQLite users + documents persistence (seeded with admin/tom)
│   ├── config.py
│   └── requirements.txt
├── sample-documents/     # Generated PDFs for upload demo
├── docker-compose.yml    # Neo4j container
└── README.md
```

---

## Repositories & Links

| Resource | Link |
| --- | --- |
| Live Demo | https://trae20was5yt.vercel.app |
| GitHub | https://github.com/BugnBuild/AI-Industrial-operation |
| Backend API (local) | http://localhost:8000/docs |
| Frontend (local) | http://localhost:3000 |

---

## License

MIT
