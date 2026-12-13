import { useCallback, useEffect, useRef, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import {
  deleteModel,
  extractApiError,
  fetchModels,
  fetchViewerSettings,
  resolveAssetUrl,
  saveViewerSettings,
  uploadModel,
} from '../services/api.js';
import { validateModelFile } from '../utils/fileValidation.js';

export const DEFAULT_MODEL = {
  _id: null,
  fileName: 'sample-product.glb',
  fileType: 'glb',
  fileSize: 32356,
  url: '/models/sample-product.glb',
  isSample: true,
};

function mapServerModelToViewer(serverModel) {
  return {
    _id: serverModel._id,
    fileName: serverModel.originalFileName || serverModel.name,
    fileType: serverModel.fileType,
    fileSize: serverModel.fileSize,
    url: resolveAssetUrl(serverModel.fileUrl || serverModel.relativeUrl),
    isSample: false,
  };
}

export function useStudioState() {
  const [backgroundColor, setBackgroundColor] = useState('#18181b');
  const [wireframe, setWireframe] = useState(false);
  const [modelInfo, setModelInfo] = useState(DEFAULT_MODEL);
  const [models, setModels] = useState([]);
  const [isInitializing, setIsInitializing] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [zoomAction, setZoomAction] = useState({ direction: 'in', seq: 0 });
  const [status, setStatus] = useState(null);
  const toastTimerRef = useRef(null);

  const clearStatus = useCallback(() => {
    window.clearTimeout(toastTimerRef.current);
    setStatus(null);
  }, []);

  const showTransientStatus = useCallback((message, type = 'info') => {
    setStatus({ message, type });
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setStatus(null);
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Hydrate saved viewer settings and uploaded models list from backend on startup
  useEffect(() => {
    let cancelled = false;

    async function loadInitialStudioData() {
      const [settingsResult, modelsResult] = await Promise.allSettled([
        fetchViewerSettings(),
        fetchModels(),
      ]);

      if (cancelled) return;

      if (modelsResult.status === 'fulfilled') {
        setModels(modelsResult.value);
      }

      if (settingsResult.status === 'fulfilled' && settingsResult.value) {
        const saved = settingsResult.value;
        if (saved.backgroundColor) {
          setBackgroundColor(saved.backgroundColor);
        }
        if (typeof saved.wireframe === 'boolean') {
          setWireframe(saved.wireframe);
        }
        if (saved.updatedAt) {
          setLastSavedAt(saved.updatedAt);
        }
        if (saved.model && saved.model.fileUrl) {
          setModelInfo(mapServerModelToViewer(saved.model));
        }
      } else if (
        settingsResult.status === 'rejected' &&
        modelsResult.status === 'rejected'
      ) {
        showTransientStatus(
          'Backend unavailable — running with local sample model',
          'info'
        );
      }

      setIsInitializing(false);
    }

    loadInitialStudioData();

    return () => {
      cancelled = true;
    };
  }, [showTransientStatus]);

  const handleFileSelect = useCallback(async (file) => {
    const validation = validateModelFile(file);
    if (!validation.valid) {
      setUploadError(validation.error);
      return;
    }

    setUploadError('');
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const uploaded = await uploadModel(file, setUploadProgress);
      setModels((prev) => [uploaded, ...prev]);
      setModelInfo(mapServerModelToViewer(uploaded));
      setResetTrigger((prev) => prev + 1);
      showTransientStatus(`Uploaded "${uploaded.originalFileName}"`, 'success');
    } catch (error) {
      const msg = extractApiError(error, 'Failed to upload model.');
      setUploadError(msg);
      showTransientStatus(msg, 'error');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, [showTransientStatus]);

  const handleSelectModel = useCallback((serverModel) => {
    setUploadError('');
    setModelInfo(mapServerModelToViewer(serverModel));
    setResetTrigger((prev) => prev + 1);
  }, []);

  const handleDeleteModel = useCallback(async (serverModel) => {
    setDeletingId(serverModel._id);
    try {
      await deleteModel(serverModel._id);
      const deletedUrl = resolveAssetUrl(
        serverModel.fileUrl || serverModel.relativeUrl
      );
      if (deletedUrl) {
        useGLTF.clear(deletedUrl);
      }
      setModels((prev) => prev.filter((item) => item._id !== serverModel._id));
      setModelInfo((prev) => {
        if (prev._id === serverModel._id) {
          setResetTrigger((r) => r + 1);
          return DEFAULT_MODEL;
        }
        return prev;
      });
      showTransientStatus(`Deleted "${serverModel.originalFileName}"`, 'info');
    } catch (error) {
      showTransientStatus(
        extractApiError(error, 'Failed to delete model.'),
        'error'
      );
    } finally {
      setDeletingId(null);
    }
  }, [showTransientStatus]);

  const handleResetView = useCallback(() => {
    setResetTrigger((prev) => prev + 1);
  }, []);

  const handleResetToDefault = useCallback(() => {
    setUploadError('');
    setModelInfo(DEFAULT_MODEL);
    setResetTrigger((prev) => prev + 1);
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoomAction((prev) => ({ direction: 'in', seq: prev.seq + 1 }));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoomAction((prev) => ({ direction: 'out', seq: prev.seq + 1 }));
  }, []);

  const handleSaveSettings = useCallback(async () => {
    setIsSaving(true);
    try {
      const saved = await saveViewerSettings({
        backgroundColor,
        wireframe,
        modelId: modelInfo._id || null,
      });
      setLastSavedAt(saved.updatedAt || new Date().toISOString());
      showTransientStatus('Viewer settings saved to MongoDB', 'success');
    } catch (error) {
      showTransientStatus(
        extractApiError(error, 'Failed to save settings.'),
        'error'
      );
    } finally {
      setIsSaving(false);
    }
  }, [backgroundColor, wireframe, modelInfo._id, showTransientStatus]);

  return {
    backgroundColor,
    setBackgroundColor,
    wireframe,
    setWireframe,
    modelInfo,
    models,
    isInitializing,
    isUploading,
    uploadProgress,
    uploadError,
    isSaving,
    deletingId,
    lastSavedAt,
    resetTrigger,
    zoomAction,
    status,
    clearStatus,
    handleFileSelect,
    handleSelectModel,
    handleDeleteModel,
    handleResetView,
    handleResetToDefault,
    handleZoomIn,
    handleZoomOut,
    handleSaveSettings,
  };
}
