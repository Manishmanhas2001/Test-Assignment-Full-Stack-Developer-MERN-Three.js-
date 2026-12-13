import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Grid, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import LoadedModel from './LoadedModel.jsx';
import ViewerErrorBoundary from './ViewerErrorBoundary.jsx';
import { isLightHexColor } from '../utils/fileValidation.js';

const DEFAULT_CAMERA_OFFSET = new THREE.Vector3(2.8, 1.9, 3.2);
const MIN_CAMERA_DISTANCE = 1.1;
const MAX_CAMERA_DISTANCE = 14;

function SuspenseTracker({ onLoadingChange }) {
  useEffect(() => {
    onLoadingChange(true);
    return () => onLoadingChange(false);
  }, [onLoadingChange]);

  return null;
}

function StudioLighting() {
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

      {/* Local procedural softboxes so PBR metals reflect cleanly without external HDR fetches */}
      <Environment resolution={256}>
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
}

function ModelViewer({
  modelUrl,
  backgroundColor,
  wireframe,
  modelInfo,
  resetTrigger,
  zoomAction,
  onResetView,
  onResetToDefault,
}) {
  const controlsRef = useRef(null);
  const [targetY, setTargetY] = useState(0.75);
  const [isLoading, setIsLoading] = useState(false);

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
      setTargetY(centerY);
      applyCameraReset(centerY);
    },
    [applyCameraReset]
  );

  useEffect(() => {
    if (resetTrigger > 0) {
      applyCameraReset(targetY);
    }
  }, [resetTrigger, targetY, applyCameraReset]);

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

  return (
    <section
      aria-label="3D Product Viewport"
      style={{ backgroundColor }}
      className="relative flex-1 min-h-[340px] overflow-hidden select-none"
    >
      <ViewerErrorBoundary
        resetKey={modelUrl}
        onResetToDefault={onResetToDefault}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{
            position: [
              DEFAULT_CAMERA_OFFSET.x,
              DEFAULT_CAMERA_OFFSET.y,
              DEFAULT_CAMERA_OFFSET.z,
            ],
            fov: 45,
            near: 0.05,
            far: 100,
          }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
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

          <Grid
            position={[0, 0, 0]}
            args={[14, 14]}
            cellSize={0.5}
            cellThickness={0.6}
            cellColor={isLightBg ? '#a1a1aa' : '#52525b'}
            sectionSize={2}
            sectionThickness={1}
            sectionColor={isLightBg ? '#71717a' : '#71717a'}
            fadeDistance={16}
            fadeStrength={1.5}
            infiniteGrid
          />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            target={[0, targetY, 0]}
            enableDamping
            dampingFactor={0.08}
            minDistance={MIN_CAMERA_DISTANCE}
            maxDistance={MAX_CAMERA_DISTANCE}
            maxPolarAngle={Math.PI / 2 + 0.08}
          />
        </Canvas>
      </ViewerErrorBoundary>

      {/* Loading Indicator Overlay */}
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-zinc-950/45 backdrop-blur-[2px]">
          <div className="flex items-center gap-3 rounded-xl border border-zinc-700/80 bg-zinc-900/95 px-4 py-2.5 shadow-xl">
            <span className="h-4 w-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
            <span className="text-xs font-medium text-zinc-200">
              Loading 3D model...
            </span>
          </div>
        </div>
      )}

      {/* Bottom-left active model badge */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-lg border border-white/10 bg-zinc-950/80 backdrop-blur-md px-3 py-1.5 text-xs text-zinc-300">
        <span className="font-medium text-zinc-100 truncate max-w-[200px]">
          {modelInfo.fileName}
        </span>
        <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-zinc-400">
          {modelInfo.fileType}
        </span>
      </div>

      {/* Bottom-right interaction hint & quick camera reset */}
      <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2">
        <span className="hidden sm:inline-flex items-center rounded-lg border border-white/10 bg-zinc-950/70 backdrop-blur-md px-2.5 py-1.5 text-[11px] text-zinc-400">
          Drag: Orbit · Scroll: Zoom · Right-drag: Pan
        </span>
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
