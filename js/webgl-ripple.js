/**
 * 南京艺术培训机构官网 — WebGL GLSL 画作液态绸缎水波与滚动剪切着色器 (webgl-ripple.js)
 * ==========================================================================
 * 2026 Awwwards SOTD 前沿技术：
 * - 在标记 [data-webgl-ripple] 的大幅艺术画作/舞蹈剧照上实时绑定 GPU 纹理平面
 * - 鼠标悬停并移动时，片元着色器实时生成如拂过真丝水面的柔和液态波纹 + 极细腻光学色散高光
 * - 实时读取 Lenis 滚动速度 (window.__JWT_SCROLL_VEL) 驱动极克制的绸缎微幅滚动弯曲
 * - 严格保持图片 object-fit: cover 原始构图零拉伸；DPR 封顶 1.75；离屏自动停帧；零第三方库
 */

(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (reduceMotion.matches || !finePointer.matches) return;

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
    uniform sampler2D uTex;
    uniform vec2 uRes;
    uniform vec2 uImgRes;
    uniform vec2 uMouse;
    uniform float uHover;
    uniform float uTime;
    uniform float uVelocity;
    uniform float uScrollBend;

    // 精准模拟 CSS object-fit: cover + 悬停微幅柔焦推进，确保 WebGL 纹理与原图构图 100% 重合零跳变
    vec2 coverUv(vec2 uv, vec2 res, vec2 imgRes, float zoom) {
      float canvasRatio = res.x / max(res.y, 1.0);
      float imgRatio = imgRes.x / max(imgRes.y, 1.0);
      vec2 scale = vec2(1.0);
      if (canvasRatio > imgRatio) {
        scale.y = imgRatio / canvasRatio;
      } else {
        scale.x = canvasRatio / imgRatio;
      }
      return (uv - 0.5) * (scale / zoom) + 0.5;
    }

    void main() {
      vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
      vec2 uv = vUv;

      // 滚动速度产生的丝绸纵波微曲
      float scrollWave = sin(uv.x * 3.14159) * uScrollBend * 0.012;
      uv.y += scrollWave;

      // 鼠标局部液态绸缎水波场
      vec2 delta = (uv - uMouse) * aspect;
      float dist = length(delta);
      float radius = 0.42;
      float falloff = smoothstep(radius, 0.0, dist);
      float rippleAmp = falloff * uHover * (0.014 + uVelocity * 0.022);
      float wave = sin(dist * 24.0 - uTime * 5.2);
      vec2 dir = dist > 0.0001 ? normalize(delta) : vec2(0.0);

      vec2 displacedUv = uv + (dir / aspect) * wave * rippleAmp;
      float zoom = 1.0 + uHover * 0.032;

      // 极细腻光学色散（仅在波纹峰值处呈现淡淡美术馆透镜折射，克制不花哨）
      float chroma = rippleAmp * 0.32;
      vec2 uvR = coverUv(displacedUv + vec2(chroma, 0.0), uRes, uImgRes, zoom);
      vec2 uvG = coverUv(displacedUv, uRes, uImgRes, zoom);
      vec2 uvB = coverUv(displacedUv - vec2(chroma, 0.0), uRes, uImgRes, zoom);

      // WebGL 纹理 Y 轴翻转
      uvR.y = 1.0 - uvR.y;
      uvG.y = 1.0 - uvG.y;
      uvB.y = 1.0 - uvB.y;

      float r = texture2D(uTex, clamp(uvR, 0.001, 0.999)).r;
      float g = texture2D(uTex, clamp(uvG, 0.001, 0.999)).g;
      float b = texture2D(uTex, clamp(uvB, 0.001, 0.999)).b;

      // 局部丝绸暖金微高光
      float sheen = falloff * uHover * (0.045 + uVelocity * 0.05);
      vec3 col = vec3(r, g, b) + vec3(0.95, 0.84, 0.68) * sheen;

      gl_FragColor = vec4(col, uHover * 0.98 + abs(uScrollBend) * 0.25);
    }
  `;

  function createShader(gl, type, src) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function attachRippleCanvas(container) {
    const img = container.querySelector("img");
    if (!img) return;

    function initWhenLoaded() {
      if (!img.naturalWidth || !img.naturalHeight) return;

      const canvas = document.createElement("canvas");
      canvas.className = "webgl-ripple-canvas";
      canvas.setAttribute("aria-hidden", "true");
      container.appendChild(canvas);

      const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "high-performance"
      });
      if (!gl) {
        canvas.remove();
        return;
      }

      const vs = createShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        canvas.remove();
        return;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        canvas.remove();
        return;
      }

      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const posLoc = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      } catch (_) {
        canvas.remove();
        return;
      }
      container.classList.add("has-webgl-ripple");

      const uRes = gl.getUniformLocation(prog, "uRes");
      const uImgRes = gl.getUniformLocation(prog, "uImgRes");
      const uMouse = gl.getUniformLocation(prog, "uMouse");
      const uHover = gl.getUniformLocation(prog, "uHover");
      const uTime = gl.getUniformLocation(prog, "uTime");
      const uVelocity = gl.getUniformLocation(prog, "uVelocity");
      const uScrollBend = gl.getUniformLocation(prog, "uScrollBend");

      let hoverTarget = 0;
      let hoverCur = 0;
      let mouseTarget = { x: 0.5, y: 0.5 };
      let mouseCur = { x: 0.5, y: 0.5 };
      let pointerVel = 0;
      let isInView = false;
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
      if ("ResizeObserver" in window) {
        new ResizeObserver(resize).observe(container);
      } else {
        window.addEventListener("resize", resize);
      }

      function ensureLoop() {
        if (!rafId && isInView) {
          rafId = requestAnimationFrame(render);
        }
      }

      container.addEventListener(
        "pointerenter",
        () => {
          hoverTarget = 1;
          ensureLoop();
        },
        { passive: true }
      );

      container.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch") return;
          const rect = container.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
          const ny = Math.min(Math.max(1 - (e.clientY - rect.top) / rect.height, 0), 1);
          const dist = Math.hypot(nx - mouseTarget.x, ny - mouseTarget.y);
          mouseTarget.x = nx;
          mouseTarget.y = ny;
          pointerVel = Math.min(pointerVel + dist * 6.5, 1.2);
          hoverTarget = 1;
          ensureLoop();
        },
        { passive: true }
      );

      container.addEventListener(
        "pointerleave",
        () => {
          hoverTarget = 0;
          ensureLoop();
        },
        { passive: true }
      );

      function render(now) {
        if (!isInView) {
          rafId = 0;
          return;
        }

        hoverCur += (hoverTarget - hoverCur) * 0.085;
        mouseCur.x += (mouseTarget.x - mouseCur.x) * 0.12;
        mouseCur.y += (mouseTarget.y - mouseCur.y) * 0.12;
        pointerVel *= 0.91;

        const rawScroll = typeof window.__JWT_SCROLL_VEL === "number" ? window.__JWT_SCROLL_VEL : 0;
        const scrollBend = Math.max(-1.0, Math.min(1.0, rawScroll * 0.025));

        if (hoverCur < 0.008 && Math.abs(scrollBend) < 0.01 && hoverTarget === 0) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          canvas.style.opacity = "0";
          rafId = 0;
          return;
        }

        canvas.style.opacity = "1";
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uImgRes, img.naturalWidth, img.naturalHeight);
        gl.uniform2f(uMouse, mouseCur.x, mouseCur.y);
        gl.uniform1f(uHover, hoverCur);
        gl.uniform1f(uTime, (now - startTime) * 0.001);
        gl.uniform1f(uVelocity, pointerVel);
        gl.uniform1f(uScrollBend, scrollBend);
        gl.drawArrays(gl.TRIANGLES, 0, 6);

        rafId = requestAnimationFrame(render);
      }

      const io = new IntersectionObserver(
        ([entry]) => {
          isInView = entry.isIntersecting;
          if (!isInView && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { rootMargin: "100px 0px" }
      );
      io.observe(container);
    }

    if (img.complete && img.naturalWidth > 0) {
      initWhenLoaded();
    } else {
      img.addEventListener("load", initWhenLoaded, { once: true });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-webgl-ripple]").forEach(attachRippleCanvas);
  });
})();
