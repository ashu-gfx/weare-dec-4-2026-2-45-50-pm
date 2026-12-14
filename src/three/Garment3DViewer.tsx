import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { GarmentModelType } from '../data/catalog';

interface Garment3DViewerProps {
  modelType: GarmentModelType;
  accentColor: string;
}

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

function createWeaveTexture(baseHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 256; i += 4) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.05)';
  for (let i = 2; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i + 8);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
  grad.addColorStop(0, 'rgba(23, 22, 21, 0.36)');
  grad.addColorStop(0.5, 'rgba(23, 22, 21, 0.12)');
  grad.addColorStop(1, 'rgba(23, 22, 21, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildGarmentSculpture(
  modelType: GarmentModelType,
  fabricMat: THREE.MeshPhysicalMaterial,
  metalMat: THREE.MeshPhysicalMaterial,
  darkMat: THREE.MeshPhysicalMaterial,
  plinthMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const root = new THREE.Group();

  // Architectural brushed travertine plinth (bottom-center grounded)
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.2, 0.12, 48), plinthMat);
  plinth.position.y = 0.06;
  plinth.receiveShadow = true;
  root.add(plinth);

  if (modelType === 'bag') {
    const bagGroup = new THREE.Group();
    bagGroup.position.y = 0.12;

    // Trapezoidal sculpted body via ExtrudeGeometry
    const shape = new THREE.Shape();
    shape.moveTo(-0.78, 0);
    shape.lineTo(0.78, 0);
    shape.lineTo(0.64, 1.05);
    shape.lineTo(-0.64, 1.05);
    shape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 4,
    });
    bodyGeo.translate(0, 0, -0.21);
    const body = new THREE.Mesh(bodyGeo, fabricMat);
    body.castShadow = true;
    bagGroup.add(body);

    // Flap & metallic clasp
    const flapGeo = new THREE.BoxGeometry(1.26, 0.46, 0.48);
    const flap = new THREE.Mesh(flapGeo, fabricMat);
    flap.position.set(0, 0.84, 0.02);
    bagGroup.add(flap);

    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.06), metalMat);
    clasp.position.set(0, 0.62, 0.27);
    bagGroup.add(clasp);

    // Top rolled handle via TubeGeometry
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 1.05, 0),
      new THREE.Vector3(-0.28, 1.48, 0),
      new THREE.Vector3(0, 1.56, 0),
      new THREE.Vector3(0.28, 1.48, 0),
      new THREE.Vector3(0.34, 1.05, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 32, 0.042, 16, false), darkMat);
    handle.castShadow = true;
    bagGroup.add(handle);

    // Side metallic D-rings
    const ringGeo = new THREE.TorusGeometry(0.06, 0.015, 12, 24);
    const ringL = new THREE.Mesh(ringGeo, metalMat);
    ringL.position.set(-0.68, 0.96, 0);
    ringL.rotation.y = Math.PI / 2;
    const ringR = ringL.clone();
    ringR.position.x = 0.68;
    bagGroup.add(ringL, ringR);

    root.add(bagGroup);
    return root;
  }

  if (modelType === 'boots' || modelType === 'loafers') {
    const shoeGroup = new THREE.Group();
    shoeGroup.position.y = 0.12;

    for (let i = 0; i < 2; i++) {
      const single = new THREE.Group();
      const offsetX = i === 0 ? -0.44 : 0.44;
      single.position.set(offsetX, 0, i === 0 ? 0.12 : -0.1);
      single.rotation.y = i === 0 ? 0.24 : -0.18;

      // Lugged sole
      const soleShape = new THREE.Shape();
      soleShape.moveTo(-0.24, -0.58);
      soleShape.quadraticCurveTo(0, -0.66, 0.24, -0.58);
      soleShape.lineTo(0.26, 0.45);
      soleShape.quadraticCurveTo(0, 0.64, -0.26, 0.45);
      soleShape.closePath();

      const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
        depth: modelType === 'boots' ? 0.16 : 0.09,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 3,
      });
      soleGeo.rotateX(Math.PI / 2);
      const sole = new THREE.Mesh(soleGeo, darkMat);
      sole.position.y = modelType === 'boots' ? 0.18 : 0.11;
      sole.castShadow = true;
      single.add(sole);

      // Block heel
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.44), darkMat);
      heel.position.set(0, 0.07, -0.34);
      single.add(heel);

      // Upper vamp
      const vamp = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.56, 12, 24), fabricMat);
      vamp.rotation.x = Math.PI / 2;
      vamp.scale.set(1, 1, 0.68);
      vamp.position.set(0, modelType === 'boots' ? 0.28 : 0.2, 0.06);
      vamp.castShadow = true;
      single.add(vamp);

      if (modelType === 'boots') {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.64, 24), fabricMat);
        shaft.position.set(0, 0.62, -0.22);
        shaft.castShadow = true;
        single.add(shaft);

        const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 12, 28), fabricMat);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.set(0, 0.94, -0.22);
        single.add(cuff);
      } else {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.16), metalMat);
        strap.position.set(0, 0.34, 0.06);
        single.add(strap);
      }

      shoeGroup.add(single);
    }

    root.add(shoeGroup);
    return root;
  }

  // Sculptural Architectural Garment Bust / Coat / Parka / Poncho on Studio Mannequin Stand
  const garment = new THREE.Group();
  garment.position.y = 0.12;

  // Brushed chrome stand pole
  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.05, 20), metalMat);
  standPole.position.y = 0.52;
  garment.add(standPole);

  // Coat / Parka flared silhouette via LatheGeometry
  const points: THREE.Vector2[] =
    modelType === 'poncho'
      ? [
          new THREE.Vector2(0.01, 0.85),
          new THREE.Vector2(0.88, 0.88),
          new THREE.Vector2(0.76, 1.35),
          new THREE.Vector2(0.55, 1.82),
          new THREE.Vector2(0.32, 2.08),
          new THREE.Vector2(0.24, 2.26),
          new THREE.Vector2(0.01, 2.28),
        ]
      : [
          new THREE.Vector2(0.01, 0.72),
          new THREE.Vector2(0.64, 0.74),
          new THREE.Vector2(0.54, 1.2),
          new THREE.Vector2(0.42, 1.56),
          new THREE.Vector2(0.49, 1.98),
          new THREE.Vector2(0.26, 2.18),
          new THREE.Vector2(0.18, 2.28),
          new THREE.Vector2(0.01, 2.28),
        ];

  const torsoGeo = new THREE.LatheGeometry(points, 40);
  torsoGeo.scale(1.12, 1, 0.74);
  torsoGeo.computeVertexNormals();
  const torso = new THREE.Mesh(torsoGeo, fabricMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  garment.add(torso);

  // Sculpted oversized lapels (left & right beveled ExtrudeGeometry)
  const lapelShape = new THREE.Shape();
  lapelShape.moveTo(0, 0);
  lapelShape.lineTo(0.28, 0.22);
  lapelShape.lineTo(0.22, 0.56);
  lapelShape.lineTo(0.02, 0.42);
  lapelShape.closePath();

  const lapelGeo = new THREE.ExtrudeGeometry(lapelShape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });

  const lapelL = new THREE.Mesh(lapelGeo, fabricMat);
  lapelL.position.set(0.03, 1.56, 0.34);
  lapelL.rotation.y = -0.18;
  lapelL.rotation.z = -0.12;

  const lapelR = new THREE.Mesh(lapelGeo, fabricMat);
  lapelR.scale.x = -1;
  lapelR.position.set(-0.03, 1.56, 0.34);
  lapelR.rotation.y = 0.18;
  lapelR.rotation.z = 0.12;
  garment.add(lapelL, lapelR);

  // Sculptural sleeves (TubeGeometry drape)
  const sleeveCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.44, 1.96, 0),
    new THREE.Vector3(0.66, 1.62, 0.04),
    new THREE.Vector3(0.72, 1.12, 0.1),
  ]);
  const sleeveGeoL = new THREE.TubeGeometry(sleeveCurveL, 20, 0.145, 18, false);
  const sleeveL = new THREE.Mesh(sleeveGeoL, fabricMat);
  sleeveL.castShadow = true;

  const sleeveCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.44, 1.96, 0),
    new THREE.Vector3(-0.66, 1.62, 0.04),
    new THREE.Vector3(-0.72, 1.12, 0.1),
  ]);
  const sleeveGeoR = new THREE.TubeGeometry(sleeveCurveR, 20, 0.145, 18, false);
  const sleeveR = new THREE.Mesh(sleeveGeoR, fabricMat);
  sleeveR.castShadow = true;
  garment.add(sleeveL, sleeveR);

  // Waist belt + metallic buckle + double-breasted metallic buttons
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.038, 12, 40), fabricMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.12, 0.78, 1);
  belt.position.set(0, 1.44, 0);
  garment.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.045), metalMat);
  buckle.position.set(0.06, 1.44, 0.37);
  garment.add(buckle);

  const buttonGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.018, 18);
  buttonGeo.rotateX(Math.PI / 2);
  const buttonPositions = [
    [-0.14, 1.62, 0.35],
    [0.14, 1.62, 0.35],
    [-0.14, 1.28, 0.39],
    [0.14, 1.28, 0.39],
    [-0.14, 1.02, 0.42],
    [0.14, 1.02, 0.42],
  ];
  for (const [bx, by, bz] of buttonPositions) {
    const btn = new THREE.Mesh(buttonGeo, metalMat);
    btn.position.set(bx, by, bz);
    garment.add(btn);
  }

  // Architectural collar ring / neck stand
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.18, 32, 1, true), darkMat);
  collar.position.set(0, 2.26, 0);
  garment.add(collar);

  root.add(garment);
  return root;
}

export function Garment3DViewer({ modelType, accentColor }: Garment3DViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const fabricMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const maxAnisoRef = useRef<number>(4);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F2F0EB');

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50,
    );
    camera.position.set(0, 1.48, 4.35);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    maxAnisoRef.current = renderer.capabilities.getMaxAnisotropy();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight('#ffffff', '#d8d2c7', 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff5e8', 1.85);
    key.position.set(3.2, 5.4, 4.2);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -2.2;
    key.shadow.camera.right = 2.2;
    key.shadow.camera.top = 2.8;
    key.shadow.camera.bottom = -1.2;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight('#e3eaf4', 0.9);
    rim.position.set(-3.5, 3.0, -3.5);
    scene.add(rim);

    const weaveTex = createWeaveTexture(accentColor, maxAnisoRef.current);
    textureRef.current = weaveTex;

    const fabricMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      map: weaveTex,
      roughness: 0.78,
      metalness: modelType === 'poncho' ? 0.55 : 0.06,
      sheen: 0.45,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color('#f7f4ee'),
      side: THREE.DoubleSide,
    });
    fabricMatRef.current = fabricMat;

    const metalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#C8B99E'),
      metalness: 0.94,
      roughness: 0.2,
      anisotropy: 0.75,
    });

    const darkMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1A1918'),
      roughness: 0.46,
      metalness: 0.12,
    });

    const plinthMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E8E4DB'),
      roughness: 0.62,
      metalness: 0.04,
    });

    const sculpture = buildGarmentSculpture(modelType, fabricMat, metalMat, darkMat, plinthMat);
    scene.add(sculpture);

    const shadowTex = createContactShadowTexture();
    const contactPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      }),
    );
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.005;
    scene.add(contactPlane);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, modelType === 'bag' || modelType === 'boots' || modelType === 'loafers' ? 0.65 : 1.32, 0);
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.1;
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onUserInteract = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener('start', onUserInteract);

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
      controls.update();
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
      controls.removeEventListener('start', onUserInteract);
      controls.dispose();
      window.removeEventListener('resize', onResize);

      sculpture.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      contactPlane.geometry.dispose();
      (contactPlane.material as THREE.Material).dispose();
      shadowTex.dispose();
      textureRef.current?.dispose();
      fabricMat.dispose();
      metalMat.dispose();
      darkMat.dispose();
      plinthMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelType]);

  // Live swatch color update without rebuilding scene
  useEffect(() => {
    if (!fabricMatRef.current) return;
    const newTex = createWeaveTexture(accentColor, maxAnisoRef.current);
    const oldTex = textureRef.current;
    fabricMatRef.current.map = newTex;
    fabricMatRef.current.needsUpdate = true;
    textureRef.current = newTex;
    oldTex?.dispose();
  }, [accentColor]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mountRef}
        data-cursor="DRAG"
        className="w-full h-full touch-none"
        aria-label="Interactive 3D garment studio preview"
      />
      <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 text-[10px] tracking-[0.22em] uppercase text-[#171615]/60 whitespace-nowrap">
        Drag to orbit · Scroll to zoom
      </div>
    </div>
  );
}
