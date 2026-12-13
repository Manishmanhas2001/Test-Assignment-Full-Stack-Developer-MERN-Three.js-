import mongoose from 'mongoose';
import Model from '../models/Model.js';
import ViewerSettings from '../models/ViewerSettings.js';
import { formatModelResponse } from './modelController.js';

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

function normalizeHexColor(hex) {
  const trimmed = hex.trim().toLowerCase();
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return trimmed;
}

function formatSettingsResponse(req, settingsDoc) {
  if (!settingsDoc) return null;
  const settings = settingsDoc.toObject ? settingsDoc.toObject() : settingsDoc;

  if (settings.modelId && typeof settings.modelId === 'object' && settings.modelId.storedFileName) {
    settings.model = formatModelResponse(req, settings.modelId);
    settings.modelId = settings.model._id;
  } else {
    settings.model = null;
  }

  return settings;
}

export async function saveSettings(req, res, next) {
  try {
    const { backgroundColor, wireframe, modelId } = req.body ?? {};

    if (
      backgroundColor !== undefined &&
      (typeof backgroundColor !== 'string' || !HEX_COLOR_REGEX.test(backgroundColor.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid backgroundColor. Provide a valid hex color such as #18181b.',
      });
    }

    if (wireframe !== undefined && typeof wireframe !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Invalid wireframe value. Expected a boolean (true or false).',
      });
    }

    let resolvedModelId = null;
    if (modelId !== undefined && modelId !== null && modelId !== '') {
      if (!mongoose.Types.ObjectId.isValid(modelId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid modelId format.',
        });
      }

      const modelExists = await Model.exists({ _id: modelId });
      if (!modelExists) {
        return res.status(404).json({
          success: false,
          message: 'Referenced model does not exist.',
        });
      }
      resolvedModelId = modelId;
    }

    const nextBg = backgroundColor ? normalizeHexColor(backgroundColor) : '#18181b';
    const nextWireframe = typeof wireframe === 'boolean' ? wireframe : false;

    const existing = await ViewerSettings.findOne().sort({ updatedAt: -1 });
    let saved;
    let statusCode;

    if (!existing) {
      saved = await ViewerSettings.create({
        backgroundColor: nextBg,
        wireframe: nextWireframe,
        modelId: resolvedModelId,
      });
      statusCode = 201;
    } else {
      existing.backgroundColor = nextBg;
      existing.wireframe = nextWireframe;
      existing.modelId = resolvedModelId;
      saved = await existing.save();
      statusCode = 200;
    }

    const populated = await ViewerSettings.findById(saved._id).populate('modelId');

    return res.status(statusCode).json({
      success: true,
      message: 'Viewer settings saved successfully',
      data: formatSettingsResponse(req, populated),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getSettings(req, res, next) {
  try {
    const { modelId } = req.query;
    const filter = {};

    if (modelId) {
      if (!mongoose.Types.ObjectId.isValid(modelId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid modelId query parameter.',
        });
      }
      filter.modelId = modelId;
    }

    const settings = await ViewerSettings.findOne(filter)
      .sort({ updatedAt: -1 })
      .populate('modelId');

    return res.status(200).json({
      success: true,
      message: settings
        ? 'Viewer settings retrieved successfully'
        : 'No saved viewer settings found',
      data: formatSettingsResponse(req, settings),
    });
  } catch (error) {
    return next(error);
  }
}
