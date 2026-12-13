function ModelViewer({ backgroundColor, wireframe, modelInfo, onResetView }) {
  return (
    <section
      aria-label="3D Product Viewport"
      style={{ backgroundColor }}
      className="relative flex-1 min-h-[340px] flex items-center justify-center overflow-hidden transition-colors duration-200"
    >
      <div className="studio-grid-bg pointer-events-none absolute inset-0" />

      {/* Viewport placeholder prior to Three.js Canvas integration in Phase 4 */}
      <div className="relative z-10 mx-4 max-w-md w-full rounded-2xl border border-white/10 bg-zinc-950/75 backdrop-blur-md p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 h-11 w-11 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center text-indigo-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="w-6 h-6"
            aria-hidden="true"
          >
            <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
            <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
          </svg>
        </div>
        <h2 className="text-sm font-semibold text-zinc-100">
          3D Viewport Ready
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
          Three.js WebGL canvas, OrbitControls, lighting, and auto-fit framing
          will mount here in Phase 4.
        </p>
        <div className="mt-4 inline-flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 text-[11px] text-zinc-300">
          <span>
            BG: <strong className="font-mono text-zinc-100">{backgroundColor}</strong>
          </span>
          <span className="text-zinc-700">|</span>
          <span>
            Wireframe:{' '}
            <strong className="text-zinc-100">{wireframe ? 'ON' : 'OFF'}</strong>
          </span>
        </div>
      </div>

      {/* Bottom-left active model badge */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 text-xs text-zinc-300">
        <span className="font-medium text-zinc-100 truncate max-w-[200px]">
          {modelInfo.fileName}
        </span>
        <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-zinc-400">
          {modelInfo.fileType}
        </span>
      </div>

      {/* Bottom-right quick camera action */}
      <div className="absolute bottom-4 right-4 z-10">
        <button
          type="button"
          onClick={onResetView}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 transition-colors"
        >
          Reset View
        </button>
      </div>
    </section>
  );
}

export default ModelViewer;
