import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface WebGLBackdropProps {
  activeView: 'home' | 'grid' | 'pdp';
  scrollProgress?: number;
}

const _targetPos = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function WebGLBackdrop({ activeView, scrollProgress = 0 }: WebGLBackdropProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ activeView, scrollProgress, pointerX: 0, pointerY: 0 });

  useEffect(() => {
    stateRef.current.activeView = activeView;
    stateRef.current.scrollProgress = scrollProgress;
  }, [activeView, scrollProgress]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F6F5F2');
    scene.fog = new THREE.Fog('#F6F5F2', 8, 22);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50,
    );
    camera.position.set(0, 0, 9.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight('#ffffff', '#dfd9ce', 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff6eb', 1.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    // Subtle sculptural brushed-platinum orbital rings + floating alabaster silk plane
    const sculpturalGroup = new THREE.Group();
    scene.add(sculpturalGroup);

    const ringMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#DDD8CF'),
      metalness: 0.72,
      roughness: 0.28,
      transparent: true,
      opacity: 0.34,
    });

    const outerRingGeo = new THREE.TorusGeometry(4.2, 0.012, 16, 128);
    const outerRing = new THREE.Mesh(outerRingGeo, ringMaterial);
    outerRing.rotation.x = Math.PI * 0.14;
    sculpturalGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(2.85, 0.008, 12, 108);
    const innerRing = new THREE.Mesh(innerRingGeo, ringMaterial);
    innerRing.rotation.x = -Math.PI * 0.18;
    innerRing.rotation.y = Math.PI * 0.1;
    sculpturalGroup.add(innerRing);

    // Subtle undulating silk cloth ribbon behind the studio showcase
    const clothGeo = new THREE.PlaneGeometry(14, 7, 48, 24);
    const clothBasePos = new Float32Array(clothGeo.attributes.position.array);
    const clothMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EFECE5'),
      roughness: 0.85,
      metalness: 0.05,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42,
    });
    const clothMesh = new THREE.Mesh(clothGeo, clothMat);
    clothMesh.position.z = -3.4;
    scene.add(clothMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      stateRef.current.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const { activeView: view, pointerX, pointerY, scrollProgress: sp } = stateRef.current;

      const targetZ = view === 'pdp' ? 8.2 : view === 'grid' ? 9.8 : 9.5;
      const targetRotY = pointerX * 0.14 + sp * 0.25;
      const targetRotX = pointerY * 0.08;

      _targetPos.set(pointerX * 0.25, pointerY * 0.18, targetZ);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 3.2, delta);
      camera.lookAt(0, 0, 0);

      if (!prefersReducedMotion) {
        sculpturalGroup.rotation.y = THREE.MathUtils.damp(sculpturalGroup.rotation.y, targetRotY + elapsed * 0.04, 3, delta);
        sculpturalGroup.rotation.x = THREE.MathUtils.damp(sculpturalGroup.rotation.x, targetRotX, 3, delta);
        innerRing.rotation.z = elapsed * 0.06;

        const posAttr = clothGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = clothBasePos[i * 3];
          const by = clothBasePos[i * 3 + 1];
          const wave =
            Math.sin(bx * 0.45 + elapsed * 0.55) * 0.22 +
            Math.cos(by * 0.6 + elapsed * 0.4) * 0.14;
          posAttr.setZ(i, wave);
        }
        posAttr.needsUpdate = true;
        clothGeo.computeVertexNormals();
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      outerRingGeo.dispose();
      innerRingGeo.dispose();
      ringMaterial.dispose();
      clothGeo.dispose();
      clothMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
}
