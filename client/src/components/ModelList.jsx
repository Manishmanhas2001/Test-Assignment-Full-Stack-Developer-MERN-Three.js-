import { memo } from 'react';
import { formatFileSize } from '../utils/fileValidation.js';

const ModelList = memo(function ModelList({
  models,
  activeModelId,
  isSampleActive,
  deletingId,
  isInitializing,
  onSelectSample,
  onSelectModel,
  onDeleteModel,
}) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Product Catalog
        </h2>
        <span className="rounded-full bg-zinc-800/80 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
          {models.length + 1} items
        </span>
      </div>

      {/* Default Sample Item */}
      <button
        type="button"
        onClick={onSelectSample}
        className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
          isSampleActive
            ? 'border-indigo-500/60 bg-indigo-500/10 ring-1 ring-indigo-500/20'
            : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-[10px] font-semibold uppercase text-indigo-300 shrink-0">
            GLB
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-zinc-100 truncate">
              Studio Smart Speaker
            </p>
            <p className="text-[10px] text-zinc-500">
              Built-in sample · 31.6 KB
            </p>
          </div>
        </div>
        {isSampleActive && (
          <span className="h-2 w-2 rounded-full bg-indigo-400 shrink-0" />
        )}
      </button>

      {isInitializing ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-3 text-xs text-zinc-500">
          Syncing catalog from MongoDB...
        </div>
      ) : models.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950/30 px-3 py-3 text-center text-[11px] text-zinc-500">
          Upload a custom .glb or .gltf model to add it to your catalog.
        </div>
      ) : (
        <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {models.map((item) => {
            const isActive = activeModelId === item._id;
            const isDeleting = deletingId === item._id;
            return (
              <li
                key={item._id}
                className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-all ${
                  isActive
                    ? 'border-indigo-500/60 bg-indigo-500/10 ring-1 ring-indigo-500/20'
                    : 'border-zinc-800 bg-zinc-950/50 hover:border-zinc-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectModel(item)}
                  className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                  title={item.originalFileName}
                >
                  <span className="h-7 w-7 rounded-lg bg-zinc-800/90 border border-zinc-700/70 flex items-center justify-center text-[10px] font-semibold uppercase text-zinc-300 shrink-0">
                    {item.fileType}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-zinc-100 truncate">
                      {item.originalFileName}
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      {formatFileSize(item.fileSize)}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDeleteModel(item)}
                  aria-label={`Delete ${item.originalFileName}`}
                  title="Delete model"
                  className="shrink-0 rounded-lg p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-40 transition-colors"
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
  );
});

export default ModelList;
