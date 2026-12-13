import { useCallback, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import ModelViewer from './components/ModelViewer.jsx';
import ViewerControls from './components/ViewerControls.jsx';
import { useStudioState } from './hooks/useStudioState.js';

const TOAST_STYLES = {
  success: 'border-emerald-500/40 bg-emerald-950/90 text-emerald-200',
  error: 'border-red-500/40 bg-red-950/90 text-red-200',
  info: 'border-zinc-700 bg-zinc-900/95 text-zinc-200',
};

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const {
    backgroundColor,
    setBackgroundColor,
    wireframe,
    setWireframe,
    modelInfo,
    models,
    isInitializing,
    isUploading,
    uploadProgress,
    uploadError,
    isSaving,
    deletingId,
    lastSavedAt,
    resetTrigger,
    zoomAction,
    status,
    clearStatus,
    handleFileSelect,
    handleSelectModel,
    handleDeleteModel,
    handleResetView,
    handleResetToDefault,
    handleZoomIn,
    handleZoomOut,
    handleSaveSettings,
  } = useStudioState();

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const handleToggleWireframe = useCallback(() => {
    setWireframe((prev) => !prev);
  }, [setWireframe]);

  return (
    <div className="h-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <Navbar
        modelName={modelInfo.fileName}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={handleToggleSidebar}
      />

      <main className="relative flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <ModelViewer
          modelUrl={modelInfo.url}
          backgroundColor={backgroundColor}
          wireframe={wireframe}
          modelInfo={modelInfo}
          isInitializing={isInitializing}
          resetTrigger={resetTrigger}
          zoomAction={zoomAction}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetView}
          onResetToDefault={handleResetToDefault}
        />

        <ViewerControls
          backgroundColor={backgroundColor}
          onBackgroundChange={setBackgroundColor}
          wireframe={wireframe}
          onToggleWireframe={handleToggleWireframe}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetView}
          onSaveSettings={handleSaveSettings}
          onFileSelect={handleFileSelect}
          onRestoreSample={handleResetToDefault}
          onSelectModel={handleSelectModel}
          onDeleteModel={handleDeleteModel}
          models={models}
          isInitializing={isInitializing}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          uploadError={uploadError}
          isSaving={isSaving}
          deletingId={deletingId}
          lastSavedAt={lastSavedAt}
          modelInfo={modelInfo}
          isCustomModel={!modelInfo.isSample}
          isOpen={isSidebarOpen}
        />

        {status && (
          <div
            role="status"
            className={`fixed top-16 right-4 lg:top-auto lg:bottom-5 lg:right-auto lg:left-6 z-50 flex items-center gap-2.5 rounded-lg border px-3.5 py-2 text-xs shadow-xl backdrop-blur-md ${
              TOAST_STYLES[status.type] || TOAST_STYLES.info
            }`}
          >
            <span>{status.message}</span>
            <button
              type="button"
              onClick={clearStatus}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100 transition-opacity"
            >
              ×
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
