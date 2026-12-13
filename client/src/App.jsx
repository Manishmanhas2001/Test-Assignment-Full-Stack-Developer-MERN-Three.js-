import { useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import ModelViewer from './components/ModelViewer.jsx';
import ViewerControls from './components/ViewerControls.jsx';

const DEFAULT_MODEL = {
  fileName: 'sample-product.glb',
  fileType: 'glb',
  url: '/models/sample-product.glb',
};

function App() {
  const [backgroundColor, setBackgroundColor] = useState('#18181b');
  const [wireframe, setWireframe] = useState(false);
  const [modelInfo, setModelInfo] = useState(DEFAULT_MODEL);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const toastTimerRef = useRef(null);

  const showTransientStatus = (message) => {
    setStatusMessage(message);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setStatusMessage('');
    }, 2500);
  };

  const handleFileSelect = (file) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'glb';
    setModelInfo((prev) => ({
      ...prev,
      fileName: file.name,
      fileType: ext,
    }));
    showTransientStatus(`Selected "${file.name}" (upload & preview wiring in Phase 5/9)`);
  };

  const handleResetView = () => {
    setResetTrigger((prev) => prev + 1);
  };

  const handleResetToDefault = () => {
    setModelInfo(DEFAULT_MODEL);
    setResetTrigger((prev) => prev + 1);
  };

  const handleZoomIn = () => {
    showTransientStatus('Zoom controls will connect to OrbitControls in Phase 5');
  };

  const handleZoomOut = () => {
    showTransientStatus('Zoom controls will connect to OrbitControls in Phase 5');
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
          modelInfo={modelInfo}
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
