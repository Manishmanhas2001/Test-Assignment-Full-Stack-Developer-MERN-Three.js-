import { memo } from 'react';

const ModelList = memo(function ModelList({
  models,
  activeModelId,
  deletingId,
  isInitializing,
  onSelectModel,
  onDeleteModel,
}) {
  return (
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
            const isActive = activeModelId === item._id;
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
  );
});

export default ModelList;
