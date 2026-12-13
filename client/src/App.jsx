import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import ModelViewer from './components/ModelViewer.jsx';
import ViewerControls from './components/ViewerControls.jsx';
import { validateModelFile } from './utils/fileValidation.js';

const DEFAULT_MODEL = {
  fileName: 'sample-product.glb',
  fileType: 'glb',
  fileSize: 32356,
  url: '/models/sample-product.glb',
  isBlob: false,
};

function App() {
  const [backgroundColor, setBackgroundColor] = useState('#18181b');
  const [wireframe, setWireframe] = useState(false);
  const [modelInfo, setModelInfo] = useState(DEFAULT_MODEL);
  const [uploadError, setUploadError] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [zoomAction, setZoomAction] = useState({ direction: 'in', seq: 0 });
  const [statusMessage, setStatusMessage] = useState('');
  const toastTimerRef = useRef(null);

  const showTransientStatus = (message) => {
    setStatusMessage(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setStatusMessage('');
    }, 3000);
  };

  useEffect(() => {
    const currentUrl = modelInfo.url;
    return () => {
      if (modelInfo.isBlob && currentUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(currentUrl);
      }
    };
  }, [modelInfo.url, modelInfo.isBlob]);

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleFileSelect = (file) => {
    const validation = validateModelFile(file);
    if (!validation.valid) {
      setUploadError(validation.error);
      return;
    }

    setUploadError('');
    const objectUrl = URL.createObjectURL(file);

    setModelInfo({
      fileName: file.name,
      fileType: validation.extension,
      fileSize: file.size,
      url: objectUrl,
      isBlob: true,
    });
    setResetTrigger((prev) => prev + 1);
    showTransientStatus(`Previewing "${file.name}" locally (API upload connects in Phase 9)`);
  };

  const handleResetView = () => {
    setResetTrigger((prev) => prev + 1);
  };

  const handleResetToDefault = () => {
    setUploadError('');
    setModelInfo(DEFAULT_MODEL);
    setResetTrigger((prev) => prev + 1);
  };

  const handleZoomIn = () => {
    setZoomAction((prev) => ({ direction: 'in', seq: prev.seq + 1 }));
  };

  const handleZoomOut = () => {
    setZoomAction((prev) => ({ direction: 'out', seq: prev.seq + 1 }));
  };

  const handleSaveSettings = () => {
    showTransientStatus('Settings persistence will connect to MongoDB in Phase 9');
  };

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
          uploadError={uploadError}
          modelInfo={modelInfo}
          isCustomModel={modelInfo.isBlob}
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
