import { memo, useRef, useState } from 'react';
import { MAX_MODEL_FILE_SIZE_MB } from '../utils/fileValidation.js';

const ModelUploader = memo(function ModelUploader({
  onFileSelect,
  errorMessage,
  isUploading = false,
  uploadProgress = 0,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleClick = () => {
    if (!isUploading) {
      fileInputRef.current?.click();
    }
  };

  const processFile = (file) => {
    if (file && !isUploading && onFileSelect) {
      onFileSelect(file);
    }
  };

  const handleChange = (event) => {
    const file = event.target.files?.[0];
    processFile(file);
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isUploading) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer?.files?.[0];
    processFile(file);
  };

  return (
    <div className="space-y-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleChange}
        disabled={isUploading}
        className="hidden"
        aria-label="Upload 3D model file"
      />
      <button
        type="button"
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        disabled={isUploading}
        className={`w-full flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-4 text-center transition-colors ${
          isUploading
            ? 'border-indigo-500/40 bg-indigo-500/5 text-zinc-300 cursor-wait'
            : isDragging
              ? 'border-indigo-400 bg-indigo-500/10 text-indigo-200'
              : 'border-zinc-700 bg-zinc-800/50 hover:bg-zinc-800 hover:border-indigo-400/60 text-zinc-100'
        }`}
      >
        <div className="flex items-center gap-2 text-sm font-medium">
          {isUploading ? (
            <span className="h-4 w-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="w-4 h-4 text-indigo-400"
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
          )}
          <span>
            {isUploading
              ? `Uploading... ${uploadProgress}%`
              : isDragging
                ? 'Drop 3D model here'
                : 'Upload 3D Model'}
          </span>
        </div>
        <span className="text-[11px] text-zinc-400">
          Click or drag &amp; drop (.glb / .gltf, max {MAX_MODEL_FILE_SIZE_MB} MB)
        </span>
      </button>

      {isUploading && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
          <div
            className="h-full bg-indigo-500 transition-all duration-150"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs text-red-300"
        >
          {errorMessage}
        </p>
      )}

      <p className="text-[11px] text-zinc-500 leading-snug">
        Use <span className="text-zinc-300">.glb</span> for best compatibility.
        External-resource <span className="text-zinc-300">.gltf</span> files
        require embedded buffers/textures.
      </p>
    </div>
  );
});

export default ModelUploader;
