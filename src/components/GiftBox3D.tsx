import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type GiftAnimPhase = 'idle' | 'shaking' | 'untying' | 'opening' | 'opened';

interface GiftBox3DProps {
  phase: GiftAnimPhase;
  reducedMotion?: boolean;
  onBoxClick?: () => void;
}

// Reusable scratch math objects outside render loop (zero GC)
const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3(1, 1, 1);

function createRoundedBoxGeometry(width: number, height: number, depth: number, radius: number, bevel: number) {
  const w = width - bevel * 2;
  const d = depth - bevel * 2;
  const hw = w / 2;
  const hd = d / 2;
  const r = Math.min(radius, hw, hd);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: Math.max(0.05, height - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.rotateX(-Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

function createVelvetTextures(maxAniso: number) {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#6B0F1D';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle luxury velvet weave + delicate gold micro-flecks
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const n = Math.sin(x * 0.45) * Math.cos(y * 0.45) * 14 + (Math.random() - 0.5) * 16;
        const r = Math.min(255, Math.max(0, 108 + n));
        const g = Math.min(255, Math.max(0, 14 + n * 0.25));
        const b = Math.min(255, Math.max(0, 29 + n * 0.3));
        cCtx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        cCtx.fillRect(x, y, 2, 2);

        const bv = Math.min(255, Math.max(0, 128 + n * 1.8));
        bCtx.fillStyle = `rgb(${bv | 0},${bv | 0},${bv | 0})`;
        bCtx.fillRect(x, y, 2, 2);
      }
    }

    // Subtle diagonal gold pinstripe damask
    cCtx.strokeStyle = 'rgba(230, 194, 122, 0.14)';
    cCtx.lineWidth = 1;
    for (let i = -size; i < size * 2; i += 32) {
      cCtx.beginPath();
      cCtx.moveTo(i, 0);
      cCtx.lineTo(i + size, size);
      cCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function createMarbleTexture(maxAniso: number) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B120F';
    ctx.fillRect(0, 0, size, size);

    // Subtle dark Nero Marquina gold & ivory veins
    for (let v = 0; v < 7; v++) {
      ctx.strokeStyle = v % 2 === 0 ? 'rgba(230, 194, 122, 0.16)' : 'rgba(247, 231, 206, 0.08)';
      ctx.lineWidth = 0.8 + Math.random() * 1.1;
      ctx.beginPath();
      let x = Math.random() * size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        y += 16;
        x += (Math.random() - 0.45) * 24;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function GiftBox3D({ phase, reducedMotion = false, onBoxClick }: GiftBox3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const phaseRef = useRef<GiftAnimPhase>(phase);
  const reducedMotionRef = useRef(reducedMotion);
  const onBoxClickRef = useRef(onBoxClick);
  const [webglFallback, setWebglFallback] = useState(false);

  phaseRef.current = phase;
  reducedMotionRef.current = reducedMotion;
  onBoxClickRef.current = onBoxClick;

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    const canvas = renderer.domElement;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFallback(true);
    };
    const handleContextRestored = () => {
      setWebglFallback(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = mount.clientWidth || 640;
    const height = mount.clientHeight || 520;
    renderer.setSize(width, height);
    mount.appendChild(canvas);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { map: velvetMap, bumpMap: velvetBump } = createVelvetTextures(maxAniso);
    const marbleMap = createMarbleTexture(maxAniso);

    // Scene, Camera & Studio RoomEnvironment
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.set(0, 2.35, 6.6);
    camera.lookAt(0, 0.15, 0);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 3-Point Warm/Cool Studio Lighting
    const hemi = new THREE.HemisphereLight(0xd9f2e6, 0x261014, 0.7);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.5);
    keyLight.position.set(4.5, 6.8, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe6c27a, 1.7);
    rimLight.position.set(-4.5, 3.8, -4.5);
    scene.add(rimLight);

    const innerBurstLight = new THREE.PointLight(0xffdf8e, 0, 12, 1.8);
    innerBurstLight.position.set(0, 0.35, 0);
    scene.add(innerBurstLight);

    // Procedural PBR Materials
    const velvetMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: velvetMap,
      bumpMap: velvetBump,
      bumpScale: 0.015,
      roughness: 0.74,
      metalness: 0.08,
      sheen: 1.0,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0xc83a50),
    });

    const innerDarkMat = new THREE.MeshStandardMaterial({
      color: 0x160508,
      roughness: 0.85,
      metalness: 0.1,
    });

    const goldRibbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6c27a,
      roughness: 0.2,
      metalness: 0.92,
      anisotropy: 0.85,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
      emissive: new THREE.Color(0x52390b),
      emissiveIntensity: 0.45,
    });

    const goldTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6db9b,
      roughness: 0.15,
      metalness: 0.96,
      anisotropy: 0.85,
      emissive: new THREE.Color(0x3a2808),
      emissiveIntensity: 0.28,
    });

    const marbleMat = new THREE.MeshPhysicalMaterial({
      map: marbleMap,
      roughness: 0.24,
      metalness: 0.15,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
    });

    const emeraldOrnamentMat = new THREE.MeshPhysicalMaterial({
      color: 0x185c3b,
      roughness: 0.12,
      metalness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    const lightBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffe49e,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Display Pedestal (Nero Marquina Marble + Brushed Gold Bezel + Accent Baubles)
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(0, -1.32, 0);
    scene.add(pedestalGroup);

    const pedestalDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.55, 0.22, 48),
      marbleMat,
    );
    pedestalDisc.receiveShadow = true;
    pedestalGroup.add(pedestalDisc);

    const pedestalRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.36, 0.032, 14, 64),
      goldTrimMat,
    );
    pedestalRim.rotation.x = Math.PI / 2;
    pedestalRim.position.y = 0.11;
    pedestalGroup.add(pedestalRim);

    // Two resting luxury glass ornaments flanking the pedestal
    const baubleLeft = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), emeraldOrnamentMat);
    baubleLeft.position.set(-1.68, 0.33, 0.85);
    baubleLeft.castShadow = true;
    pedestalGroup.add(baubleLeft);

    const baubleLeftCap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 16), goldTrimMat);
    baubleLeftCap.position.set(-1.68, 0.56, 0.85);
    pedestalGroup.add(baubleLeftCap);

    const baubleRight = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 24), goldTrimMat);
    baubleRight.position.set(1.75, 0.28, -0.65);
    baubleRight.castShadow = true;
    pedestalGroup.add(baubleRight);

    // Composite Multi-Part 3D Gift Box Group
    const giftRoot = new THREE.Group();
    scene.add(giftRoot);

    const baseGeo = createRoundedBoxGeometry(2.08, 1.54, 2.08, 0.12, 0.04);
    const baseMesh = new THREE.Mesh(baseGeo, velvetMat);
    baseMesh.position.y = -0.1;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    giftRoot.add(baseMesh);

    const plinthGeo = createRoundedBoxGeometry(2.16, 0.11, 2.16, 0.14, 0.025);
    const plinthMesh = new THREE.Mesh(plinthGeo, goldTrimMat);
    plinthMesh.position.y = -0.83;
    giftRoot.add(plinthMesh);

    const cavityGeo = new THREE.BoxGeometry(1.84, 0.12, 1.84);
    const cavityMesh = new THREE.Mesh(cavityGeo, innerDarkMat);
    cavityMesh.position.y = 0.62;
    giftRoot.add(cavityMesh);

    // Glowing Interior Orb & Volumetric Light Cone
    const orbGeo = new THREE.SphereGeometry(0.42, 24, 24);
    const orbMat = new THREE.MeshBasicMaterial({
      color: 0xfff3cc,
      transparent: true,
      opacity: 0,
    });
    const innerOrb = new THREE.Mesh(orbGeo, orbMat);
    innerOrb.position.y = 0.45;
    giftRoot.add(innerOrb);

    const beamGeo = new THREE.ConeGeometry(1.85, 4.4, 32, 1, true);
    beamGeo.translate(0, 2.2, 0);
    beamGeo.rotateX(Math.PI);
    beamGeo.translate(0, 4.4, 0);
    const lightBeam = new THREE.Mesh(beamGeo, lightBeamMat);
    lightBeam.position.y = 0.4;
    giftRoot.add(lightBeam);

    // Rising 3D Golden Celestial Keepsake inside the box
    const keepsakeGroup = new THREE.Group();
    keepsakeGroup.position.set(0, 0.2, 0);
    keepsakeGroup.scale.setScalar(0.01);
    giftRoot.add(keepsakeGroup);

    const keepsakeCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      goldTrimMat,
    );
    keepsakeGroup.add(keepsakeCore);

    const keepsakeRingA = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.028, 12, 40),
      goldRibbonMat,
    );
    keepsakeGroup.add(keepsakeRingA);

    const keepsakeRingB = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.022, 12, 44),
      goldTrimMat,
    );
    keepsakeRingB.rotation.x = Math.PI / 3;
    keepsakeGroup.add(keepsakeRingB);

    // Base Vertical Ribbon Bands
    const ribbonSideXGeo = new THREE.BoxGeometry(0.3, 1.56, 2.11);
    const ribbonSideX = new THREE.Mesh(ribbonSideXGeo, goldRibbonMat);
    ribbonSideX.position.y = -0.1;
    giftRoot.add(ribbonSideX);

    const ribbonSideZGeo = new THREE.BoxGeometry(2.11, 1.56, 0.3);
    const ribbonSideZ = new THREE.Mesh(ribbonSideZGeo, goldRibbonMat);
    ribbonSideZ.position.y = -0.1;
    giftRoot.add(ribbonSideZ);

    // Hinged / Liftable Lid Group
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.67, -1.11);
    giftRoot.add(lidPivot);

    const lidInnerGroup = new THREE.Group();
    lidInnerGroup.position.set(0, 0.18, 1.11);
    lidPivot.add(lidInnerGroup);

    const lidGeo = createRoundedBoxGeometry(2.26, 0.42, 2.26, 0.14, 0.04);
    const lidMesh = new THREE.Mesh(lidGeo, velvetMat);
    lidMesh.castShadow = true;
    lidInnerGroup.add(lidMesh);

    const lidRimGeo = createRoundedBoxGeometry(2.3, 0.08, 2.3, 0.15, 0.02);
    const lidRimMesh = new THREE.Mesh(lidRimGeo, goldTrimMat);
    lidRimMesh.position.y = -0.16;
    lidInnerGroup.add(lidRimMesh);

    const lidRibbonXGeo = new THREE.BoxGeometry(0.32, 0.45, 2.29);
    const lidRibbonX = new THREE.Mesh(lidRibbonXGeo, goldRibbonMat);
    lidInnerGroup.add(lidRibbonX);

    const lidRibbonZGeo = new THREE.BoxGeometry(2.29, 0.45, 0.32);
    const lidRibbonZ = new THREE.Mesh(lidRibbonZGeo, goldRibbonMat);
    lidInnerGroup.add(lidRibbonZ);

    // Sculptural 3D Ribbon Bow Group
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.24, 0);
    lidInnerGroup.add(bowGroup);

    const bowKnotGeo = new THREE.SphereGeometry(0.16, 20, 16);
    bowKnotGeo.scale(1.1, 0.78, 1.1);
    const bowKnot = new THREE.Mesh(bowKnotGeo, goldRibbonMat);
    bowGroup.add(bowKnot);

    const bowLoops: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.32, 0.34, 0.14),
        new THREE.Vector3(0.62, 0.22, 0.0),
        new THREE.Vector3(0.45, 0.02, -0.12),
        new THREE.Vector3(0, 0, 0),
      ]);
      const loopGeo = new THREE.TubeGeometry(curve, 24, 0.068, 12, true);
      const loopMesh = new THREE.Mesh(loopGeo, goldRibbonMat);
      loopMesh.rotation.y = angle;
      bowGroup.add(loopMesh);
      bowLoops.push(loopMesh);
    }

    const tailCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-0.35, -0.02, 0.36),
      new THREE.Vector3(-0.68, -0.12, 0.62),
    ]);
    const tailL = new THREE.Mesh(new THREE.TubeGeometry(tailCurveL, 14, 0.055, 8, false), goldRibbonMat);
    bowGroup.add(tailL);

    const tailCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.35, -0.02, 0.38),
      new THREE.Vector3(0.7, -0.12, 0.6),
    ]);
    const tailR = new THREE.Mesh(new THREE.TubeGeometry(tailCurveR, 14, 0.055, 8, false), goldRibbonMat);
    bowGroup.add(tailR);

    // Swinging Brushed Gold Gift Tag on Front Corner
    const tagPivot = new THREE.Group();
    tagPivot.position.set(0.74, 0.56, 1.09);
    giftRoot.add(tagPivot);

    const tagCord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8), goldTrimMat);
    tagCord.position.y = -0.12;
    tagPivot.add(tagCord);

    const tagPlate = new THREE.Mesh(createRoundedBoxGeometry(0.34, 0.46, 0.03, 0.04, 0.01), goldTrimMat);
    tagPlate.position.y = -0.44;
    tagPivot.add(tagPlate);

    // Orbiting 3D Golden Sparkle Particles (InstancedMesh)
    const SPARK_COUNT = 64;
    const sparkGeo = new THREE.OctahedronGeometry(0.045, 0);
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xffe59e,
      emissive: 0xe6c27a,
      emissiveIntensity: 1.5,
      roughness: 0.18,
      metalness: 0.9,
    });
    const sparkInstances = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_COUNT);
    sparkInstances.frustumCulled = false;

    const sparkData = Array.from({ length: SPARK_COUNT }, (_, i) => ({
      radius: 1.75 + (i % 5) * 0.28 + Math.random() * 0.25,
      speed: (0.28 + Math.random() * 0.35) * (i % 2 === 0 ? 1 : -1),
      angle: (i / SPARK_COUNT) * Math.PI * 2,
      yBase: -0.6 + Math.random() * 2.1,
      yAmp: 0.14 + Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2,
      scale: 0.55 + Math.random() * 0.85,
    }));

    const sparkColor = new THREE.Color();
    for (let i = 0; i < SPARK_COUNT; i++) {
      sparkColor.setHex(i % 4 === 0 ? 0xff758f : i % 3 === 0 ? 0xffffff : 0xffe29a);
      sparkInstances.setColorAt(i, sparkColor);
    }
    if (sparkInstances.instanceColor) sparkInstances.instanceColor.needsUpdate = true;
    scene.add(sparkInstances);

    // Soft radial contact shadow beneath box on pedestal
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
      grad.addColorStop(0, 'rgba(0,0,0,0.68)');
      grad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.82 }),
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.19;
    scene.add(contactShadow);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = mount.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      pointerX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerY = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let untieProgress = 0;
    let openProgress = 0;
    let burstGlow = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const currentPhase = phaseRef.current;
      const rm = reducedMotionRef.current;

      if (currentPhase === 'idle') {
        untieProgress = THREE.MathUtils.damp(untieProgress, 0, 6, dt);
        openProgress = THREE.MathUtils.damp(openProgress, 0, 6, dt);
        burstGlow = THREE.MathUtils.damp(burstGlow, 0, 6, dt);
      } else if (currentPhase === 'untying') {
        untieProgress = Math.min(1, untieProgress + dt * 1.15);
      } else if (currentPhase === 'opening' || currentPhase === 'opened') {
        untieProgress = 1;
        openProgress = THREE.MathUtils.damp(openProgress, 1, 3.6, dt);
        burstGlow = THREE.MathUtils.damp(burstGlow, currentPhase === 'opened' ? 0.68 : 1.0, 4.5, dt);
      }

      const floatY = rm ? 0 : Math.sin(elapsed * 1.4) * 0.08;
      let targetRotY = (rm ? 0.25 : Math.sin(elapsed * 0.42) * 0.24) + pointerX * 0.42;
      let targetRotX = pointerY * 0.16;
      let shakeX = 0;
      let shakeZ = 0;

      if (currentPhase === 'shaking' && !rm) {
        shakeX = Math.sin(elapsed * 48) * 0.08;
        shakeZ = Math.cos(elapsed * 54) * 0.08;
        targetRotY += Math.sin(elapsed * 32) * 0.12;
        targetRotX += Math.cos(elapsed * 38) * 0.06;
      }

      giftRoot.position.x = THREE.MathUtils.damp(giftRoot.position.x, shakeX, 18, dt);
      giftRoot.position.y = THREE.MathUtils.damp(giftRoot.position.y, floatY, 6, dt);
      giftRoot.position.z = THREE.MathUtils.damp(giftRoot.position.z, shakeZ, 18, dt);
      giftRoot.rotation.y = THREE.MathUtils.damp(giftRoot.rotation.y, targetRotY, 5.5, dt);
      giftRoot.rotation.x = THREE.MathUtils.damp(giftRoot.rotation.x, targetRotX, 5.5, dt);

      pedestalGroup.rotation.y = THREE.MathUtils.damp(pedestalGroup.rotation.y, pointerX * 0.18, 4, dt);

      // Gentle Gift Tag Pendulum Sway
      tagPivot.rotation.z = rm ? 0.05 : Math.sin(elapsed * 2.1) * 0.12 + pointerX * 0.14;
      tagPivot.rotation.x = rm ? 0 : Math.cos(elapsed * 1.7) * 0.06;
      tagPivot.visible = untieProgress < 0.7;

      // Ribbon untie animation
      bowGroup.position.y = 0.24 + untieProgress * 0.95;
      bowGroup.rotation.y = untieProgress * 2.2;
      const bowFadeScale = Math.max(0.001, 1 - untieProgress * 0.95);
      bowGroup.scale.setScalar(bowFadeScale);
      bowLoops.forEach((loop, idx) => {
        loop.rotation.x = untieProgress * (idx % 2 === 0 ? 0.8 : -0.8);
      });

      const ribbonSlide = 1 - untieProgress;
      ribbonSideX.scale.set(Math.max(0.01, ribbonSlide), 1, 1);
      ribbonSideZ.scale.set(1, 1, Math.max(0.01, ribbonSlide));
      lidRibbonX.scale.set(Math.max(0.01, ribbonSlide), 1, 1);
      lidRibbonZ.scale.set(1, 1, Math.max(0.01, ribbonSlide));
      ribbonSideX.visible = ribbonSlide > 0.04;
      ribbonSideZ.visible = ribbonSlide > 0.04;
      lidRibbonX.visible = ribbonSlide > 0.04;
      lidRibbonZ.visible = ribbonSlide > 0.04;
      bowGroup.visible = untieProgress < 0.94;

      goldRibbonMat.emissiveIntensity =
        currentPhase === 'shaking'
          ? 1.15 + Math.sin(elapsed * 20) * 0.4
          : 0.45 + Math.sin(elapsed * 2.2) * 0.2;

      // 3D Hinged Lid Opening
      lidPivot.rotation.x = -openProgress * (Math.PI * 0.62);
      lidPivot.position.y = 0.67 + openProgress * 0.28;

      // Interior Golden Burst Light & Volumetric Cone
      innerBurstLight.intensity = burstGlow * 14;
      orbMat.opacity = burstGlow * 0.95;
      innerOrb.scale.setScalar(0.8 + burstGlow * 0.65);
      lightBeamMat.opacity = burstGlow * 0.44;
      lightBeam.rotation.y += dt * 0.4;

      // Rising 3D Keepsake Star Medallion & Dynamic Camera Dolly
      keepsakeGroup.visible = openProgress > 0.08;
      const targetKeepsakeY = 0.2 + openProgress * 1.48 + Math.sin(elapsed * 2.4) * 0.06;
      const targetKeepsakeScale = openProgress > 0.05 ? THREE.MathUtils.clamp(openProgress * 1.15, 0.01, 1.05) : 0.01;
      keepsakeGroup.position.y = THREE.MathUtils.damp(keepsakeGroup.position.y, targetKeepsakeY, 4.5, dt);
      keepsakeGroup.scale.setScalar(THREE.MathUtils.damp(keepsakeGroup.scale.x, targetKeepsakeScale, 5, dt));
      keepsakeCore.rotation.y += dt * 1.6;
      keepsakeRingA.rotation.x += dt * 1.1;
      keepsakeRingA.rotation.y += dt * 0.8;
      keepsakeRingB.rotation.y -= dt * 1.3;
      keepsakeRingB.rotation.z += dt * 0.7;

      const targetCamZ =
        currentPhase === 'shaking'
          ? 5.8
          : currentPhase === 'untying'
            ? 5.55
            : currentPhase === 'opening' || currentPhase === 'opened'
              ? 6.25
              : 6.6;
      const targetCamY =
        currentPhase === 'opening' || currentPhase === 'opened' ? 2.68 : 2.35;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.5, dt);
      camera.lookAt(0, openProgress * 0.35 + 0.15, 0);

      // Orbiting 3D Sparkles
      for (let i = 0; i < SPARK_COUNT; i++) {
        const s = sparkData[i];
        const a = s.angle + (rm ? 0 : elapsed * s.speed);
        const burstBoost = currentPhase === 'opening' || currentPhase === 'opened' ? 1.4 : 1.0;
        const r = s.radius * burstBoost;
        _vec3.set(
          Math.cos(a) * r,
          s.yBase + Math.sin(elapsed * 1.8 + s.phase) * s.yAmp + openProgress * 0.5,
          Math.sin(a) * r,
        );
        _euler.set(elapsed + s.phase, elapsed * 1.2, 0);
        _quat.setFromEuler(_euler);
        const pulseScale = s.scale * (0.75 + 0.35 * Math.sin(elapsed * 3.5 + s.phase));
        _scale.setScalar(pulseScale);
        _mat4.compose(_vec3, _quat, _scale);
        sparkInstances.setMatrixAt(i, _mat4);
      }
      sparkInstances.instanceMatrix.needsUpdate = true;

      contactShadow.scale.setScalar(1 - floatY * 0.35);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      velvetMap.dispose();
      velvetBump.dispose();
      marbleMap.dispose();
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (canvas.parentElement === mount) {
        mount.removeChild(canvas);
      }
    };
  }, []);

  if (webglFallback) {
    return (
      <div
        onClick={() => onBoxClickRef.current?.()}
        className="mx-auto flex h-[340px] w-full max-w-[420px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-[#E6C27A]/30 luxury-surface p-8 text-center"
      >
        <div className="mb-4 flex h-32 w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8E182B] to-[#4A0B15] border border-[#E6C27A]/50 shadow-2xl">
          <span className="text-6xl" role="img" aria-label="Christmas Gift">
            🎁
          </span>
        </div>
        <p className="font-editorial text-2xl text-[#F7E7CE]">Your Secret Gift Awaits</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={() => onBoxClickRef.current?.()}
      role="button"
      tabIndex={0}
      aria-label="Interactive 3D Secret Santa Gift Box"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onBoxClickRef.current?.();
        }
      }}
      className="relative mx-auto h-[340px] w-full max-w-[620px] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-[#E6C27A] sm:h-[400px] md:h-[440px]"
    />
  );
}
