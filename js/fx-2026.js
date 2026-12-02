/**
 * 南京艺术培训机构官网 — 2026 前沿交互与物理动效引擎 (fx-2026.js v2)
 * ==========================================================================
 * 1. 剧场开幕仪式帷幕 (0.85s 单次会话优雅掀幕，不拖慢回访)
 * 2. Lenis 电影级物理惯性平滑滚动（与 GSAP ScrollTrigger 毫秒同步 + 注入 WebGL 速度）
 * 3. 巨幕动能排版幕间带（随 Lenis 滚动速度实时加速与微倾斜）
 * 4. 顶部 2px 阅读进度条 + 导航栏滚动景深态 + 宣纸微颗粒层
 * 5. 画廊智能磁吸语境光标（探索课程 / 打开档案 / 鉴赏 / ⇄ 拖动 + 按钮磁吸）
 * 6. 整行遮罩基线显现（保留思源宋体 100% 原生光学字距与标点对齐）
 * 7. 美术馆画框追光镜面扫掠 (Specular Track-Light Sheen)
 */

(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  window.__JWT_SCROLL_VEL = 0;

  /* ========================================================================
     1. 剧场开幕仪式帷幕 (0.85s 丝滑掀幕，仅首页首次进入触发)
     ======================================================================== */
  function initStageCurtain() {
    const curtain = document.getElementById("stage-curtain");
    if (!curtain) return;

    const alreadySeen = (() => {
      try {
        return sessionStorage.getItem("jwt_curtain_seen") === "1";
      } catch (_) {
        return false;
      }
    })();

    if (reduceMotion.matches || alreadySeen) {
      curtain.remove();
      document.dispatchEvent(new CustomEvent("jwt:curtain-done"));
      return;
    }

    const fillEl = curtain.querySelector(".stage-curtain-fill");
    const numEl = curtain.querySelector(".stage-curtain-num");
    const duration = 680;
    const t0 = performance.now();

    function step(now) {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const pct = Math.round(eased * 100);
      if (fillEl) fillEl.style.width = `${pct}%`;
      if (numEl) numEl.textContent = String(pct).padStart(2, "0");

      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        try {
          sessionStorage.setItem("jwt_curtain_seen", "1");
        } catch (_) {}
        setTimeout(() => {
          curtain.classList.add("is-done");
          document.dispatchEvent(new CustomEvent("jwt:curtain-done"));
          setTimeout(() => curtain.remove(), 980);
        }, 120);
      }
    }

    requestAnimationFrame(step);
  }

  /* ========================================================================
     2. 宣纸微颗粒层 + 顶部 2px 连续阅读进度发丝线 + 导航滚动景深
     ======================================================================== */
  function initAtmosphereAndHeaderProgress() {
    if (!document.querySelector(".museum-grain-overlay")) {
      const grain = document.createElement("div");
      grain.className = "museum-grain-overlay";
      grain.setAttribute("aria-hidden", "true");
      document.body.appendChild(grain);
    }

    const header = document.querySelector(".site-header");
    if (!header) return;

    const bar = document.createElement("div");
    bar.className = "header-read-progress";
    bar.setAttribute("aria-hidden", "true");
    header.appendChild(bar);

    function syncProgress() {
      const y = window.scrollY || window.pageYOffset || 0;
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(y / max, 0), 1);
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      header.classList.toggle("is-scrolled", y > 36);
    }

    window.addEventListener("scroll", syncProgress, { passive: true });
    window.addEventListener("resize", syncProgress);
    syncProgress();
  }

  /* ========================================================================
     3. Lenis 物理惯性平滑滚动（与 GSAP ScrollTrigger 毫秒同步）
     ======================================================================== */
  function initLenisSmoothScroll() {
    if (reduceMotion.matches || !window.Lenis) return;

    const lenis = new window.Lenis({
      duration: 1.14,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.96,
      touchMultiplier: 1.6
    });

    window.__JWT_LENIS = lenis;

    lenis.on("scroll", (e) => {
      window.__JWT_SCROLL_VEL = e.velocity || 0;
      if (window.ScrollTrigger) {
        window.ScrollTrigger.update();
      }
    });

    if (window.gsap) {
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    const modalSelectors = ["#showcase-lightbox", "#folder-drawer-backdrop"];
    function syncModalLock() {
      const hasOpenModal = modalSelectors.some((sel) =>
        document.querySelector(sel)?.classList.contains("open")
      );
      if (hasOpenModal) lenis.stop();
      else lenis.start();
    }

    const mo = new MutationObserver(syncModalLock);
    modalSelectors.forEach((sel) => {
      const node = document.querySelector(sel);
      if (node) mo.observe(node, { attributes: true, attributeFilter: ["class"] });
    });

    document.addEventListener("click", (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -82, duration: 1.1 });
    });
  }

  /* ========================================================================
     4. 巨幕动能排版幕间带 (随滚动速度动态加速与克制倾斜)
     ======================================================================== */
  function initKineticMarquee() {
    const track = document.getElementById("kinetic-marquee-track");
    if (!track || reduceMotion.matches) return;

    let offset = 0;
    let smoothSkew = 0;
    let isVisible = false;
    let rafId = 0;

    function tick() {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        const vel = typeof window.__JWT_SCROLL_VEL === "number" ? window.__JWT_SCROLL_VEL : 0;
        const speed = 0.65 + Math.min(Math.abs(vel) * 0.22, 6.5);
        offset += vel < -1 ? -speed * 0.75 : speed;
        if (offset >= halfWidth) offset -= halfWidth;
        if (offset < 0) offset += halfWidth;

        const targetSkew = Math.max(-7, Math.min(7, vel * -0.14));
        smoothSkew += (targetSkew - smoothSkew) * 0.1;
        track.style.transform = `translate3d(${(-offset).toFixed(1)}px, 0, 0) skewX(${smoothSkew.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId) rafId = requestAnimationFrame(tick);
      },
      { rootMargin: "160px 0px" }
    );
    io.observe(track.parentElement);
  }

  /* ========================================================================
     5. 画廊智能磁吸语境光标 + 按钮磁吸微位移
     ======================================================================== */
  function initMagneticArtCursor() {
    if (reduceMotion.matches || !isFinePointer.matches) return;

    const cursor = document.createElement("div");
    cursor.className = "art-cursor";
    cursor.id = "art-cursor";
    cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = `
      <div class="art-cursor-ring">
        <span class="art-cursor-label"></span>
      </div>
    `;
    document.body.appendChild(cursor);

    const labelEl = cursor.querySelector(".art-cursor-label");
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let hasMoved = false;

    function resolveContext(el) {
      if (!el) return { mode: "idle", label: "" };
      // 表单区与纯文字阅读区保持原生指针，绝不浮现多余圆圈遮挡文字或表单控件
      if (el.closest("form, .booking-form-card, .booking-live-ticket, .booking-history-panel, input, select, textarea")) {
        return { mode: "idle", label: "" };
      }
      if (el.closest("#ring-viewport, #selected-works-stage")) {
        if (el.closest(".sw-card--active, .ring-card.is-center")) {
          return { mode: "label", label: "鉴赏" };
        }
        return { mode: "label", label: "⇄ 拖动" };
      }
      if (el.closest(".art-folder-trigger")) {
        return { mode: "label", label: "打开档案" };
      }
      if (el.closest(".portal-card")) {
        return { mode: "label", label: "探索课程" };
      }
      if (el.closest(".showcase-item")) {
        return { mode: "label", label: "鉴赏作品" };
      }
      return { mode: "idle", label: "" };
    }

    function applyCursorContext(el) {
      const ctx = resolveContext(el);
      const show = ctx.mode === "label";
      cursor.classList.toggle("is-active", show);
      cursor.classList.toggle("has-label", show);
      if (show && ctx.label && labelEl.textContent !== ctx.label) {
        labelEl.textContent = ctx.label;
      }
    }

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        targetX = e.clientX;
        targetY = e.clientY;
        if (!hasMoved) {
          curX = targetX;
          curY = targetY;
          hasMoved = true;
        }
        applyCursorContext(e.target);
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-active", "has-label");
    });

    // 滚动页面但鼠标未移动时，实时重算指针下方真实元素，避免旧语境胶囊残留
    window.addEventListener(
      "scroll",
      () => {
        if (!hasMoved) return;
        applyCursorContext(document.elementFromPoint(targetX, targetY));
      },
      { passive: true }
    );

    function animateCursor() {
      curX += (targetX - curX) * 0.17;
      curY += (targetY - curY) * 0.17;
      cursor.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0)`;
      requestAnimationFrame(animateCursor);
    }
    requestAnimationFrame(animateCursor);

    document
      .querySelectorAll(".btn-primary, .btn-outline-light, .btn-outline-dark, .portal-card-arrow, .ring-ctrl-btn--open")
      .forEach((btn) => {
        btn.classList.add("is-magnetic");
        btn.addEventListener("pointermove", (e) => {
          if (e.pointerType === "touch") return;
          const rect = btn.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width - 0.5;
          const relY = (e.clientY - rect.top) / rect.height - 0.5;
          btn.style.transform = `translate3d(${(relX * 11).toFixed(1)}px, ${(relY * 7).toFixed(1)}px, 0)`;
        });
        btn.addEventListener("pointerleave", () => {
          btn.style.transform = "";
        });
      });
  }

  /* ========================================================================
     6. 整行遮罩基线显现 (完美保留思源宋体原生字距与标点对齐，零碎字错位)
     ======================================================================== */
  function initLineMaskReveal() {
    if (reduceMotion.matches) return;

    const headings = document.querySelectorAll(
      ".hero-title, .course-hero-title, .page-hero-title, .sw-top-title, .section-title, .dual-portal-intro-title"
    );
    if (!headings.length) return;

    function wrapLines(el) {
      if (el.dataset.lineSplit === "1") return;
      el.dataset.lineSplit = "1";
      const html = el.innerHTML.trim();
      if (!html) return;

      // 按 <br> 分行，每行作为完整原生排印块升起，绝不拆散中文字符间距
      const parts = html.split(/<br\s*\/?>/i);
      el.innerHTML = parts
        .map(
          (part, idx) =>
            `<span class="split-line-mask"><span class="split-line-inner" style="--line-delay:${idx * 120}ms">${part}</span></span>`
        )
        .join("");
    }

    const observer =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  entry.target.classList.add("is-split-visible");
                  observer.unobserve(entry.target);
                }
              });
            },
            { threshold: 0.12, rootMargin: "0px 0px -20px 0px" }
          )
        : null;

    const heroHeadings = [];
    headings.forEach((h) => {
      wrapLines(h);
      const isHero =
        h.classList.contains("hero-title") ||
        h.classList.contains("course-hero-title") ||
        h.classList.contains("page-hero-title");
      if (isHero) {
        heroHeadings.push(h);
      } else if (observer) {
        observer.observe(h);
      } else {
        h.classList.add("is-split-visible");
      }
    });

    function revealHeroes() {
      heroHeadings.forEach((h) => h.classList.add("is-split-visible"));
    }

    if (document.getElementById("stage-curtain")) {
      document.addEventListener("jwt:curtain-done", () => setTimeout(revealHeroes, 120), { once: true });
      // 安全兜底
      setTimeout(revealHeroes, 1200);
    } else {
      requestAnimationFrame(() => requestAnimationFrame(revealHeroes));
    }
  }

  /* ========================================================================
     7. 美术馆画框追光镜面扫掠 (Specular Track-Light Sheen)
     ======================================================================== */
  function initSpecularSheen() {
    if (reduceMotion.matches || !isFinePointer.matches) return;

    const selector =
      ".course-card-thumb, .showcase-thumb, .course-hero-visual, .page-hero-media, .philosophy-media";

    function markSheenElements() {
      document.querySelectorAll(selector).forEach((el) => el.classList.add("fx-sheen"));
    }

    markSheenElements();
    const mo = new MutationObserver(markSheenElements);
    mo.observe(document.body, { childList: true, subtree: true });

    let activeCard = null;
    document.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const card = e.target.closest(selector);
        if (activeCard && activeCard !== card) {
          activeCard.style.setProperty("--sheen-alpha", "0");
        }
        activeCard = card;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--sheen-x", `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty("--sheen-y", `${(e.clientY - rect.top).toFixed(1)}px`);
        card.style.setProperty("--sheen-alpha", "1");
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      if (activeCard) {
        activeCard.style.setProperty("--sheen-alpha", "0");
        activeCard = null;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initStageCurtain();
    initAtmosphereAndHeaderProgress();
    initLenisSmoothScroll();
    initKineticMarquee();
    initMagneticArtCursor();
    initLineMaskReveal();
    initSpecularSheen();
  });
})();
