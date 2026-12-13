import { memo } from 'react';

const Navbar = memo(function Navbar({
  modelName,
  isSidebarOpen,
  onToggleSidebar,
}) {
  return (
    <header className="h-14 shrink-0 border-b border-zinc-800 bg-zinc-950/95 px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-8 w-8 rounded-lg bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-400 shrink-0">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
            <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
          </svg>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm sm:text-base font-semibold tracking-tight text-zinc-100 truncate">
              3D Product Studio
            </span>
            <span className="hidden sm:inline-flex items-center rounded-md bg-zinc-800/80 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 border border-zinc-700/60">
              Studio
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden md:flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="text-zinc-400">Active:</span>
          <span className="font-medium text-zinc-100 max-w-[180px] truncate">
            {modelName}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
        >
          <span>{isSidebarOpen ? 'Hide Controls' : 'Controls'}</span>
        </button>
      </div>
    </header>
  );
});

export default Navbar;
