# StudySphere Production Deployment Checklist

This guide covers deploying **StudySphere** across **MongoDB Atlas** (database), **Render** (Express API), and **Vercel** (React + Vite SPA).

---

## 1. MongoDB Atlas Setup

1. Create a cluster (e.g., `StudySphere`) in MongoDB Atlas.
2. In **Database Access**, create an application user with `readWrite` permissions on the `studysphere` database.
3. In **Network Access**, allow your Render outbound IPs (or `0.0.0.0/0` with strong credentials).
4. Copy the `mongodb+srv://` driver connection string and include `/studysphere` before the query parameters:
   ```text
   mongodb+srv://<username>:<password>@<cluster-host>/studysphere?retryWrites=true&w=majority
   ```
   > Never commit real credentials or `.env` files to Git.

---

## 2. Backend Deployment on Render

The repository includes `render.yaml` configured for `server/`.

1. In Render, create a **Web Service** (or **Blueprint**) connected to `https://github.com/Rudransh-Gupta0304/StudySphere`.
2. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Set environment variables in Render Dashboard:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGO_URI=<your-atlas-connection-string>`
   - `JWT_SECRET=<cryptographically-random-64-char-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=<your-vercel-production-url>`
4. Verify after deploy:
   ```bash
   curl https://<your-render-service>.onrender.com/api/health
   ```
   Confirm `"success": true` and `"database": "connected"`.

---

## 3. Frontend Deployment on Vercel

The repository includes `client/vercel.json` with SPA routing rewrites.

1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `client`.
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. Deploy and copy your assigned Vercel URL.
5. Update `CLIENT_URL` on Render to match your exact Vercel URL (no trailing slash) and redeploy Render so CORS allows production requests.

---

## 4. Post-Deployment Verification

- [ ] `GET /api/health` returns `200 OK` with `"database": "connected"`.
- [ ] Register a new account from the deployed Vercel `/register` page.
- [ ] Refresh the page and confirm session persistence (`/api/auth/me`).
- [ ] Create a Subject, Task, Calendar Event, and Note and verify persistence in MongoDB Atlas.
- [ ] Toggle Light/Dark mode and confirm preference persists across reloads.
