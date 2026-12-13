import { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import ModelViewer from './components/ModelViewer.jsx';
import ViewerControls from './components/ViewerControls.jsx';
import { useStudioState } from './hooks/useStudioState.js';

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const {
    backgroundColor,
    setBackgroundColor,
    wireframe,
    setWireframe,
    modelInfo,
    models,
    isUploading,
    uploadProgress,
    uploadError,
    isSaving,
    deletingId,
    lastSavedAt,
    resetTrigger,
    zoomAction,
    statusMessage,
    handleFileSelect,
    handleSelectModel,
    handleDeleteModel,
    handleResetView,
    handleResetToDefault,
    handleZoomIn,
    handleZoomOut,
    handleSaveSettings,
  } = useStudioState();

  return (
    <div className="h-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <Navbar
        modelName={modelInfo.fileName}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      <main className="relative flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <ModelViewer
          modelUrl={modelInfo.url}
          backgroundColor={backgroundColor}
          wireframe={wireframe}
          modelInfo={modelInfo}
          resetTrigger={resetTrigger}
          zoomAction={zoomAction}
          onResetView={handleResetView}
          onResetToDefault={handleResetToDefault}
        />

        <ViewerControls
          backgroundColor={backgroundColor}
          onBackgroundChange={setBackgroundColor}
          wireframe={wireframe}
          onToggleWireframe={() => setWireframe((prev) => !prev)}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetView}
          onSaveSettings={handleSaveSettings}
          onFileSelect={handleFileSelect}
          onRestoreSample={handleResetToDefault}
          onSelectModel={handleSelectModel}
          onDeleteModel={handleDeleteModel}
          models={models}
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

        {statusMessage && (
          <div
            role="status"
            className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 lg:left-6 lg:translate-x-0 z-50 rounded-lg border border-zinc-700 bg-zinc-900/95 px-3.5 py-2 text-xs text-zinc-200 shadow-xl"
          >
            {statusMessage}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
