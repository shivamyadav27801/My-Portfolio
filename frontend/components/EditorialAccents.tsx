export function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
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

export function CrimsonStarMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 1.2L13.55 10.45L22.8 12L13.55 13.55L12 22.8L10.45 13.55L1.2 12L10.45 10.45L12 1.2Z"
        fill="#D91E28"
      />
    </svg>
  );
}

export function WhiteStarMark({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 1.2L13.45 10.55L22.8 12L13.45 13.45L12 22.8L10.55 13.45L1.2 12L10.55 10.55L12 1.2Z"
        fill="#F4F4F6"
      />
    </svg>
  );
}

export function HelloScriptSvg({ text = "Hello, I'm" }: { text?: string }) {
  return (
    <div className="select-none leading-none -mb-2 sm:-mb-2.5" aria-label={text}>
      <span className="font-script text-[42px] sm:text-[50px] lg:text-[54px] text-[#E11E28] font-normal tracking-normal inline-block -rotate-2 drop-shadow-[0_2px_10px_rgba(200,29,37,0.28)]">
        {text}
      </span>
    </div>
  );
}

export function SignatureScriptSvg({ text = 'Shivam' }: { text?: string }) {
  return (
    <div className="select-none leading-none" aria-label={text}>
      <span className="font-script text-[46px] sm:text-[52px] text-white font-normal tracking-normal inline-block">
        {text}
      </span>
    </div>
  );
}
