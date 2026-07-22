# Deploy PlantMind AI to Vercel

## Step 1: Push to GitHub

1. Create a new repo at https://github.com/new named `plantmind-ai`
2. Run these commands in your terminal:

```bash
cd "C:\Users\Raghwendra Singh\Desktop\ET Prototyppe"

# Add your GitHub repo as remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/plantmind-ai.git

# Rename branch to main
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 2: Deploy on Vercel

1. Go to [vercel.com](https://vercel.com/signup) and sign in with GitHub
2. Click **Add New** → **Project**
3. Import your `plantmind-ai` repository
4. **Configure Build Settings:**
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js (auto-detected)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)
   
5. **Environment Variables** (leave empty for frontend-only demo):
   - Skip this section — the app will run with mock backend data
   
6. Click **Deploy**

Your site will be live at `https://plantmind-ai-xxx.vercel.app` in ~2 minutes.

## Step 3: Test the Live Site

Open your Vercel URL and you should see:
- Login page at `/login`
- Demo credentials:
  - **Admin**: `admin / admin123`
  - **User**: `tom / user123`
- After login: full dashboard with mock data

## Optional: Connect a Real Backend

If you deploy the backend separately (e.g., Railway, Render, Fly.io):

1. Go to your Vercel project → **Settings** → **Environment Variables**
2. Add: `NEXT_PUBLIC_API_URL` = `https://your-backend.railway.app`
3. Redeploy from the **Deployments** tab

---

## Alternative: One-Click Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/plantmind-ai&project-name=plantmind-ai&root-directory=frontend)

Click the button above after pushing to GitHub.

---

## Troubleshooting

**Build fails with "Module not found"?**
- Check that `frontend/src/lib/auth.tsx` and all new files are committed
- Run `git status` to verify

**Login page loops back to login?**
- Clear browser localStorage
- Check browser console for errors

**Backend not connecting?**
- This is expected for frontend-only deploy
- The app falls back to mock data automatically
- Set `NEXT_PUBLIC_API_URL` when you have a backend deployed
