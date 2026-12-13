import ModelUploader from './ModelUploader.jsx';
import { formatFileSize, normalizeHexColor } from '../utils/fileValidation.js';

const BACKGROUND_PRESETS = [
  { label: 'Studio Dark', value: '#18181b' },
  { label: 'Deep Slate', value: '#0f172a' },
  { label: 'Charcoal', value: '#27272a' },
  { label: 'Soft Light', value: '#e4e4e7' },
];

function ViewerControls({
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
      } lg:flex flex-col w-full lg:w-80 xl:w-[340px] max-h-[46vh] lg:max-h-none shrink-0 border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-900/95 overflow-y-auto`}
    >
      <div className="p-4 sm:p-5 space-y-5 flex-1">
        {/* Upload Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Product Model
            </h2>
            {isCustomModel && (
              <button
                type="button"
                onClick={onRestoreSample}
                className="text-[11px] font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Use Sample
              </button>
            )}
          </div>

          <ModelUploader
            onFileSelect={onFileSelect}
            errorMessage={uploadError}
            isUploading={isUploading}
            uploadProgress={uploadProgress}
          />

          <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 px-3 py-2.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-400">File</span>
              <span
                title={modelInfo.fileName}
                className="font-medium text-zinc-200 truncate max-w-[170px]"
              >
                {modelInfo.fileName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-400">Format</span>
              <span className="uppercase text-zinc-300">{modelInfo.fileType}</span>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-zinc-400">Size</span>
              <span className="text-zinc-300">
                {formatFileSize(modelInfo.fileSize)}
              </span>
            </div>
          </div>
        </section>

        <hr className="border-zinc-800" />

        {/* Uploaded Models Library */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Uploaded Library
            </h2>
            <span className="text-[11px] text-zinc-500">{models.length}</span>
          </div>

          {isInitializing ? (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950/40 px-3 py-3 text-xs text-zinc-500">
              Loading saved models...
            </div>
          ) : models.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950/30 px-3 py-3 text-center text-xs text-zinc-500">
              No custom models uploaded yet.
            </div>
          ) : (
            <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {models.map((item) => {
                const isActive = modelInfo._id === item._id;
                const isDeleting = deletingId === item._id;
                return (
                  <li
                    key={item._id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                      isActive
                        ? 'border-indigo-500/50 bg-indigo-500/10 text-zinc-100'
                        : 'border-zinc-800 bg-zinc-950/50 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectModel(item)}
                      className="flex-1 min-w-0 text-left truncate font-medium"
                      title={item.originalFileName}
                    >
                      {item.originalFileName}
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => onDeleteModel(item)}
                      aria-label={`Delete ${item.originalFileName}`}
                      title="Delete model"
                      className="shrink-0 rounded p-1 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-40 transition-colors"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="w-3.5 h-3.5"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 6h18M8 6V4h8v2m-1 0v14a1 1 0 01-1 1H10a1 1 0 01-1-1V6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <hr className="border-zinc-800" />

        {/* Background Color Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Background Color
            </h2>
            <span className="font-mono text-xs text-zinc-400">
              {backgroundColor}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {BACKGROUND_PRESETS.map((preset) => {
              const isSelected =
                backgroundColor.toLowerCase() === preset.value.toLowerCase();
              return (
                <button
                  key={preset.value}
                  type="button"
                  title={preset.label}
                  aria-label={`Set background to ${preset.label}`}
                  onClick={() => onBackgroundChange(preset.value)}
                  style={{ backgroundColor: preset.value }}
                  className={`h-9 rounded-lg border transition-all ${
                    isSelected
                      ? 'border-indigo-400 ring-2 ring-indigo-400/40'
                      : 'border-zinc-700 hover:border-zinc-500'
                  }`}
                />
              );
            })}

            <label
              title="Custom color"
              className="h-9 rounded-lg border border-zinc-700 hover:border-zinc-500 bg-zinc-800 flex items-center justify-center cursor-pointer overflow-hidden"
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

        <hr className="border-zinc-800" />

        {/* Display / Wireframe Section */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Display Mode
          </h2>
          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/60 px-3.5 py-3">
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

        <hr className="border-zinc-800" />

        {/* Camera Controls Section */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Camera Controls
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onZoomIn}
              className="rounded-lg border border-zinc-700 bg-zinc-800/70 hover:bg-zinc-800 active:bg-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors"
            >
              Zoom In (+)
            </button>
            <button
              type="button"
              onClick={onZoomOut}
              className="rounded-lg border border-zinc-700 bg-zinc-800/70 hover:bg-zinc-800 active:bg-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors"
            >
              Zoom Out (-)
            </button>
          </div>
          <button
            type="button"
            onClick={onResetView}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800/40 hover:bg-zinc-800 active:bg-zinc-700 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors"
          >
            Reset Camera View
          </button>
        </section>
      </div>

      {/* Footer Save Action */}
      <div className="p-4 sm:p-5 border-t border-zinc-800 bg-zinc-900 space-y-2">
        <button
          type="button"
          onClick={onSaveSettings}
          disabled={isSaving}
          className="w-full rounded-xl bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-600 disabled:opacity-60 disabled:cursor-wait px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
        >
          {isSaving ? 'Saving Settings...' : 'Save Settings'}
        </button>
        {lastSavedAt && (
          <p className="text-center text-[11px] text-zinc-500">
            Last saved: {new Date(lastSavedAt).toLocaleTimeString()}
          </p>
        )}
      </div>
    </aside>
  );
}

export default ViewerControls;
