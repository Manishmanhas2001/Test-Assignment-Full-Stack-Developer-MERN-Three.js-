import { memo, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Grid, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import LoadedModel from './LoadedModel.jsx';
import ViewerErrorBoundary from './ViewerErrorBoundary.jsx';
import { formatFileSize, isLightHexColor } from '../utils/fileValidation.js';

const DEFAULT_CAMERA_OFFSET = new THREE.Vector3(2.8, 1.9, 3.2);
const MIN_CAMERA_DISTANCE = 1.1;
const MAX_CAMERA_DISTANCE = 14;
const CANVAS_CAMERA_CONFIG = {
  position: [
    DEFAULT_CAMERA_OFFSET.x,
    DEFAULT_CAMERA_OFFSET.y,
    DEFAULT_CAMERA_OFFSET.z,
  ],
  fov: 45,
  near: 0.05,
  far: 100,
};
const CANVAS_GL_CONFIG = {
  antialias: true,
  toneMapping: THREE.ACESFilmicToneMapping,
};

function SuspenseTracker({ onLoadingChange }) {
  useEffect(() => {
    onLoadingChange(true);
    return () => onLoadingChange(false);
  }, [onLoadingChange]);

  return null;
}

const StudioLighting = memo(function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#f4f4f5', '#27272a', 0.4]} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-4, 4, -4]} intensity={0.55} color="#c7d2fe" />

      {/* Bake procedural softbox reflections once (frames={1}) to avoid per-frame cubemap cost */}
      <Environment frames={1} resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 5, 3]}
          scale={[6, 3, 1]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[-5, 2, -2]}
          scale={[4, 4, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          position={[4, 3, -3]}
          scale={3}
          rotation={[0, -Math.PI / 3, 0]}
        />
      </Environment>
    </>
  );
});

const ModelViewer = memo(function ModelViewer({
  modelUrl,
  backgroundColor,
  wireframe,
  autoRotate,
  showGrid,
  modelInfo,
  isInitializing,
  resetTrigger,
  zoomAction,
  onToggleAutoRotate,
  onToggleGrid,
  onZoomIn,
  onZoomOut,
  onResetView,
  onResetToDefault,
}) {
  const controlsRef = useRef(null);
  const targetYRef = useRef(0.75);
  const [canvasEl, setCanvasEl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const isLightBg = isLightHexColor(backgroundColor);

  const applyCameraReset = useCallback((centerYValue) => {
    const controls = controlsRef.current;
    if (!controls) return;

    controls.target.set(0, centerYValue, 0);
    controls.object.position.set(
      DEFAULT_CAMERA_OFFSET.x,
      centerYValue + DEFAULT_CAMERA_OFFSET.y - 0.75,
      DEFAULT_CAMERA_OFFSET.z
    );
    controls.update();
  }, []);

  const handleModelBoundsReady = useCallback(
    (centerY) => {
      targetYRef.current = centerY;
      applyCameraReset(centerY);
    },
    [applyCameraReset]
  );

  useEffect(() => {
    if (resetTrigger > 0) {
      applyCameraReset(targetYRef.current);
    }
  }, [resetTrigger, applyCameraReset]);

  useEffect(() => {
    if (!zoomAction || zoomAction.seq === 0) return;
    const controls = controlsRef.current;
    if (!controls) return;

    const camera = controls.object;
    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length();
    if (currentDist === 0) return;

    const factor = zoomAction.direction === 'in' ? 0.8 : 1.25;
    const nextDist = THREE.MathUtils.clamp(
      currentDist * factor,
      MIN_CAMERA_DISTANCE,
      MAX_CAMERA_DISTANCE
    );

    offset.setLength(nextDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }, [zoomAction]);

  useEffect(() => {
    if (!canvasEl) return undefined;

    const handleLost = (e) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleRestored = () => {
      setContextLost(false);
    };

    canvasEl.addEventListener('webglcontextlost', handleLost);
    canvasEl.addEventListener('webglcontextrestored', handleRestored);

    return () => {
      canvasEl.removeEventListener('webglcontextlost', handleLost);
      canvasEl.removeEventListener('webglcontextrestored', handleRestored);
    };
  }, [canvasEl]);

  return (
    <section
      aria-label="3D Product Viewport"
      style={{ backgroundColor }}
      className="relative flex-1 min-h-[45vh] lg:min-h-0 overflow-hidden select-none transition-colors duration-200"
    >
      <ViewerErrorBoundary
        resetKey={modelUrl}
        onResetToDefault={onResetToDefault}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={CANVAS_CAMERA_CONFIG}
          gl={CANVAS_GL_CONFIG}
          onCreated={({ gl }) => setCanvasEl(gl.domElement)}
        >
          <color attach="background" args={[backgroundColor]} />

          <StudioLighting />

          {modelUrl && (
            <Suspense
              fallback={<SuspenseTracker onLoadingChange={setIsLoading} />}
            >
              <LoadedModel
                url={modelUrl}
                wireframe={wireframe}
                onModelBoundsReady={handleModelBoundsReady}
              />
            </Suspense>
          )}

          {/* Subtle ground plane to catch soft product shadow */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.002, 0]}
            receiveShadow
          >
            <planeGeometry args={[20, 20]} />
            <shadowMaterial transparent opacity={isLightBg ? 0.16 : 0.28} />
          </mesh>

          {showGrid && (
            <Grid
              position={[0, 0, 0]}
              args={[14, 14]}
              cellSize={0.5}
              cellThickness={0.6}
              cellColor={isLightBg ? '#a1a1aa' : '#52525b'}
              sectionSize={2}
              sectionThickness={1}
              sectionColor="#71717a"
              fadeDistance={16}
              fadeStrength={1.5}
              infiniteGrid
            />
          )}

          <OrbitControls
            ref={controlsRef}
            makeDefault
            autoRotate={autoRotate}
            autoRotateSpeed={1.6}
            enableDamping
            dampingFactor={0.08}
            minDistance={MIN_CAMERA_DISTANCE}
            maxDistance={MAX_CAMERA_DISTANCE}
            maxPolarAngle={Math.PI / 2 + 0.08}
          />
        </Canvas>
      </ViewerErrorBoundary>

      {/* Top-left subtle showroom interaction badge */}
      <div className="pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-10 hidden sm:inline-flex items-center gap-2 rounded-full border border-white/10 bg-zinc-950/65 backdrop-blur-md px-3 py-1 text-[11px] text-zinc-300">
        <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
        <span>Drag to orbit · Scroll to zoom · Right-drag to pan</span>
      </div>

      {/* Loading Indicator Overlay */}
      {(isLoading || isInitializing) && !contextLost && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-zinc-950/45 backdrop-blur-[2px]">
          <div className="flex items-center gap-3 rounded-xl border border-zinc-700/80 bg-zinc-900/95 px-4 py-2.5 shadow-xl">
            <span className="h-4 w-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
            <span className="text-xs font-medium text-zinc-200">
              {isInitializing ? 'Restoring studio...' : 'Loading 3D model...'}
            </span>
          </div>
        </div>
      )}

      {/* WebGL Context Lost Overlay */}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-zinc-950/90 p-6 text-center">
          <div className="max-w-sm rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm font-semibold text-zinc-100">
              WebGL Context Interrupted
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Graphics rendering was paused by the browser. Reload the page if
              the viewport does not resume automatically.
            </p>
          </div>
        </div>
      )}

      {/* Bottom-left active product telemetry card */}
      <div className="pointer-events-none absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-10 flex items-center gap-2.5 rounded-xl border border-white/10 bg-zinc-950/80 backdrop-blur-md px-3 py-2 text-xs text-zinc-300 shadow-lg">
        <div className="min-w-0">
          <p className="font-medium text-zinc-100 truncate max-w-[140px] sm:max-w-[210px]">
            {modelInfo.fileName}
          </p>
          <p className="text-[10px] text-zinc-400">
            {formatFileSize(modelInfo.fileSize)}
          </p>
        </div>
        <span className="rounded-md bg-indigo-500/15 border border-indigo-400/25 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
          {modelInfo.fileType}
        </span>
      </div>

      {/* Bottom-right showroom quick toolbar */}
      <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 flex items-center gap-1.5 sm:gap-2">
        <div className="inline-flex items-center rounded-xl border border-white/10 bg-zinc-950/80 backdrop-blur-md overflow-hidden shadow-lg">
          <button
            type="button"
            onClick={onToggleAutoRotate}
            aria-pressed={autoRotate}
            title="Toggle 360° turntable spin"
            className={`px-2.5 py-1.5 text-xs font-medium transition-colors border-r border-white/10 ${
              autoRotate
                ? 'bg-indigo-500/25 text-indigo-200'
                : 'text-zinc-300 hover:bg-zinc-900'
            }`}
          >
            360°
          </button>
          <button
            type="button"
            onClick={onToggleGrid}
            aria-pressed={showGrid}
            title="Toggle floor grid"
            className={`hidden sm:inline-block px-2.5 py-1.5 text-xs font-medium transition-colors border-r border-white/10 ${
              showGrid
                ? 'bg-zinc-800/80 text-zinc-100'
                : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            Grid
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            title="Zoom in"
            aria-label="Zoom in"
            className="px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 transition-colors border-r border-white/10"
          >
            +
          </button>
          <button
            type="button"
            onClick={onZoomOut}
            title="Zoom out"
            aria-label="Zoom out"
            className="px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 transition-colors border-r border-white/10"
          >
            -
          </button>
          <button
            type="button"
            onClick={onResetView}
            className="px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-900 transition-colors"
          >
            Reset View
          </button>
        </div>
      </div>
    </section>
  );
});

export default ModelViewer;
