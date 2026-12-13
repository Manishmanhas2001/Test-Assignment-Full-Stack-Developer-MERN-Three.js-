export const MAX_MODEL_FILE_SIZE_MB = 50;
export const MAX_MODEL_FILE_SIZE_BYTES = MAX_MODEL_FILE_SIZE_MB * 1024 * 1024;
export const ALLOWED_MODEL_EXTENSIONS = ['glb', 'gltf'];

export function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes) || bytes < 0) {
    return '—';
  }
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function validateModelFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select a 3D model file.' };
  }

  const parts = file.name.split('.');
  const ext = parts.length > 1 ? parts.pop().toLowerCase() : '';

  if (!ALLOWED_MODEL_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Unsupported file ".${ext || 'unknown'}". Only .glb and .gltf files are allowed.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file is empty (0 bytes).',
    };
  }

  if (file.size > MAX_MODEL_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the ${MAX_MODEL_FILE_SIZE_MB} MB limit.`,
    };
  }

  return {
    valid: true,
    extension: ext,
    formattedSize: formatFileSize(file.size),
  };
}

export function normalizeHexColor(hex, fallback = '#18181b') {
  if (typeof hex !== 'string') return fallback;
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    const [, r, g, b] = clean.toLowerCase();
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

export function isLightHexColor(hex) {
  const normalized = normalizeHexColor(hex, '');
  if (!normalized) return false;
  const clean = normalized.slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}
