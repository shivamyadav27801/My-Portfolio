import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareGl } from './EditorialAccents';

function paintScreenCanvas(
  canvas: HTMLCanvasElement,
  name: string,
  role: string,
  portraitImg: HTMLImageElement | null
) {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;

  // Matte obsidian poster canvas
  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, w, h);

  // Subtle crimson studio backdrop glow
  const grad = ctx.createRadialGradient(w * 0.52, h * 0.48, 20, w * 0.52, h * 0.5, w * 0.52);
  grad.addColorStop(0, 'rgba(195, 18, 28, 0.36)');
  grad.addColorStop(0.52, 'rgba(85, 8, 13, 0.14)');
  grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Top strip matching reference poster
  ctx.fillStyle = '#D91E28';
  ctx.font = '700 13px sans-serif';
  ctx.fillText(role.toUpperCase().slice(0, 24), 30, 32);
  ctx.fillStyle = '#E4E4E7';
  ctx.font = '600 10px sans-serif';
  ctx.fillText('WEB ARCHITECT', 30, 46);

  ctx.fillStyle = '#E4E4E7';
  ctx.font = '600 11px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('AVAILABLE FOR PROJECTS  +', w - 30, 36);
  ctx.textAlign = 'left';

  // Giant crimson PORTFOLIO wordmark
  const wordGrad = ctx.createLinearGradient(0, 82, 0, 270);
  wordGrad.addColorStop(0, '#BC0E17');
  wordGrad.addColorStop(0.65, '#83080F');
  wordGrad.addColorStop(1, '#410408');
  ctx.fillStyle = wordGrad;
  ctx.font = '700 148px Oswald, Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PORTFOLIO', w * 0.5, 224);
  ctx.textAlign = 'left';

  // Centered high-contrast Black & White portrait of Shivam (preserving natural aspect ratio)
  if (portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
    const drawH = h * 0.90;
    const drawW = drawH * (portraitImg.naturalWidth / portraitImg.naturalHeight);
    const dx = (w - drawW) * 0.52;
    const dy = h - drawH + 8;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.filter = 'contrast(106%) brightness(105%)';
    ctx.drawImage(portraitImg, dx, dy, drawW, drawH);
    ctx.restore();

    // Soft bottom dissolve matching poster edge
    const fadeGrad = ctx.createLinearGradient(0, h - 54, 0, h);
    fadeGrad.addColorStop(0, 'rgba(7, 7, 9, 0)');
    fadeGrad.addColorStop(1, 'rgba(7, 7, 9, 0.94)');
    ctx.fillStyle = fadeGrad;
    ctx.fillRect(0, h - 54, w, 54);
  }

  // Left identity overlay matching poster
  ctx.fillStyle = '#E11E28';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText("Hello, I'm", 32, 232);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 42px Oswald, Impact, sans-serif';
  ctx.fillText(name.toUpperCase().slice(0, 18), 32, 276);
  ctx.font = '700 32px Oswald, Impact, sans-serif';
  ctx.fillText(role.toUpperCase().slice(0, 22), 32, 312);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '400 11px sans-serif';
  ctx.fillText('Building scalable React, Next.js, Node.js', 32, 344);
  ctx.fillText('& PostgreSQL web applications.', 32, 360);

  ctx.fillStyle = '#D4D4DC';
  ctx.font = '600 10px sans-serif';
  ctx.fillText('BASED IN INDIA', 32, 396);

  // Right editorial bullet accents
  ctx.strokeStyle = 'rgba(200, 29, 37, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(w - 178, 250, 14, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#F4F4F6';
  ctx.font = '500 12px sans-serif';
  ctx.fillText('Turning ideas into', w - 154, 246);
  ctx.fillText('powerful products.', w - 154, 262);

  ctx.fillStyle = '#D91E28';
  ctx.font = '700 12px sans-serif';
  ctx.fillText('+', w - 182, 298);
  ctx.fillText('+', w - 182, 322);
  ctx.fillText('+', w - 182, 346);

  ctx.fillStyle = '#D4D4DC';
  ctx.font = '400 11px sans-serif';
  ctx.fillText('REST API & Databases', w - 166, 298);
  ctx.fillText('Auth & RBAC Security', w - 166, 322);
  ctx.fillText('Responsive Interfaces', w - 166, 346);
}

function createKeyboardCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#18181d';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#09090b';
  ctx.strokeStyle = '#26262e';
  ctx.lineWidth = 1;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      const x = 34 + c * 32;
      const y = 24 + r * 28;
      ctx.fillRect(x, y, 28, 24);
      ctx.strokeRect(x, y, 28, 24);
    }
  }
  ctx.fillStyle = '#222229';
  ctx.strokeStyle = '#31313a';
  ctx.fillRect(178, 174, 156, 68);
  ctx.strokeRect(178, 174, 156, 68);
  return canvas;
}

export function ThreeLaptopPreview({
  name,
  role,
  portraitUrl,
}: {
  name: string;
  role: string;
  portraitUrl: string;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);
  const screenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const screenTexRef = useRef<THREE.CanvasTexture | null>(null);
  const portraitImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!active) return;
      portraitImgRef.current = img;
      if (screenCanvasRef.current && screenTexRef.current) {
        paintScreenCanvas(screenCanvasRef.current, name, role, img);
        screenTexRef.current.needsUpdate = true;
      }
    };
    img.src = portraitUrl;
    return () => {
      active = false;
    };
  }, [portraitUrl, name, role]);

  useEffect(() => {
    if (screenCanvasRef.current && screenTexRef.current) {
      paintScreenCanvas(screenCanvasRef.current, name, role, portraitImgRef.current);
      screenTexRef.current.needsUpdate = true;
    }
  }, [name, role]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 250;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 50);
    camera.position.set(0.32, 1.48, 4.85);
    camera.lookAt(0, 0.28, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xe5e7eb, 0x1c080a, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 5, 4);
    scene.add(key);
    const crimsonRim = new THREE.DirectionalLight(0xc81d25, 1.7);
    crimsonRim.position.set(-4, 2, -2);
    scene.add(crimsonRim);

    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(0, -0.32, 0);
    laptopGroup.rotation.y = -0.32;
    scene.add(laptopGroup);

    const chassisMat = new THREE.MeshStandardMaterial({ color: 0x3b3d46, metalness: 0.86, roughness: 0.26 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0e, metalness: 0.35, roughness: 0.52 });

    const baseGeo = new THREE.BoxGeometry(2.65, 0.085, 1.76);
    const baseMesh = new THREE.Mesh(baseGeo, chassisMat);
    baseMesh.position.set(0, 0.0425, 0.2);
    laptopGroup.add(baseMesh);

    const kbTex = new THREE.CanvasTexture(createKeyboardCanvas());
    kbTex.colorSpace = THREE.SRGBColorSpace;
    kbTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const kbGeo = new THREE.PlaneGeometry(2.4, 1.52);
    const kbMat = new THREE.MeshStandardMaterial({ map: kbTex, roughness: 0.62, metalness: 0.15 });
    const kbMesh = new THREE.Mesh(kbGeo, kbMat);
    kbMesh.rotation.x = -Math.PI / 2;
    kbMesh.position.set(0, 0.088, 0.2);
    laptopGroup.add(kbMesh);

    const hingeGeo = new THREE.CylinderGeometry(0.036, 0.036, 1.88, 16);
    const hingeMesh = new THREE.Mesh(hingeGeo, darkTrimMat);
    hingeMesh.rotation.z = Math.PI / 2;
    hingeMesh.position.set(0, 0.09, -0.66);
    laptopGroup.add(hingeMesh);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.09, -0.66);
    lidPivot.rotation.x = -0.24;
    laptopGroup.add(lidPivot);

    const lidBackGeo = new THREE.BoxGeometry(2.65, 1.68, 0.05);
    const lidBack = new THREE.Mesh(lidBackGeo, chassisMat);
    lidBack.position.set(0, 0.84, -0.025);
    lidPivot.add(lidBack);

    const bezelGeo = new THREE.PlaneGeometry(2.56, 1.6);
    const bezelMesh = new THREE.Mesh(bezelGeo, darkTrimMat);
    bezelMesh.position.set(0, 0.84, 0.004);
    lidPivot.add(bezelMesh);

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 768;
    screenCanvas.height = 480;
    paintScreenCanvas(screenCanvas, name, role, portraitImgRef.current);
    screenCanvasRef.current = screenCanvas;

    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    screenTexRef.current = screenTex;

    const screenGeo = new THREE.PlaneGeometry(2.42, 1.46);
    const screenMat = new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.52,
      roughness: 0.14,
      metalness: 0.08,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 0.84, 0.008);
    lidPivot.add(screenMesh);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
    sGrad.addColorStop(0, 'rgba(0,0,0,0.82)');
    sGrad.addColorStop(0.6, 'rgba(200,29,37,0.10)');
    sGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(3.8, 2.8);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -0.02, 0.1);
    laptopGroup.add(shadowPlane);

    let hoverX = 0;
    let hoverY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      hoverX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      hoverY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onPointerLeave = () => {
      hoverX = 0;
      hoverY = 0;
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointermove', onPointerMove);
    canvasEl.addEventListener('pointerleave', onPointerLeave);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(180, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const idleSway = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.65) * 0.05;
      const targetY = -0.32 + (prefersReducedMotion ? 0 : hoverX * 0.36) + idleSway;
      const targetX = prefersReducedMotion ? 0 : hoverY * 0.12;
      laptopGroup.rotation.y = THREE.MathUtils.damp(laptopGroup.rotation.y, targetY, 4.5, delta);
      laptopGroup.rotation.x = THREE.MathUtils.damp(laptopGroup.rotation.x, targetX, 4.5, delta);
      laptopGroup.position.y = -0.32 + (prefersReducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.025);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerleave', onPointerLeave);
      baseGeo.dispose();
      kbGeo.dispose();
      hingeGeo.dispose();
      lidBackGeo.dispose();
      bezelGeo.dispose();
      screenGeo.dispose();
      shadowGeo.dispose();
      chassisMat.dispose();
      darkTrimMat.dispose();
      kbMat.dispose();
      screenMat.dispose();
      shadowMat.dispose();
      kbTex.dispose();
      screenTex.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvasEl.parentElement === container) container.removeChild(canvasEl);
    };
  }, []);

  if (fallback) {
    return (
      <div className="w-full h-[230px] bg-[#101014] border border-[#24242b] flex flex-col items-center justify-center p-6 text-center">
        <span className="font-display text-2xl tracking-tight text-white">{name}</span>
        <span className="text-xs text-[#C81D25] mt-1">{role}</span>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-[210px] sm:h-[245px] lg:h-[260px] cursor-grab active:cursor-grabbing"
      aria-label="Interactive Three.js 3D Laptop Portfolio Preview"
    />
  );
}
