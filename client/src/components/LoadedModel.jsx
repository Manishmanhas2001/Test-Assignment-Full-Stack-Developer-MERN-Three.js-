import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const TARGET_MODEL_SIZE = 2.2;

function LoadedModel({ url, wireframe, onModelBoundsReady }) {
  const { scene } = useGLTF(url);

  // Clone scene and materials so wireframe toggles and transforms never mutate cached assets
  const { clonedScene, centerY } = useMemo(() => {
    const copy = scene.clone(true);

    copy.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (Array.isArray(child.material)) {
          child.material = child.material.map((mat) => mat.clone());
        } else if (child.material) {
          child.material = child.material.clone();
        }
      }
    });

    // Normalize arbitrary model scales and rest the model cleanly on y = 0
    const box = new THREE.Box3().setFromObject(copy);
    if (box.isEmpty()) {
      throw new Error('This 3D model contains no renderable mesh geometry.');
    }

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = TARGET_MODEL_SIZE / maxDim;

    copy.scale.setScalar(scale);
    copy.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    const normalizedHeight = size.y * scale;
    return {
      clonedScene: copy,
      centerY: Math.max(normalizedHeight / 2, 0.35),
    };
  }, [scene]);

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];
      materials.forEach((mat) => {
        mat.wireframe = wireframe;
        mat.needsUpdate = true;
      });
    });
  }, [clonedScene, wireframe]);

  useEffect(() => {
    if (onModelBoundsReady) {
      onModelBoundsReady(centerY);
    }
  }, [centerY, onModelBoundsReady]);

  // Dispose cloned materials on unmount or model swap to avoid GPU memory leaks
  useEffect(() => {
    return () => {
      clonedScene.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const materials = Array.isArray(child.material)
          ? child.material
          : [child.material];
        materials.forEach((mat) => mat.dispose());
      });
    };
  }, [clonedScene]);

  return <primitive object={clonedScene} />;
}

export default LoadedModel;
