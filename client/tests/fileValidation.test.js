import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_MODEL_FILE_SIZE_BYTES,
  formatFileSize,
  isLightHexColor,
  normalizeHexColor,
  validateModelFile,
} from '../src/utils/fileValidation.js';

test('validateModelFile rejects missing and empty files', () => {
  assert.equal(validateModelFile(null).valid, false);

  const emptyFile = { name: 'empty.glb', size: 0 };
  const emptyResult = validateModelFile(emptyFile);
  assert.equal(emptyResult.valid, false);
  assert.match(emptyResult.error, /empty/i);
});

test('validateModelFile rejects unsupported extensions and oversized files', () => {
  const badExt = validateModelFile({ name: 'product.obj', size: 1024 });
  assert.equal(badExt.valid, false);
  assert.match(badExt.error, /\.glb and \.gltf/i);

  const tooBig = validateModelFile({
    name: 'huge.glb',
    size: MAX_MODEL_FILE_SIZE_BYTES + 1,
  });
  assert.equal(tooBig.valid, false);
  assert.match(tooBig.error, /exceeds/i);
});

test('validateModelFile accepts valid .glb and .gltf files case-insensitively', () => {
  const glb = validateModelFile({ name: 'Chair.GLB', size: 2048 });
  assert.equal(glb.valid, true);
  assert.equal(glb.extension, 'glb');
  assert.equal(glb.formattedSize, '2.0 KB');

  const gltf = validateModelFile({ name: 'lamp.gltf', size: 512 });
  assert.equal(gltf.valid, true);
  assert.equal(gltf.extension, 'gltf');
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(500), '500 B');
  assert.equal(formatFileSize(1536), '1.5 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
  assert.equal(formatFileSize(-1), '—');
});

test('isLightHexColor and normalizeHexColor handle 3-digit and 6-digit hex', () => {
  assert.equal(normalizeHexColor('#FFF'), '#ffffff');
  assert.equal(isLightHexColor('#18181b'), false);
  assert.equal(isLightHexColor('#0f172a'), false);
  assert.equal(isLightHexColor('#e4e4e7'), true);
  assert.equal(isLightHexColor('#fff'), true);
});
