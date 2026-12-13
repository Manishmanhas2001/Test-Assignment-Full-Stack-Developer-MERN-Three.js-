import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import Model from '../models/Model.js';
import ViewerSettings from '../models/ViewerSettings.js';
import { UPLOADS_DIR } from '../middleware/uploadMiddleware.js';

const GLB_MAGIC = 0x46546c67; // 'glTF' in little-endian

async function removeFileSilently(filePath) {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`Failed to remove file ${filePath}:`, err.message);
    }
  }
}

async function validateModelContent(filePath, fileType) {
  const handle = await fs.open(filePath, 'r');
  try {
    if (fileType === 'glb') {
      const header = Buffer.alloc(12);
      const { bytesRead } = await handle.read(header, 0, 12, 0);
      if (bytesRead < 12 || header.readUInt32LE(0) !== GLB_MAGIC) {
        return 'Invalid GLB file: missing glTF binary header.';
      }
      if (header.readUInt32LE(4) !== 2) {
        return 'Unsupported GLB version. Only glTF 2.0 binary files are supported.';
      }
      return null;
    }

    // Basic JSON and dependency validation for .gltf files
    const stat = await handle.stat();
    if (stat.size === 0) {
      return 'Uploaded GLTF file is empty.';
    }
    const content = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(content);
    if (!parsed || typeof parsed !== 'object' || !parsed.asset) {
      return 'Invalid GLTF file: missing required "asset" metadata.';
    }

    const externalDeps = [...(parsed.buffers || []), ...(parsed.images || [])]
      .map((entry) => entry?.uri)
      .filter((uri) => typeof uri === 'string' && !uri.startsWith('data:'));

    if (externalDeps.length > 0) {
      return `This .gltf references external files (${externalDeps[0]}). Please export as a self-contained .glb or embedded .gltf.`;
    }
    return null;
  } catch {
    return `Uploaded .${fileType} file is corrupted or unreadable.`;
  } finally {
    await handle.close();
  }
}

export function formatModelResponse(req, modelDoc) {
  const model = modelDoc.toObject ? modelDoc.toObject() : modelDoc;
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const relativePath = model.fileUrl.startsWith('/')
    ? model.fileUrl
    : `/uploads/${model.storedFileName}`;

  return {
    ...model,
    fileUrl: `${baseUrl}${relativePath}`,
    relativeUrl: relativePath,
  };
}

export async function uploadModel(req, res, next) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded. Attach a .glb or .gltf file under the "model" field.',
    });
  }

  const filePath = req.file.path;

  try {
    if (req.file.size === 0) {
      await removeFileSilently(filePath);
      return res.status(400).json({
        success: false,
        message: 'Uploaded file is empty (0 bytes).',
      });
    }

    const fileType = path.extname(req.file.originalname).slice(1).toLowerCase();
    const contentError = await validateModelContent(filePath, fileType);
    if (contentError) {
      await removeFileSilently(filePath);
      return res.status(400).json({
        success: false,
        message: contentError,
      });
    }

    const fallbackName = path.basename(
      req.file.originalname,
      path.extname(req.file.originalname)
    );
    const displayName = req.body?.name?.trim() || fallbackName || 'Untitled Model';

    const created = await Model.create({
      name: displayName,
      originalFileName: req.file.originalname,
      storedFileName: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType,
      fileSize: req.file.size,
    });

    return res.status(201).json({
      success: true,
      message: 'Model uploaded successfully',
      data: formatModelResponse(req, created),
    });
  } catch (error) {
    await removeFileSilently(filePath);
    return next(error);
  }
}

export async function getModels(req, res, next) {
  try {
    const models = await Model.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      message: 'Models retrieved successfully',
      data: models.map((m) => formatModelResponse(req, m)),
    });
  } catch (error) {
    return next(error);
  }
}

export async function deleteModel(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid model ID format',
      });
    }

    const deleted = await Model.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Model not found',
      });
    }

    const safeFileName = path.basename(deleted.storedFileName);
    await removeFileSilently(path.join(UPLOADS_DIR, safeFileName));
    await ViewerSettings.updateMany(
      { modelId: deleted._id },
      { $set: { modelId: null } }
    );

    return res.status(200).json({
      success: true,
      message: 'Model deleted successfully',
      data: { id: deleted._id },
    });
  } catch (error) {
    return next(error);
  }
}
