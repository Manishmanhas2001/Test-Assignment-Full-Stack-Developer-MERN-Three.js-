import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');
const ALLOWED_EXTENSIONS = new Set(['.glb', '.gltf']);
const MAX_FILE_SIZE_BYTES =
  (Number(process.env.MAX_FILE_SIZE_MB) || 50) * 1024 * 1024;

// Ensure uploads directory exists on boot (needed on fresh clones or ephemeral hosts)
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function sanitizeBaseName(originalName) {
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext);
  return (
    base
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 50) || 'model'
  );
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = sanitizeBaseName(file.originalname);
    const uniqueSuffix = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    cb(null, `${uniqueSuffix}-${safeBase}${ext}`);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    const err = new Error(
      `Unsupported file type "${ext || 'unknown'}". Only .glb and .gltf files are allowed.`
    );
    err.statusCode = 400;
    return cb(err);
  }
  return cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

export const uploadSingleModel = upload.single('model');
