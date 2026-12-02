/**
 * 南京艺术培训机构官网 — 原生 WebGL + GLSL 晶莹绸缎流光与剧场金尘着色器 (webgl-silk.js v2)
 * ==========================================================================
 * 彻底消除浑浊雾斑：采用纯净透明底色上的锐利绸缎光线苛性波 (Luminous Silk Caustics)
 * 与晶莹剧场浮尘粒子，随指针轨迹与 Lenis 滚动速度优雅起伏，稳锁 60fps。
 */

(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceMotion.matches) return;

  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;

    varying vec2 vUv;
    uniform float uTime;
    uniform vec2 uResolution;
    uniform vec2 uMouse;
    uniform float uMouseEnergy;
    uniform float uScrollVel;
    uniform float uIntensity;

    float hash(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }

    // 纤细如真丝光缕的流光丝带（无浑浊烟雾块）
    float silkFilament(vec2 p, float phase, float freq, float amp, float thickness) {
      float t = uTime * 0.42 + phase + uScrollVel * 0.06;
      float wave = sin(p.x * freq + t) * amp
                 + cos(p.x * (freq * 1.7) - t * 0.72 + phase) * (amp * 0.42);
      float d = abs(p.y - wave);
      return pow(thickness / (d + thickness * 0.7), 2.2);
    }

    // 晶莹暖金剧场光尘粒子
    float sparkLayer(vec2 uv, float scale, float speed, float seed) {
      vec2 p = uv * scale;
      p.y -= uTime * speed;
      p.x += sin(uTime * 0.4 + p.y * 0.7 + seed) * 0.22;
      vec2 id = floor(p);
      vec2 gv = fract(p) - 0.5;
      float rnd = hash(id + seed);
      if (rnd < 0.78) return 0.0;
      vec2 offset = vec2(hash(id + seed * 1.9) - 0.5, hash(id + seed * 3.3) - 0.5) * 0.6;
      float d = length(gv - offset);
      float twinkle = 0.4 + 0.6 * sin(uTime * (2.0 + rnd * 3.5) + rnd * 30.0);
      return smoothstep(0.085, 0.0, d) * twinkle * (rnd - 0.78) * 4.5;
    }

    void main() {
      vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
      vec2 uv = vUv;
      vec2 p = (uv - 0.5) * aspect;
      vec2 m = (uMouse - 0.5) * aspect;

      // 鼠标柔和引力场轻拂光缕
      float distM = length(p - m);
      float mousePull = exp(-distM * 3.2) * (0.14 + uMouseEnergy * 0.22);
      vec2 warped = p + vec2(0.0, (p.y - m.y) * mousePull * 0.65);

      // 3 条交织流动的真丝光缕（斜向贯穿，呼应红绸走势）
      vec2 tilted = vec2(warped.x * 0.94 + warped.y * 0.34, warped.y * 0.94 - warped.x * 0.34);
      float f1 = silkFilament(tilted - vec2(0.0, -0.06), 0.0, 2.3, 0.14, 0.012);
      float f2 = silkFilament(tilted - vec2(0.0,  0.04), 2.1, 2.9, 0.11, 0.009);
      float f3 = silkFilament(tilted - vec2(0.0, -0.14), 4.2, 1.9, 0.16, 0.008);

      vec3 colVermilion = vec3(0.84, 0.27, 0.14);
      vec3 colGold      = vec3(0.95, 0.78, 0.52);

      vec3 col = colVermilion * (f1 * 0.36 + f3 * 0.26)
               + colGold      * (f2 * 0.24 + f1 * 0.12);

      // 鼠标暖金聚光微晕（极克制，绝不产生脏雾）
      float aura = exp(-distM * 3.6) * (0.18 + uMouseEnergy * 0.28);
      col += mix(colGold, colVermilion, 0.32) * aura;

      // 晶莹浮尘光点
      float sparks = sparkLayer(uv * aspect, 9.0, 0.11, 1.7) * 0.75
                   + sparkLayer(uv * aspect, 15.5, 0.17, 6.3) * 0.5;
      col += colGold * sparks * (0.55 + aura * 1.4);

      // 柔和四边渐隐，与背景漆黑融为一体
      float mask = smoothstep(0.02, 0.26, uv.x) * smoothstep(0.98, 0.74, uv.x)
                 * smoothstep(0.04, 0.24, uv.y) * smoothstep(0.96, 0.76, uv.y);

      // 保护左侧文字阅读区不被高光遮挡
      float leftSafe = smoothstep(0.05, 0.45, uv.x) * 0.65 + 0.35;

      vec3 outCol = col * mask * leftSafe * uIntensity;
      float alpha = clamp(max(outCol.r, max(outCol.g, outCol.b)) * 1.15, 0.0, 0.78);
      gl_FragColor = vec4(outCol, alpha);
    }
  `;

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function mountWebGLSilk(container, intensity) {
    const canvas = document.createElement("canvas");
    canvas.className = "webgl-silk-canvas";
    canvas.setAttribute("aria-hidden", "true");
    container.prepend(canvas);

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      premultipliedAlpha: true
    });
    if (!gl) {
      canvas.remove();
      return null;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      canvas.remove();
      return null;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.remove();
      return null;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uMouseEnergy = gl.getUniformLocation(program, "uMouseEnergy");
    const uScrollVel = gl.getUniformLocation(program, "uScrollVel");
    const uIntensity = gl.getUniformLocation(program, "uIntensity");

    let mouseTarget = { x: 0.68, y: 0.48 };
    let mouseCur = { x: 0.68, y: 0.48 };
    let mouseEnergy = 0;
    let isVisible = false;
    let rafId = 0;
    const startTime = performance.now();

    function resize() {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }

    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(container);
    else window.addEventListener("resize", resize);

    container.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = 1.0 - (e.clientY - rect.top) / rect.height;
        const dist = Math.hypot(nx - mouseTarget.x, ny - mouseTarget.y);
        mouseTarget.x = Math.min(Math.max(nx, 0), 1);
        mouseTarget.y = Math.min(Math.max(ny, 0), 1);
        mouseEnergy = Math.min(mouseEnergy + dist * 4.2, 1.0);
      },
      { passive: true }
    );

    function draw(now) {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      mouseCur.x += (mouseTarget.x - mouseCur.x) * 0.08;
      mouseCur.y += (mouseTarget.y - mouseCur.y) * 0.08;
      mouseEnergy *= 0.92;

      const scrollVel = typeof window.__JWT_SCROLL_VEL === "number" ? window.__JWT_SCROLL_VEL : 0;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, (now - startTime) * 0.001);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mouseCur.x, mouseCur.y);
      gl.uniform1f(uMouseEnergy, mouseEnergy);
      gl.uniform1f(uScrollVel, Math.max(-14, Math.min(14, scrollVel * 0.09)));
      gl.uniform1f(uIntensity, intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(draw);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId) rafId = requestAnimationFrame(draw);
      },
      { rootMargin: "120px 0px" }
    );
    io.observe(container);
    return { canvas };
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-webgl-silk]").forEach((el) => {
      const intensity = parseFloat(el.getAttribute("data-webgl-silk") || "0.8");
      mountWebGLSilk(el, Number.isFinite(intensity) ? intensity : 0.8);
    });
  });
})();
