# PlantMind AI

Industrial operations brain with GraphRAG, multi-agent AI, and knowledge graph.

## Features

- 🤖 **Multi-Agent System**: Maintenance, Compliance, Knowledge, and RCA agents
- 🕸️ **Knowledge Graph**: Neo4j-backed entity relationships
- 📊 **GraphRAG**: Document-augmented LLM reasoning
- 🔐 **Authentication**: Admin & User roles with profile management
- 🔔 **Live Notifications**: Equipment alerts, compliance issues, incident tracking
- 📄 **Document Intelligence**: PDF/Excel OCR + entity extraction
- 🗺️ **Plant Map**: Interactive equipment layout with risk visualization

## Latest Updates

- ✅ Fixed frontend auth login typing and profile hydration in `frontend/src/lib/auth.tsx`
- ✅ Added missing Kaggle API typings in `frontend/src/lib/types.ts` and `frontend/src/lib/api.ts`
- ✅ Verified successful production build with `npm run build`

## Tech Stack

**Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4  
**Backend**: FastAPI, Neo4j, OpenAI/Ollama, pypdf, openpyxl  
**Deployment**: Vercel (frontend), Docker (backend + Neo4j)

---

## 🚀 Deploy to Vercel (Frontend Only)

The frontend can run standalone with mock data when the backend is unavailable.

### 1. Push to GitHub

```bash
cd "C:\Users\Raghwendra Singh\Desktop\ET Prototyppe"
git init
git add .
git commit -m "Initial commit — PlantMind AI"
```

Create a new repo on GitHub, then:

```bash
git remote add origin https://github.com/YOUR_USERNAME/plantmind-ai.git
git branch -M main
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New** → **Project**
3. Import your `plantmind-ai` repository
4. **Root Directory**: `frontend`
5. **Framework Preset**: Next.js (auto-detected)
6. **Environment Variables** (optional — leave empty for frontend-only demo):
   - `NEXT_PUBLIC_API_URL` → (leave blank or set to your backend URL when ready)
7. Click **Deploy**

Your frontend will be live at `https://plantmind-ai-xxx.vercel.app` in ~2 minutes.

**Demo credentials:**
- Admin: `admin / admin123`
- User: `tom / user123`

---

## 🐳 Run Locally with Docker

```bash
# Start Neo4j
docker-compose up -d

# Backend
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload

# Frontend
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

For Vercel deploy, leave `NEXT_PUBLIC_API_URL` unset to run frontend-only with mock data.

---

## Project Structure

```
ET Prototyppe/
├── frontend/              # Next.js app
│   ├── src/
│   │   ├── app/          # Pages (dashboard, login, chat, etc.)
│   │   ├── components/   # UI components
│   │   └── lib/          # API client, auth, utils
│   ├── public/
│   ├── package.json
│   └── next.config.ts
├── backend/              # FastAPI server
│   ├── services/         # Neo4j, LLM, GraphRAG, documents
│   ├── data/             # Demo data
│   ├── main.py           # FastAPI app
│   ├── config.py
│   └── requirements.txt
├── sample-documents/     # Generated PDFs for upload demo
├── docker-compose.yml    # Neo4j container
└── README.md
```

---

## License

MIT
