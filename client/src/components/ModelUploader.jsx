import { useRef } from 'react';

function ModelUploader({ onFileSelect }) {
  const fileInputRef = useRef(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    if (file && onFileSelect) {
      onFileSelect(file);
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleChange}
        className="hidden"
        aria-label="Upload 3D model file"
      />
      <button
        type="button"
        onClick={handleClick}
        className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-700 bg-zinc-800/50 hover:bg-zinc-800 hover:border-indigo-400/60 px-4 py-3 text-sm font-medium text-zinc-100 transition-colors"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="w-4 h-4 text-indigo-400"
          aria-hidden="true"
        >
          <path d="M12 16V4m0 0l-4 4m4-4l4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" strokeLinecap="round" />
        </svg>
        <span>Upload 3D Model</span>
      </button>
      <p className="text-[11px] text-zinc-500 leading-snug">
        Supports <span className="text-zinc-300">.glb</span> (recommended) and
        self-contained <span className="text-zinc-300">.gltf</span> files.
      </p>
    </div>
  );
}

export default ModelUploader;
