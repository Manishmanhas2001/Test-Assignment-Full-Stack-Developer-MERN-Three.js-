# 3D Product Studio

A full-stack **MERN + Three.js** 3D Product Viewer web application where users can upload `.glb` / `.gltf` product models, inspect them in a studio-lit 3D viewport, customize background and wireframe settings, and persist configurations to MongoDB Atlas.

---

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript, Three.js, `@react-three/fiber`, `@react-three/drei`, Tailwind CSS, Axios
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, Multer (`2.x`), CORS, dotenv
- **Testing:** Built-in Node.js test runner (`node --test`)
- **Deployment:** Vercel (Frontend), Render (Backend), MongoDB Atlas (Database)

---

## Architecture Overview

```text
+-----------------------------------+        REST + Multipart (Axios)       +-----------------------------------+
|  React + Vite + R3F Client        | --------------------------------------> |  Express.js + Multer API          |
|  (Vercel)                         | <-------------------------------------- |  (Render)                         |
|                                   |        JSON + Static /uploads/*         |                                   |
|  - ModelViewer (Three.js Canvas)  |                                         |  - /api/models (upload/list/del)  |
|  - ViewerControls & ModelList     |                                         |  - /api/settings (save/fetch)     |
|  - services/api.js                |                                         |  - /uploads (static .glb/.gltf)   |
+-----------------------------------+                                         +-----------------+-----------------+
                                                                                                |
                                                                                                | Mongoose ODM
                                                                                                v
                                                                              +-----------------------------------+
                                                                              |  MongoDB Atlas                    |
                                                                              |  - models                         |
                                                                              |  - viewersettings                 |
                                                                              +-----------------------------------+
```

---

## Folder Structure

```text
test-assignment/
├── client/
│   ├── public/models/sample-product.glb
│   ├── src/
│   │   ├── components/
│   │   │   ├── LoadedModel.jsx
│   │   │   ├── ModelList.jsx
│   │   │   ├── ModelUploader.jsx
│   │   │   ├── ModelViewer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ViewerControls.jsx
│   │   │   └── ViewerErrorBoundary.jsx
│   │   ├── hooks/useStudioState.js
│   │   ├── services/api.js
│   │   ├── utils/fileValidation.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tests/fileValidation.test.js
│   ├── .env.example
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── modelController.js
│   │   └── settingsController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── Model.js
│   │   └── ViewerSettings.js
│   ├── routes/
│   │   ├── modelRoutes.js
│   │   └── settingsRoutes.js
│   ├── tests/api.test.js
│   ├── uploads/
│   ├── .env.example
│   ├── app.js
│   └── server.js
├── docs/
│   ├── technical-documentation.md
│   └── 3D-Product-Studio-Technical-Documentation.pdf
├── render.yaml
└── README.md
```

---

## Local Setup

### 1. Prerequisites
- Node.js `v20+` and npm
- A MongoDB Atlas cluster (or local MongoDB instance)

### 2. Backend Setup (`server/`)
```bash
cd server
cp .env.example .env
# Edit .env and set MONGODB_URI, CLIENT_URL=http://localhost:5173
npm install
npm run dev
```

### 3. Frontend Setup (`client/`)
```bash
cd client
cp .env.example .env
# Confirm VITE_API_BASE_URL=http://localhost:5000
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Tests & Production Build

```bash
# Backend unit/integration tests (5 tests)
cd server && npm test

# Frontend validation tests (5 tests) & production bundle
cd client && npm test && npm run build
```

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and MongoDB connection health check |
| `POST` | `/api/models/upload` | Upload `.glb`/`.gltf` file (`multipart/form-data` field: `model`) |
| `GET` | `/api/models` | List uploaded 3D models (newest first) |
| `DELETE` | `/api/models/:id` | Delete model metadata, local file, and clear settings references |
| `POST` | `/api/settings` | Save/update viewer settings (`backgroundColor`, `wireframe`, `modelId`) |
| `GET` | `/api/settings` | Fetch latest saved viewer configuration with populated `model` |

---

## Supported 3D Formats & Limitations

- **`.glb` (Recommended):** Self-contained glTF 2.0 binary bundling geometry, materials, and textures in one file.
- **`.gltf` (Embedded Only):** Supported when buffers/textures are embedded (`data:` URIs). Single-file `.gltf` uploads referencing external `.bin` or image files are rejected with a clear `400` guidance message because sibling assets are not uploaded alongside the JSON.

---

## Production Deployment Guide

### Step 1: Database (MongoDB Atlas)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and copy the SRV connection string (`mongodb+srv://...`).
3. Under **Network Access**, allow access from Render (`0.0.0.0/0` or Render's outbound IPs).

### Step 2: Backend (Render)
1. Push your repository to GitHub.
2. Create a **New Web Service** on [Render](https://render.com) (or import `render.yaml`):
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Add environment variables on Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-connection-string>`
   - `CLIENT_URL=http://localhost:5173` *(update with your Vercel URL after Step 3)*
   - `MAX_FILE_SIZE_MB=50`
4. Deploy and copy your Render API URL (e.g. `https://three-d-product-studio-api.onrender.com`).

### Step 3: Frontend (Vercel)
1. Import the GitHub repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `client` (Framework Preset: **Vite**).
3. Add environment variable:
   - `VITE_API_BASE_URL=https://three-d-product-studio-api.onrender.com`
4. Deploy and copy your live Vercel URL (e.g. `https://3d-product-studio.vercel.app`).
5. Go back to **Render → Environment** and update `CLIENT_URL` to `https://3d-product-studio.vercel.app` (or comma-separated `http://localhost:5173,https://3d-product-studio.vercel.app`), then trigger a redeploy.

> **Note on Ephemeral Storage:** Render's free tier resets local `/uploads` files on service restarts/redeploys. This satisfies the local-storage requirement for this assignment; in multi-instance production, `/uploads` would be swapped for S3 or Cloudflare R2.
