import { memo } from 'react';
import ModelList from './ModelList.jsx';
import ModelUploader from './ModelUploader.jsx';
import { formatFileSize, normalizeHexColor } from '../utils/fileValidation.js';

const BACKGROUND_PRESETS = [
  { label: 'Obsidian Studio', value: '#18181b' },
  { label: 'Midnight Slate', value: '#0f172a' },
  { label: 'Warm Graphite', value: '#27272a' },
  { label: 'Showroom Light', value: '#f4f4f5' },
  { label: 'Pure White', value: '#ffffff' },
];

const ViewerControls = memo(function ViewerControls({
  backgroundColor,
  onBackgroundChange,
  wireframe,
  onToggleWireframe,
  onZoomIn,
  onZoomOut,
  onResetView,
  onSaveSettings,
  onFileSelect,
  onRestoreSample,
  onSelectModel,
  onDeleteModel,
  models = [],
  isInitializing,
  isUploading,
  uploadProgress,
  uploadError,
  isSaving,
  deletingId,
  lastSavedAt,
  modelInfo,
  isCustomModel,
  isOpen,
}) {
  return (
    <aside
      aria-label="Viewer Controls"
      className={`${
        isOpen ? 'flex' : 'hidden'
      } lg:flex flex-col w-full lg:w-80 xl:w-[350px] max-h-[46vh] lg:max-h-none shrink-0 border-t lg:border-t-0 lg:border-l border-zinc-800/90 bg-zinc-900/95 overflow-y-auto`}
    >
      <div className="p-4 sm:p-5 space-y-5 flex-1">
        {/* Upload Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Asset Upload
            </h2>
            <span className="text-[11px] text-zinc-500">GLB / GLTF</span>
          </div>

          <ModelUploader
            onFileSelect={onFileSelect}
            errorMessage={uploadError}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
          />

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-500">Active File</span>
              <span
                title={modelInfo.fileName}
                className="font-medium text-zinc-200 truncate max-w-[175px]"
              >
                {modelInfo.fileName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-500">Format &amp; Size</span>
              <span className="text-zinc-300 uppercase">
                {modelInfo.fileType} · {formatFileSize(modelInfo.fileSize)}
              </span>
            </div>
          </div>
        </section>

        <hr className="border-zinc-800/80" />

        {/* Product Catalog */}
        <ModelList
          models={models}
          activeModelId={modelInfo._id}
          isSampleActive={!isCustomModel}
          deletingId={deletingId}
          isInitializing={isInitializing}
          onSelectSample={onRestoreSample}
          onSelectModel={onSelectModel}
          onDeleteModel={onDeleteModel}
        />

        <hr className="border-zinc-800/80" />

        {/* Showroom Backdrop Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Studio Backdrop
            </h2>
            <span className="font-mono text-xs text-zinc-400">
              {backgroundColor}
            </span>
          </div>

          <div className="grid grid-cols-6 gap-2">
            {BACKGROUND_PRESETS.map((preset) => {
              const isSelected =
                backgroundColor.toLowerCase() === preset.value.toLowerCase();
              return (
                <button
                  key={preset.value}
                  type="button"
                  title={preset.label}
                  aria-label={`Set backdrop to ${preset.label}`}
                  onClick={() => onBackgroundChange(preset.value)}
                  style={{ backgroundColor: preset.value }}
                  className={`h-8 rounded-lg border transition-all ${
                    isSelected
                      ? 'border-indigo-400 ring-2 ring-indigo-400/40 scale-105'
                      : 'border-zinc-700 hover:border-zinc-500'
                  }`}
                />
              );
            })}

            <label
              title="Custom backdrop color"
              className="h-8 rounded-lg border border-zinc-700 hover:border-zinc-500 bg-zinc-800 flex items-center justify-center cursor-pointer overflow-hidden"
            >
              <input
                type="color"
                value={normalizeHexColor(backgroundColor)}
                onChange={(e) => onBackgroundChange(e.target.value)}
                aria-label="Pick custom background color"
                className="h-12 w-12 cursor-pointer border-0 bg-transparent p-0"
              />
            </label>
          </div>
        </section>

        <hr className="border-zinc-800/80" />

        {/* Display Mode Section */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Inspection Mode
          </h2>
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-3">
            <div>
              <p className="text-sm font-medium text-zinc-200">Wireframe</p>
              <p className="text-xs text-zinc-500">Inspect mesh topology</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={wireframe}
              aria-label="Toggle wireframe mode"
              onClick={onToggleWireframe}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                wireframe ? 'bg-indigo-500' : 'bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  wireframe ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        <hr className="border-zinc-800/80" />

        {/* Camera Controls Section */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Camera Controls
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onZoomIn}
              className="rounded-xl border border-zinc-700/80 bg-zinc-800/70 hover:bg-zinc-800 active:bg-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors"
            >
              Zoom In (+)
            </button>
            <button
              type="button"
              onClick={onZoomOut}
              className="rounded-xl border border-zinc-700/80 bg-zinc-800/70 hover:bg-zinc-800 active:bg-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors"
            >
              Zoom Out (-)
            </button>
          </div>
          <button
            type="button"
            onClick={onResetView}
            className="w-full rounded-xl border border-zinc-700/80 bg-zinc-800/40 hover:bg-zinc-800 active:bg-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors"
          >
            Reset Camera View
          </button>
        </section>
      </div>

      {/* Footer Save Action */}
      <div className="p-4 sm:p-5 border-t border-zinc-800/90 bg-zinc-900 space-y-2">
        <button
          type="button"
          onClick={onSaveSettings}
          disabled={isSaving}
          className="w-full rounded-xl bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-600 disabled:opacity-60 disabled:cursor-wait px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
        >
          {isSaving ? 'Saving Settings...' : 'Save Studio Settings'}
        </button>
        {lastSavedAt && (
          <p className="text-center text-[11px] text-zinc-500">
            Last saved at {new Date(lastSavedAt).toLocaleTimeString()}
          </p>
        )}
      </div>
    </aside>
  );
});

export default ViewerControls;
