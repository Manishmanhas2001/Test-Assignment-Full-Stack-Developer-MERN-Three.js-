import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from '../app.js';
import Model from '../models/Model.js';
import ViewerSettings from '../models/ViewerSettings.js';
import { UPLOADS_DIR } from '../middleware/uploadMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SAMPLE_GLB_PATH = path.resolve(
  __dirname,
  '../../client/public/models/sample-product.glb'
);

let server;
let baseUrl;
let modelsStore = [];
let settingsStore = null;

// Save originals to restore after test run
const origModelCreate = Model.create;
const origModelFind = Model.find;
const origModelExists = Model.exists;
const origModelFindByIdAndDelete = Model.findByIdAndDelete;
const origSettingsFindOne = ViewerSettings.findOne;
const origSettingsCreate = ViewerSettings.create;
const origSettingsFindById = ViewerSettings.findById;
const origSettingsUpdateMany = ViewerSettings.updateMany;

before(async () => {
  Model.create = async (doc) => {
    const record = {
      _id: '507f1f77bcf86cd799439011',
      ...doc,
      createdAt: new Date(),
    };
    modelsStore.unshift(record);
    return record;
  };
  Model.find = () => ({
    sort: async () => modelsStore,
  });
  Model.exists = async ({ _id }) =>
    modelsStore.some((m) => m._id === _id) ? { _id } : null;
  Model.findByIdAndDelete = async (id) => {
    const idx = modelsStore.findIndex((m) => m._id === id);
    if (idx === -1) return null;
    const [removed] = modelsStore.splice(idx, 1);
    return removed;
  };

  const populateSettings = (doc) => {
    if (!doc) return null;
    const modelObj = doc.modelId
      ? modelsStore.find((m) => m._id === doc.modelId) || null
      : null;
    return { ...doc, modelId: modelObj };
  };

  ViewerSettings.findOne = () => ({
    sort: () => ({
      populate: async () => populateSettings(settingsStore),
      then: (resolve) => resolve(settingsStore),
    }),
  });
  ViewerSettings.create = async (doc) => {
    settingsStore = {
      _id: '507f1f77bcf86cd799439022',
      ...doc,
      createdAt: new Date(),
      updatedAt: new Date(),
      save: async function save() {
        this.updatedAt = new Date();
        return this;
      },
    };
    return settingsStore;
  };
  ViewerSettings.findById = () => ({
    populate: async () => populateSettings(settingsStore),
  });
  ViewerSettings.updateMany = async (_filter, update) => {
    if (settingsStore && update?.$set?.modelId === null) {
      settingsStore.modelId = null;
    }
    return { modifiedCount: 1 };
  };

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://localhost:${server.address().port}`;
      resolve();
    });
  });
});

beforeEach(() => {
  modelsStore = [];
  settingsStore = null;
});

after(async () => {
  Model.create = origModelCreate;
  Model.find = origModelFind;
  Model.exists = origModelExists;
  Model.findByIdAndDelete = origModelFindByIdAndDelete;
  ViewerSettings.findOne = origSettingsFindOne;
  ViewerSettings.create = origSettingsCreate;
  ViewerSettings.findById = origSettingsFindById;
  ViewerSettings.updateMany = origSettingsUpdateMany;

  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health returns 200 ok with security headers and rejects disallowed CORS origin', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('x-powered-by'), null);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.data.status, 'ok');

  const corsRes = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://evil-site.example.com' },
  });
  assert.equal(corsRes.status, 403);
});

test('POST /api/models/upload rejects missing, wrong-field, and invalid-extension uploads', async () => {
  const noFileRes = await fetch(`${baseUrl}/api/models/upload`, {
    method: 'POST',
  });
  assert.equal(noFileRes.status, 400);

  const wrongFieldFd = new FormData();
  wrongFieldFd.append('file', new Blob(['abc']), 'chair.glb');
  const wrongFieldRes = await fetch(`${baseUrl}/api/models/upload`, {
    method: 'POST',
    body: wrongFieldFd,
  });
  assert.equal(wrongFieldRes.status, 400);
  const wrongFieldJson = await wrongFieldRes.json();
  assert.match(wrongFieldJson.message, /model/i);

  const badExtFd = new FormData();
  badExtFd.append('model', new Blob(['not-3d']), 'preview.png');
  const badExtRes = await fetch(`${baseUrl}/api/models/upload`, {
    method: 'POST',
    body: badExtFd,
  });
  assert.equal(badExtRes.status, 400);
});

test('POST /api/models/upload rejects spoofed GLB and external-URI GLTF without leaving files on disk', async () => {
  const beforeFiles = fs.readdirSync(UPLOADS_DIR);

  const fakeGlbFd = new FormData();
  fakeGlbFd.append('model', new Blob(['fake-binary-data-here']), 'spoofed.glb');
  const fakeGlbRes = await fetch(`${baseUrl}/api/models/upload`, {
    method: 'POST',
    body: fakeGlbFd,
  });
  assert.equal(fakeGlbRes.status, 400);

  const externalGltf = JSON.stringify({
    asset: { version: '2.0' },
    buffers: [{ uri: 'scene.bin', byteLength: 100 }],
  });
  const extGltfFd = new FormData();
  extGltfFd.append('model', new Blob([externalGltf]), 'external.gltf');
  const extGltfRes = await fetch(`${baseUrl}/api/models/upload`, {
    method: 'POST',
    body: extGltfFd,
  });
  assert.equal(extGltfRes.status, 400);
  const extGltfJson = await extGltfRes.json();
  assert.match(extGltfJson.message, /scene\.bin/);

  const afterFiles = fs.readdirSync(UPLOADS_DIR);
  assert.deepEqual(afterFiles, beforeFiles);
});

test('POST /api/models/upload, GET /api/models, and DELETE /api/models/:id lifecycle', async () => {
  const glbBytes = fs.readFileSync(SAMPLE_GLB_PATH);
  const fd = new FormData();
  fd.append(
    'model',
    new Blob([glbBytes], { type: 'model/gltf-binary' }),
    'sample-product.glb'
  );

  const uploadRes = await fetch(`${baseUrl}/api/models/upload`, {
    method: 'POST',
    body: fd,
  });
  assert.equal(uploadRes.status, 201);
  const uploadJson = await uploadRes.json();
  const uploaded = uploadJson.data;
  assert.equal(uploaded.fileType, 'glb');
  assert.ok(uploaded.fileUrl.endsWith(uploaded.storedFileName));

  const diskPath = path.join(UPLOADS_DIR, uploaded.storedFileName);
  assert.equal(fs.existsSync(diskPath), true);

  // Static serving check
  const staticRes = await fetch(uploaded.fileUrl);
  assert.equal(staticRes.status, 200);

  // List models
  const listRes = await fetch(`${baseUrl}/api/models`);
  assert.equal(listRes.status, 200);
  const listJson = await listRes.json();
  assert.equal(listJson.data.length, 1);

  // Delete model & verify file removed
  const delRes = await fetch(`${baseUrl}/api/models/${uploaded._id}`, {
    method: 'DELETE',
  });
  assert.equal(delRes.status, 200);
  assert.equal(fs.existsSync(diskPath), false);
});

test('POST /api/settings and GET /api/settings validate inputs and persist state', async () => {
  const malformedRes = await fetch(`${baseUrl}/api/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad-json',
  });
  assert.equal(malformedRes.status, 400);

  const badBgRes = await fetch(`${baseUrl}/api/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ backgroundColor: 'blue', wireframe: true }),
  });
  assert.equal(badBgRes.status, 400);

  const missingModelRes = await fetch(`${baseUrl}/api/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      backgroundColor: '#18181b',
      wireframe: false,
      modelId: '507f1f77bcf86cd799439099',
    }),
  });
  assert.equal(missingModelRes.status, 404);

  const createRes = await fetch(`${baseUrl}/api/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      backgroundColor: '#0f172a',
      wireframe: true,
      modelId: null,
    }),
  });
  assert.equal(createRes.status, 201);

  const getRes = await fetch(`${baseUrl}/api/settings`);
  assert.equal(getRes.status, 200);
  const getJson = await getRes.json();
  assert.equal(getJson.data.backgroundColor, '#0f172a');
  assert.equal(getJson.data.wireframe, true);
});
