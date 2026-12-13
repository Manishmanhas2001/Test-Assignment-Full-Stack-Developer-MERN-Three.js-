import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

export function extractApiError(error, fallback = 'An unexpected error occurred.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (error?.message === 'Network Error' || !error?.response) {
    return 'Cannot reach the server. Check that the backend API is running.';
  }
  return error.message || fallback;
}

export function resolveAssetUrl(fileUrl) {
  if (!fileUrl) return '';
  if (
    fileUrl.startsWith('http://') ||
    fileUrl.startsWith('https://') ||
    fileUrl.startsWith('blob:') ||
    fileUrl.startsWith('/models/')
  ) {
    return fileUrl;
  }
  return `${API_BASE_URL}${fileUrl.startsWith('/') ? '' : '/'}${fileUrl}`;
}

export async function uploadModel(file, onUploadProgress) {
  const formData = new FormData();
  formData.append('model', file);

  const response = await apiClient.post('/api/models/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000,
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percent = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onUploadProgress(percent);
      }
    },
  });

  return response.data.data;
}

export async function fetchModels() {
  const response = await apiClient.get('/api/models');
  return response.data.data || [];
}

export async function deleteModel(id) {
  const response = await apiClient.delete(`/api/models/${id}`);
  return response.data.data;
}

export async function saveViewerSettings({ backgroundColor, wireframe, modelId }) {
  const response = await apiClient.post('/api/settings', {
    backgroundColor,
    wireframe,
    modelId: modelId || null,
  });
  return response.data.data;
}

export async function fetchViewerSettings() {
  const response = await apiClient.get('/api/settings');
  return response.data.data;
}
