# 3D Product Studio — Technical Documentation

## 1. Executive Summary
**3D Product Studio** is a full-stack MERN + Three.js web application built for interactive 3D product inspection, asset uploading, and persistent studio configuration. Users can orbit, pan, and zoom around `.glb`/`.gltf` models under calibrated studio lighting, customize viewport background colors and wireframe display mode, upload new 3D models, and persist configurations to MongoDB Atlas.

## 2. System Architecture

```text
+----------------------------------+         HTTPS REST + Multipart         +----------------------------------+
|  Frontend (Vercel)               | -------------------------------------> |  Backend API (Render)            |
|  React 18 + Vite + R3F + Drei    | <------------------------------------- |  Node.js + Express + Multer 2.x  |
|  - Studio Canvas & OrbitControls |         JSON + Static /uploads/*       |  - Validation & Security Headers |
|  - Axios Service Layer           |                                        |  - Local Disk Storage (/uploads) |
+----------------------------------+                                        +----------------+-----------------+
                                                                                             | Mongoose ODM
                                                                                             v
                                                                            +----------------------------------+
                                                                            |  MongoDB Atlas                   |
                                                                            |  - models                        |
                                                                            |  - viewersettings                |
                                                                            +----------------------------------+
```

## 3. Technology Stack & Rationale

| Layer | Choices | Engineering Rationale |
| :--- | :--- | :--- |
| **3D Engine** | Three.js, `@react-three/fiber`, `@react-three/drei` | Declarative React scene graph, automatic WebGL resize/dispose lifecycle, production `OrbitControls` & `Grid` helpers. |
| **Frontend** | React 18, Vite, Tailwind CSS, Axios | Fast Vite bundling with manual `three-vendor` chunk splitting; clean Axios service abstraction (`services/api.js`). |
| **Backend** | Node.js 20 (ESM), Express 4, Multer 2.x | Lightweight REST API with Multer 2.x disk storage (addressing 1.x CVEs) and centralized error handling. |
| **Database** | MongoDB Atlas + Mongoose 8 | Flexible document schemas with built-in validation, ObjectId references, and automatic `createdAt`/`updatedAt` timestamps. |

## 4. Key Architectural & Three.js Decisions

1. **Automatic Model Normalization (`THREE.Box3`):** Uploaded 3D models vary wildly in scale (millimeters vs. meters) and origin offset. `LoadedModel.jsx` computes each model's bounding box once, scales its largest axis to `2.2` world units, centers X/Z at `0`, and rests `box.min.y` on `y = 0` so every product aligns cleanly on the studio grid.
2. **Self-Contained Studio Reflections (`frames={1}`):** Instead of fetching external `.hdr` files from public CDNs (which risk network/CORS failures), `StudioLighting` uses `<Environment frames={1} resolution={256}>` with procedural `<Lightformer>` softboxes baked once onto the GPU.
3. **Zero-Leak GPU & Blob Management:** Cloned materials are tracked in an array for `O(materials)` wireframe toggling (without traversing the scene graph or forcing `needsUpdate`), disposed on unmount, and cleared from `useGLTF`'s cache upon deletion.
4. **Defense-in-Depth Upload Validation:** Uploads pass client-side checks, Multer extension/size (`50 MB`) filtering, and server-side binary/JSON inspection (verifying `glTF` v2 magic header for `.glb` and detecting external non-`data:` URIs in `.gltf` files). Invalid files are immediately unlinked from disk.
5. **Security & Operational Hardening:** Express disables `x-powered-by`, enforces `nosniff`/`DENY`/`no-referrer` headers, restricts JSON body size (`64kb`), enforces CORS allowlisting (`403` on rejection), serves `.glb`/`.gltf` with explicit MIME types + `Cross-Origin-Resource-Policy: cross-origin`, and handles `SIGTERM`/`SIGINT` graceful shutdown.

## 5. Database Schemas & API Endpoints

- **`Model` (`server/models/Model.js`):** `name`, `originalFileName`, `storedFileName`, `fileUrl`, `fileType` (`glb` | `gltf`), `fileSize`, `createdAt`.
- **`ViewerSettings` (`server/models/ViewerSettings.js`):** `backgroundColor` (hex validated), `wireframe` (boolean), `modelId` (nullable ref to `Model`), `createdAt`, `updatedAt`.
- **Endpoints:** `GET /api/health`, `POST /api/models/upload`, `GET /api/models`, `DELETE /api/models/:id`, `POST /api/settings`, `GET /api/settings`.

## 6. Verification & Deployment Summary
- **Automated Tests:** `client` (`5/5` validation tests passing via `node --test`) and `server` (`5/5` Express + Multer integration tests passing via `node --test` with Mongoose persistence stubbed in-memory).
- **Production Build:** `vite build` separates `three-vendor` (`~312 kB` gzipped) from the app bundle (`~32 kB` gzipped).
- **Deployment Targets:** MongoDB Atlas (Database), Render Web Service via `render.yaml` (`rootDir: server`), and Vercel via `client/vercel.json` (`rootDir: client`).
- **Known Limitation:** Render's free tier resets ephemeral `/uploads` disk storage on restarts; migrating `/uploads` to S3/Cloudflare R2 is the straightforward production upgrade path.
