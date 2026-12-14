import { memo, useRef } from 'react';

const Navbar = memo(function Navbar({
  modelName,
  isUploading,
  isSidebarOpen,
  onToggleSidebar,
  onQuickUpload,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file && onQuickUpload) {
      onQuickUpload(file);
    }
    event.target.value = '';
  };

  return (
    <header className="h-14 shrink-0 border-b border-zinc-800/90 bg-zinc-950/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500/25 to-violet-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0 shadow-sm">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-5 h-5"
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
            <span className="hidden sm:inline-flex items-center rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300 border border-indigo-500/25">
              Showroom
            </span>
          </div>
          <p className="hidden sm:block text-[11px] text-zinc-500 leading-none mt-0.5">
            Interactive 3D Product Configurator
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="hidden md:flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-xs text-zinc-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
          <span className="text-zinc-500">Product:</span>
          <span className="font-medium text-zinc-100 max-w-[180px] truncate">
            {modelName}
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".glb,.gltf"
          onChange={handleFileChange}
          disabled={isUploading}
          className="hidden"
          aria-label="Quick upload 3D model"
        />

        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 active:bg-indigo-600 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="w-3.5 h-3.5"
            aria-hidden="true"
          >
            <path
              d="M12 16V4m0 0l-4 4m4-4l4 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"
              strokeLinecap="round"
            />
          </svg>
          <span className="hidden xs:inline sm:inline">
            {isUploading ? 'Uploading...' : 'Upload Model'}
          </span>
          <span className="sm:hidden">{isUploading ? '...' : 'Upload'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
        >
          <span>{isSidebarOpen ? 'Hide' : 'Studio'}</span>
        </button>
      </div>
    </header>
  );
});

export default Navbar;
