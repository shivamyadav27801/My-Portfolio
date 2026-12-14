import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { MaskConfig } from '../types/portfolio';
import { detectSoftwareGl } from './EditorialAccents';

const _vec2 = new THREE.Vector2();

const PORTRAIT_VERTEX_SHADER = `
  varying vec2 vUv;
  uniform vec2 uMouseUv;
  uniform float uHoverStrength;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec2 delta = uv - uMouseUv;
    float d = length(delta);
    float scanLift = exp(-d * 6.5) * uHoverStrength * 0.10;
    pos.z += scanLift;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PORTRAIT_FRAGMENT_SHADER = `
  uniform sampler2D uPortraitMap;
  uniform float uTime;
  uniform vec2 uMouseUv;
  uniform float uHoverStrength;
  uniform float uLensRadius;
  uniform float uAspect;
  uniform vec2 uTexelSize;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uPortraitMap, vUv);
    float alpha = tex.a;
    if (alpha < 0.02) discard;

    // 1. Razor-sharp, exact 1:1 sRGB portrait with subtle edge-safe micro-clarity
    vec3 baseRgb = tex.rgb;
    vec3 blurRgb = (
      texture2D(uPortraitMap, vUv + vec2(uTexelSize.x, 0.0)).rgb +
      texture2D(uPortraitMap, vUv - vec2(uTexelSize.x, 0.0)).rgb +
      texture2D(uPortraitMap, vUv + vec2(0.0, uTexelSize.y)).rgb +
      texture2D(uPortraitMap, vUv - vec2(0.0, uTexelSize.y)).rgb
    ) * 0.25;
    float innerMask = smoothstep(0.75, 0.98, alpha);
    vec3 portraitColor = clamp(baseRgb + (baseRgb - blurRgb) * (0.20 * innerMask), 0.0, 1.0);
    float rawLuma = dot(portraitColor, vec3(0.299, 0.587, 0.114));

    // 2. Aspect-corrected circular biometric scanner lens on hover
    vec2 delta = vUv - uMouseUv;
    vec2 aspectDelta = vec2(delta.x * uAspect, delta.y);
    float cursorDist = length(aspectDelta);
    float angle = atan(aspectDelta.y, aspectDelta.x);

    float lensRadius = clamp(uLensRadius, 0.12, 0.28);
    float cursorAperture = (1.0 - smoothstep(lensRadius - 0.018, lensRadius + 0.008, cursorDist)) * uHoverStrength;

    // 3. Subtle cybernetic X-ray contour & biometric grid revealed strictly inside hover lens
    float dx = 0.0024;
    float dy = 0.0020;
    float lR = dot(texture2D(uPortraitMap, vUv + vec2(dx, 0.0)).rgb, vec3(0.333));
    float lL = dot(texture2D(uPortraitMap, vUv - vec2(dx, 0.0)).rgb, vec3(0.333));
    float lU = dot(texture2D(uPortraitMap, vUv + vec2(0.0, dy)).rgb, vec3(0.333));
    float lD = dot(texture2D(uPortraitMap, vUv - vec2(0.0, dy)).rgb, vec3(0.333));
    float edgeMag = clamp(length(vec2(lR - lL, lU - lD)) * 6.5, 0.0, 1.0);

    float scanLines = sin(vUv.y * 280.0 - uTime * 7.0) * 0.5 + 0.5;
    float hexGrid = max(
      step(0.965, fract(vUv.x * 26.0)),
      step(0.965, fract(vUv.y * 32.0))
    );

    vec3 cyberBase = vec3(rawLuma * 0.38) + vec3(0.92, 0.12, 0.18) * (edgeMag * 0.85 + scanLines * 0.04 + hexGrid * 0.06);
    vec3 blended = mix(portraitColor, cyberBase, cursorAperture * 0.72);

    // Precision rotating crimson reticle ring around cursor
    float outerRing = smoothstep(0.0055, 0.0, abs(cursorDist - lensRadius)) * uHoverStrength;
    float innerRing = smoothstep(0.0024, 0.0, abs(cursorDist - (lensRadius - 0.011))) * uHoverStrength;
    float dashedTicks = step(0.36, fract((angle + uTime * 0.85) * 12.0 / 6.2831853));
    float reticleRing = outerRing * (0.42 + 0.58 * dashedTicks) + innerRing * 0.45;

    float crossH = smoothstep(0.0022, 0.0, abs(aspectDelta.y)) * step(lensRadius - 0.014, abs(aspectDelta.x)) * step(abs(aspectDelta.x), lensRadius + 0.016);
    float crossV = smoothstep(0.0022, 0.0, abs(aspectDelta.x)) * step(lensRadius - 0.014, abs(aspectDelta.y)) * step(abs(aspectDelta.y), lensRadius + 0.016);
    float crosshairs = (crossH + crossV) * uHoverStrength;

    float localLaserY = sin(uTime * 3.0) * (lensRadius * 0.75);
    float cursorLaser = exp(-abs(aspectDelta.y - localLaserY) * 165.0) * cursorAperture * 0.45;

    vec3 crimsonGlow = vec3(0.96, 0.14, 0.20);
    vec3 finalRgb = blended + crimsonGlow * (reticleRing * 1.15 + crosshairs * 1.1 + cursorLaser);

    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

export function HeroThreeStage({
  portraitUrl,
  maskConfig,
}: {
  portraitUrl: string;
  robotMaskUrl?: string;
  maskConfig: MaskConfig;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const maskConfigRef = useRef<MaskConfig>(maskConfig);
  const updatePortraitFnRef = useRef<((url: string) => void) | null>(null);

  useEffect(() => {
    maskConfigRef.current = maskConfig;
  }, [maskConfig]);

  useEffect(() => {
    updatePortraitFnRef.current?.(portraitUrl);
  }, [portraitUrl]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        premultipliedAlpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 2 : 3));

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 656;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.background = 'transparent';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.6);

    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 16;
    fallbackCanvas.height = 16;
    const fbCtx = fallbackCanvas.getContext('2d')!;
    fbCtx.clearRect(0, 0, 16, 16);
    const fallbackTex = new THREE.CanvasTexture(fallbackCanvas);
    fallbackTex.colorSpace = THREE.NoColorSpace;

    const textureLoader = new THREE.TextureLoader();
    let currentPortraitTex: THREE.Texture = fallbackTex;

    const PORTRAIT_ASPECT = 754 / 952;
    const planeHeight = 4.92;
    const planeWidth = planeHeight * PORTRAIT_ASPECT;

    const portraitMat = new THREE.ShaderMaterial({
      uniforms: {
        uPortraitMap: { value: fallbackTex },
        uTime: { value: 0 },
        uMouseUv: { value: new THREE.Vector2(0.5, 0.65) },
        uHoverStrength: { value: 0 },
        uLensRadius: { value: 0.18 },
        uAspect: { value: PORTRAIT_ASPECT },
        uTexelSize: { value: new THREE.Vector2(1 / 1508, 1 / 1904) },
      },
      vertexShader: PORTRAIT_VERTEX_SHADER,
      fragmentShader: PORTRAIT_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });

    const portraitGeo = new THREE.PlaneGeometry(planeWidth, planeHeight, 44, 44);
    const portraitMesh = new THREE.Mesh(portraitGeo, portraitMat);
    portraitMesh.layers.enable(1);
    sculptureGroup.add(portraitMesh);

    const loadPortrait = (url: string) => {
      textureLoader.load(
        url,
        (tex) => {
          // Keep raw sRGB bytes 1:1 into custom ShaderMaterial (prevents linear-space darkening)
          tex.colorSpace = THREE.NoColorSpace;
          // Disable mipmap downsampling so fine facial details stay razor-sharp
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;

          const imgW = (tex.image as HTMLImageElement | undefined)?.naturalWidth || (tex.image as HTMLImageElement | undefined)?.width || 1508;
          const imgH = (tex.image as HTMLImageElement | undefined)?.naturalHeight || (tex.image as HTMLImageElement | undefined)?.height || 1904;
          portraitMat.uniforms.uTexelSize.value.set(1 / imgW, 1 / imgH);

          const texAspect = imgW / imgH;
          portraitMat.uniforms.uAspect.value = texAspect;
          const fitScaleX = Math.min(texAspect / PORTRAIT_ASPECT, 1.15);
          const fitScaleY = texAspect > PORTRAIT_ASPECT ? (PORTRAIT_ASPECT / texAspect) * fitScaleX : 1;
          portraitMesh.scale.set(fitScaleX, fitScaleY, 1);

          if (currentPortraitTex && currentPortraitTex !== fallbackTex) currentPortraitTex.dispose();
          currentPortraitTex = tex;
          portraitMat.uniforms.uPortraitMap.value = tex;
        },
        undefined,
        () => {}
      );
    };
    loadPortrait(portraitUrl);
    updatePortraitFnRef.current = loadPortrait;

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let isPointerInside = false;
    let targetRotX = 0;
    let targetRotY = 0;
    const pointerUvTarget = new THREE.Vector2(0.5, 0.65);

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      _vec2.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _vec2.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (maskConfigRef.current.parallaxEnabled && !prefersReducedMotion) {
        targetRotY = _vec2.x * 0.08;
        targetRotX = -_vec2.y * 0.05;
      }

      raycaster.setFromCamera(_vec2, camera);
      const hits = raycaster.intersectObject(portraitMesh, false);
      if (hits.length > 0 && hits[0].uv) {
        isPointerInside = true;
        pointerUvTarget.set(hits[0].uv.x, hits[0].uv.y);
      } else {
        isPointerInside = false;
      }
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
      targetRotX = 0;
      targetRotY = 0;
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointermove', handlePointerMove);
    canvasEl.addEventListener('pointerdown', handlePointerMove);
    canvasEl.addEventListener('pointerleave', handlePointerLeave);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => setWebglFailed(false);
    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(250, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) renderer.compile(scene, camera);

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
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const cfg = maskConfigRef.current;

      portraitMat.uniforms.uTime.value = prefersReducedMotion ? 0 : elapsed;

      const targetLensRadius = THREE.MathUtils.mapLinear(cfg.brushRadius, 52, 150, 0.13, 0.25);
      portraitMat.uniforms.uLensRadius.value = THREE.MathUtils.damp(
        portraitMat.uniforms.uLensRadius.value,
        targetLensRadius,
        10,
        delta
      );

      portraitMat.uniforms.uHoverStrength.value = THREE.MathUtils.damp(
        portraitMat.uniforms.uHoverStrength.value,
        isPointerInside ? 1 : 0,
        11,
        delta
      );
      portraitMat.uniforms.uMouseUv.value.x = THREE.MathUtils.damp(
        portraitMat.uniforms.uMouseUv.value.x,
        pointerUvTarget.x,
        15,
        delta
      );
      portraitMat.uniforms.uMouseUv.value.y = THREE.MathUtils.damp(
        portraitMat.uniforms.uMouseUv.value.y,
        pointerUvTarget.y,
        15,
        delta
      );

      const rxTarget = cfg.parallaxEnabled && !prefersReducedMotion ? targetRotX : 0;
      const ryTarget = cfg.parallaxEnabled && !prefersReducedMotion ? targetRotY : 0;
      sculptureGroup.rotation.x = THREE.MathUtils.damp(sculptureGroup.rotation.x, rxTarget, 5, delta);
      sculptureGroup.rotation.y = THREE.MathUtils.damp(sculptureGroup.rotation.y, ryTarget, 5, delta);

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
      canvasEl.removeEventListener('pointermove', handlePointerMove);
      canvasEl.removeEventListener('pointerdown', handlePointerMove);
      canvasEl.removeEventListener('pointerleave', handlePointerLeave);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      portraitGeo.dispose();
      portraitMat.dispose();
      fallbackTex.dispose();
      if (currentPortraitTex && currentPortraitTex !== fallbackTex) currentPortraitTex.dispose();
      renderer.dispose();
      if (canvasEl.parentElement === container) container.removeChild(canvasEl);
    };
  }, []);

  return (
    <div className="relative h-full max-w-full w-auto aspect-[754/952] flex items-end justify-center">
      {webglFailed ? (
        <img
          src={portraitUrl}
          alt="Shivam Yadav — Full-Stack Developer"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain object-bottom select-none"
        />
      ) : (
        <div
          ref={mountRef}
          className="w-full h-full cursor-crosshair select-none"
          aria-label="Shivam Yadav Monochrome Studio Portrait with Interactive Three.js Biometric Scanner"
        />
      )}
    </div>
  );
}
