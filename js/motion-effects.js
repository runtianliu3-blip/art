/**
 * 南京艺术培训机构官网 — 核心创意动效引擎 (motion-effects.js)
 * ==========================================================================
 * 1. 首页课程入口下一屏：滚动展开的扇形卡片 (GSAP + ScrollTrigger)
 *    - 叙事线：「01 日常练习 → 02 排练或创作 → 03 成果展示 → 预约体验课」
 *    - 连续性保证：同一张领头主卡贯穿斜卡入场、扇形展开、收拢及右移放大（移动端移至上方），零跳图
 * 2. 学员风采页首屏：3D 环形画廊 (CSS 3D 凹面内环 + JS 惯性拖拽/触控横滑)
 *    - 视觉纵深：开场从中央散开沿环转动，两侧近景大图掠过，中央远景小图形成深邃纵深
 * 3. 无障碍适配：自动检测 prefers-reduced-motion: reduce，直接展示静态可浏览作品卡与图文
 */

(function () {
  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ========================================================================
     动效一：首页「滚动展开的扇形卡片」
     ======================================================================== */
  function initFanStorySection() {
    const section = document.getElementById("story-fan-section");
    if (!section || !DATA.fanStory) return;

    const story = DATA.fanStory;
    const deckOrigin = document.getElementById("fan-deck-origin");
    const deckLayer = document.getElementById("fan-deck-layer");
    const pinStage = document.getElementById("fan-pin-stage");
    const visualSlot = document.getElementById("fan-visual-slot");
    const copyPanel = document.getElementById("fan-copy-panel");
    const scrollHint = document.getElementById("fan-scroll-hint");
    const reducedStatic = document.getElementById("fan-reduced-static");
    const pills = section.querySelectorAll("[data-fan-pill]");

    // 静态模式使用同一份正文，避免两个版本的文案不一致。
    if (reducedStatic) {
      reducedStatic.innerHTML = `
        <div class="fan-static-layout">
          <div class="fan-static-copy"></div>
          <figure class="fan-static-media">
            <img src="${story.leadCard.image}" alt="${story.leadCard.title}" loading="lazy" decoding="async" />
          </figure>
        </div>
        <div class="fan-static-works">
          ${story.companionCards
            .map(
              (c) => `
            <figure class="fan-static-work">
              <img src="${c.image}" alt="" loading="lazy" decoding="async" />
              <figcaption>${c.title}</figcaption>
            </figure>
          `
            )
            .join("")}
        </div>
      `;
      reducedStatic.querySelector(".fan-static-copy").append(
        ...Array.from(copyPanel.childNodes, (child) => child.cloneNode(true))
      );
    }

    // 若开启系统「减少动态效果」或 GSAP 未就绪，直接启用静态无障碍布局
    if (reduceMotionQuery.matches || !window.gsap || !window.ScrollTrigger) {
      if (pinStage) pinStage.style.display = "none";
      if (reducedStatic) reducedStatic.style.display = "block";
      return;
    }

    // 2. 渲染舞台中央扇形牌组（4 张背后副卡 + 1 张唯一贯穿全程的主卡）
    deckOrigin.innerHTML = `
      ${story.companionCards
        .map(
          (card) => `
        <article class="fan-card fan-card--companion" data-fan-slot="${card.slot}">
          <img src="${card.image}" alt="${card.title}" decoding="async" />
        </article>
      `
        )
        .join("")}
      <article class="fan-card fan-card--lead" id="fan-lead-card">
        <img src="${story.leadCard.image}" alt="${story.leadCard.title}" decoding="async" />
      </article>
    `;

    gsap.registerPlugin(ScrollTrigger);

    const leadCard = document.getElementById("fan-lead-card");
    const leftOuter = deckOrigin.querySelector('[data-fan-slot="left-outer"]');
    const leftInner = deckOrigin.querySelector('[data-fan-slot="left-inner"]');
    const rightInner = deckOrigin.querySelector('[data-fan-slot="right-inner"]');
    const rightOuter = deckOrigin.querySelector('[data-fan-slot="right-outer"]');
    const companions = [leftOuter, leftInner, rightInner, rightOuter];

    const stageCaption = document.createElement("div");
    const stageTitle = document.createElement("strong");
    const stageDetail = document.createElement("p");
    stageCaption.className = "fan-stage-caption";
    stageCaption.setAttribute("aria-hidden", "true");
    stageCaption.append(stageTitle, stageDetail);
    pinStage.append(stageCaption);

    let displayedStep = -1;
    function setActivePill(stepIdx) {
      if (stepIdx === displayedStep) return;
      displayedStep = stepIdx;
      const chapter = story.steps[stepIdx];
      stageTitle.textContent = chapter.label;
      stageDetail.textContent = chapter.detail;
      pills.forEach((pill, i) => {
        const active = i === stepIdx;
        pill.classList.toggle("active", active);
        if (active) pill.setAttribute("aria-current", "step");
        else pill.removeAttribute("aria-current");
      });
    }
    setActivePill(0);

    // 动态测量主卡从舞台正中央平移并放大至目标插槽的精确位移与缩放比（响应任意屏幕宽度与旋转）
    function getSlotMetrics() {
      const layerRect = deckLayer.getBoundingClientRect();
      const slotRect = visualSlot.getBoundingClientRect();
      const baseW = deckOrigin.offsetWidth || 300;
      return {
        dx: slotRect.left + slotRect.width / 2 - (layerRect.left + layerRect.width / 2),
        dy: slotRect.top + slotRect.height / 2 - (layerRect.top + layerRect.height / 2),
        scale: slotRect.width / baseW
      };
    }

    const mm = gsap.matchMedia();
    const header = document.querySelector(".site-header");
    const pinStart = () => `top ${header?.offsetHeight || 0}px`;
    const desktopSpread = () => Math.min(300, pinStage.clientWidth * 0.24);
    const mobileSpread = () => Math.min(134, pinStage.clientWidth * 0.2);

    // 桌面端：完整长程叙事（斜卡入场 → 宽幅五卡扇形展开 → 停留鉴赏 → 收拢 → 右移放大 + 左侧文案与按钮浮现）
    mm.add("(min-width: 901px)", () => {
      gsap.set(deckOrigin, { y: 66, rotation: -7, scale: 0.94, autoAlpha: 1 });
      gsap.set(leadCard, { x: 0, y: 0, scale: 1, rotation: 0 });
      gsap.set(companions, { x: 0, y: 0, scale: 0.92, rotation: 0, autoAlpha: 0 });
      gsap.set(copyPanel, { autoAlpha: 0, x: -32, y: 12 });
      copyPanel.classList.remove("interactive");

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: pinStage,
          start: pinStart,
          end: "+=145%",
          pin: true,
          scrub: 0.45,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            stageCaption.classList.toggle("is-hidden", p > 0.68);
            if (p < 0.28) {
              setActivePill(0);
            } else if (p < 0.72) {
              setActivePill(1);
            } else {
              setActivePill(2);
            }
            if (scrollHint) {
              scrollHint.style.opacity = p > 0.12 ? "0" : "1";
            }
            if (p > 0.78) {
              copyPanel.classList.add("interactive");
            } else {
              copyPanel.classList.remove("interactive");
            }
          }
        }
      });

      // 阶段 1 (0 -> 0.24)：一张斜卡从下方进入舞台中央
      tl.to(deckOrigin, {
        y: 10,
        rotation: -3,
        scale: 1,
        autoAlpha: 1,
        duration: 0.24,
        ease: "power2.out"
      }, 0);

      // 副卡在主卡背后悄然显现准备扇形展开
      tl.set(companions, { autoAlpha: 1 }, 0.22);

      // 阶段 2 (0.24 -> 0.52)：主卡回正微升，4 张副卡从背后对称扇形展开（「练习 → 排练创作 → 成果展示」）
      tl.to(deckOrigin, {
        y: 0,
        rotation: 0,
        duration: 0.28,
        ease: "power2.out"
      }, 0.24)
        .to(leadCard, { scale: 1.04, y: -8, duration: 0.28, ease: "power2.out" }, 0.24)
        .to(leftOuter, { x: () => -desktopSpread(), y: 35, rotation: -15, scale: 0.88, duration: 0.28, ease: "power2.out" }, 0.24)
        .to(leftInner, { x: () => -desktopSpread() * 0.52, y: 12, rotation: -8, scale: 0.94, duration: 0.28, ease: "power2.out" }, 0.24)
        .to(rightInner, { x: () => desktopSpread() * 0.52, y: 12, rotation: 8, scale: 0.94, duration: 0.28, ease: "power2.out" }, 0.24)
        .to(rightOuter, { x: desktopSpread, y: 35, rotation: 15, scale: 0.88, duration: 0.28, ease: "power2.out" }, 0.24);

      // 短暂停留供视线扫读五张卡片 (0.52 -> 0.62)

      // 阶段 3 (0.62 -> 0.78)：副卡向主卡背后平滑收拢并隐藏
      tl.to(companions, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 0.9,
        duration: 0.16,
        ease: "power2.inOut"
      }, 0.62)
        .set(companions, { autoAlpha: 0 }, 0.78);

      // 阶段 4 (0.76 -> 1.00)：同一张领头主卡平滑移至右侧锚点并放大，左侧出现标题、三部曲与「预约体验课」按钮
      tl.to(leadCard, {
        x: () => getSlotMetrics().dx,
        y: () => getSlotMetrics().dy,
        scale: () => getSlotMetrics().scale,
        rotation: 0,
        duration: 0.24,
        ease: "power3.inOut"
      }, 0.76)
        .to(copyPanel, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          duration: 0.2,
          ease: "power2.out"
        }, 0.82);

      // 尾段稳态停驻 (1.00 -> 1.12) 便于用户从容阅读与点击按钮
      tl.to({}, { duration: 0.12 });
    });

    // 手机与小屏端：缩短滚动距离、收窄扇形角度严防左右裁切，最终平滑落成「上图下文」
    mm.add("(max-width: 900px)", () => {
      gsap.set(deckOrigin, { y: 44, rotation: -7, scale: 0.93, autoAlpha: 1 });
      gsap.set(leadCard, { x: 0, y: 0, scale: 1, rotation: 0 });
      gsap.set(companions, { x: 0, y: 0, scale: 0.9, rotation: 0, autoAlpha: 0 });
      gsap.set(copyPanel, { autoAlpha: 0, y: 20, x: 0 });
      copyPanel.classList.remove("interactive");

      const tlMobile = gsap.timeline({
        scrollTrigger: {
          trigger: pinStage,
          start: pinStart,
          end: "+=85%",
          pin: true,
          scrub: 0.35,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            stageCaption.classList.toggle("is-hidden", p > 0.66);
            setActivePill(p < 0.28 ? 0 : p < 0.7 ? 1 : 2);
            if (scrollHint) scrollHint.style.opacity = p > 0.12 ? "0" : "1";
            if (p > 0.74) {
              copyPanel.classList.add("interactive");
            } else {
              copyPanel.classList.remove("interactive");
            }
          }
        }
      });

      tlMobile
        .to(deckOrigin, { y: -16, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.24, ease: "power2.out" }, 0)
        .set(companions, { autoAlpha: 1 }, 0.22)
        .to(leftOuter, { x: () => -mobileSpread(), y: 18, rotation: -13, scale: 0.86, duration: 0.26, ease: "power2.out" }, 0.24)
        .to(leftInner, { x: () => -mobileSpread() * 0.52, y: 7, rotation: -6.5, scale: 0.93, duration: 0.26, ease: "power2.out" }, 0.24)
        .to(rightInner, { x: () => mobileSpread() * 0.52, y: 7, rotation: 6.5, scale: 0.93, duration: 0.26, ease: "power2.out" }, 0.24)
        .to(rightOuter, { x: mobileSpread, y: 18, rotation: 13, scale: 0.86, duration: 0.26, ease: "power2.out" }, 0.24)
        // 收拢
        .to(companions, { x: 0, y: 0, rotation: 0, scale: 0.9, duration: 0.16, ease: "power2.inOut" }, 0.58)
        .set(companions, { autoAlpha: 0 }, 0.74)
        // 落成「上图下文」：主卡上移至上方锚点放大，下方浮现标题与「预约体验课」按钮
        .to(deckOrigin, { y: 0, duration: 0.22, ease: "power2.inOut" }, 0.72)
        .to(leadCard, {
          x: () => getSlotMetrics().dx,
          y: () => getSlotMetrics().dy,
          scale: () => getSlotMetrics().scale,
          rotation: 0,
          duration: 0.24,
          ease: "power2.inOut"
        }, 0.72)
        .to(copyPanel, { autoAlpha: 1, y: 0, duration: 0.2, ease: "power2.out" }, 0.78)
        .to({}, { duration: 0.1 });
    });
  }

  /* ========================================================================
     动效二：学员风采页「3D 环形画廊」 (Melius 风格内凹透视旋转图片环)
     ======================================================================== */
  function initRingGallery3D() {
    const section = document.getElementById("ring-gallery-section");
    const viewport = document.getElementById("ring-viewport");
    const scene = document.getElementById("ring-scene");
    const reducedStrip = document.getElementById("ring-reduced-strip");
    if (!section || !viewport || !scene || !Array.isArray(DATA.showcaseItems)) return;

    const items = DATA.showcaseItems.slice(0, 12);
    const count = items.length;
    if (!count) return;
    const stepDeg = 360 / count;

    // 1. 渲染减少动态效果模式的静态平铺作品卡（可直接点击打开高清灯箱）
    if (reducedStrip) {
      reducedStrip.innerHTML = `
        <div class="ring-reduced-grid">
          ${items
            .map(
              (item) => `
            <article class="showcase-item" data-reduced-id="${item.id}" tabindex="0" role="button" aria-label="查看作品：${item.title}">
              <div class="showcase-thumb"><img src="${item.image}" alt="" loading="lazy" decoding="async" /></div>
              <div class="showcase-caption">
                <span class="showcase-cat">${item.categoryLabel}</span>
                <h3 class="showcase-title">${item.title}</h3>
                <p class="showcase-author">${item.author}</p>
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      `;
      reducedStrip.querySelectorAll("[data-reduced-id]").forEach((el) => {
        const triggerOpen = () => {
          const target = items.find((x) => x.id === el.getAttribute("data-reduced-id"));
          if (target && window.openShowcaseLightbox) window.openShowcaseLightbox(target);
        };
        el.addEventListener("click", triggerOpen);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerOpen();
          }
        });
      });
    }

    if (reduceMotionQuery.matches) {
      return;
    }

    // 2. 构建 3D 环形轨道上的 12 张舞美混排卡片
    scene.innerHTML = items
      .map(
        (item, idx) => `
      <article
        class="ring-card"
        data-ring-index="${idx}"
        data-ring-id="${item.id}"
        tabindex="-1"
        role="button"
        aria-label="${item.title} — ${item.author}，点击查看作品故事"
      >
        <img src="${item.image}" alt="" loading="lazy" decoding="async" draggable="false" />
      </article>
    `
      )
      .join("");

    const cardEls = Array.from(scene.querySelectorAll(".ring-card"));
    const activeCatEl = document.getElementById("ring-active-cat");
    const activeTitleEl = document.getElementById("ring-active-title");
    const activeAuthorEl = document.getElementById("ring-active-author");
    const toggleBtn = document.getElementById("ring-toggle-btn");
    const prevBtn = document.getElementById("ring-prev-btn");
    const nextBtn = document.getElementById("ring-next-btn");
    const replayBtn = document.getElementById("ring-replay-btn");
    const openBtn = document.getElementById("ring-open-btn");

    // 响应式环形半径与摄像机深度参数：保证两侧近景具有强烈掠过冲击力，同时中央作品清晰可辨
    let ringParams;
    function updateGeometryParams() {
      const w = viewport.clientWidth;
      if (w <= 900) {
        ringParams = { radius: 395, zCenter: 100, maxVisibleAngle: 92 };
      } else if (w < 1100) {
        ringParams = { radius: 610, zCenter: 165, maxVisibleAngle: 94 };
      } else {
        ringParams = { radius: 720, zCenter: 170, maxVisibleAngle: 96 };
      }
    }
    updateGeometryParams();
    window.addEventListener("resize", updateGeometryParams);

    // 运动状态变量
    let ringAngle = 0;            // 当前环旋转角度 (deg)
    let velocityDeg = 0;          // 拖拽惯性角速度
    let stepOffsetTarget = 0;     // 点击上一幅/下一幅的平滑步进余量
    let isDragging = false;
    let isHoverPaused = false;
    let isUserPaused = false;
    let speedBlend = 1;           // 自动巡航速度平滑插值因子 (0..1)
    let currentCenterIdx = -1;

    // 开场「从中央散开」动画计时
    let scatterStart = 0;
    const scatterDuration = 1450; // ms

    function normalizeAngle(deg) {
      let a = ((deg + 180) % 360 + 360) % 360 - 180;
      return a;
    }

    function updateHud(centerIdx) {
      if (centerIdx === currentCenterIdx) return;
      currentCenterIdx = centerIdx;
      const item = items[centerIdx];
      if (!item) return;
      if (activeCatEl) activeCatEl.textContent = item.categoryLabel;
      if (activeTitleEl) activeTitleEl.textContent = item.title;
      if (activeAuthorEl) activeAuthorEl.textContent = item.author;
      cardEls.forEach((el, idx) => {
        const selected = idx === centerIdx;
        el.classList.toggle("is-center", selected);
        el.tabIndex = selected ? 0 : -1;
      });
    }

    // 指针拖拽与手机触控横滑（区分轻点查看详情 vs 滑动转环）
    let lastPointerX = 0;
    let totalDragDist = 0;
    let activePointerId = null;

    viewport.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      isDragging = true;
      activePointerId = e.pointerId;
      lastPointerX = e.clientX;
      totalDragDist = 0;
      velocityDeg = 0;
      stepOffsetTarget = 0;
      viewport.classList.add("dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      totalDragDist += Math.abs(dx);
      const sensitivity = window.innerWidth < 768 ? 0.26 : 0.16;
      // 向右拖动时，环顺应手势向右流转（凹面内环下对应角度减小）
      const deltaDeg = -dx * sensitivity;
      ringAngle += deltaDeg;
      velocityDeg = deltaDeg * 0.85;
    });

    function endDrag(e) {
      if (!isDragging) return;
      if (e && activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      viewport.classList.remove("dragging");
    }

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    // 桌面悬停平滑暂停，移出恢复
    viewport.addEventListener("mouseenter", () => {
      isHoverPaused = true;
    });
    viewport.addEventListener("mouseleave", () => {
      isHoverPaused = false;
    });

    // 点击卡片打开作品高清灯箱（滑动距离 < 7px 视为有效点击）
    cardEls.forEach((cardEl, idx) => {
      cardEl.addEventListener("click", (e) => {
        if (totalDragDist > 7) {
          e.preventDefault();
          return;
        }
        const item = items[idx];
        if (item && window.openShowcaseLightbox) {
          window.openShowcaseLightbox(item);
        }
      });

      cardEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const item = items[idx];
          if (item && window.openShowcaseLightbox) window.openShowcaseLightbox(item);
        }
      });
    });

    // 控制栏交互：暂停/继续、上一幅、下一幅、重播散开、打开当前详情
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        isUserPaused = !isUserPaused;
        toggleBtn.textContent = isUserPaused ? "继续旋转" : "暂停旋转";
        toggleBtn.setAttribute("aria-pressed", String(isUserPaused));
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        stepOffsetTarget -= stepDeg;
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        stepOffsetTarget += stepDeg;
      });
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        scatterStart = performance.now();
      });
    }

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        const item = items[currentCenterIdx];
        if (item && window.openShowcaseLightbox) window.openShowcaseLightbox(item);
      });
    }

    // 主渲染循环
    let lastTime = 0;
    let frame = 0;
    function tick(now) {
      const dt = Math.min((now - lastTime) / 16.667, 3); // 归一化至 60fps 步长
      lastTime = now;

      // 计算开场从中央散开缓动进度 (0 -> 1, easeOutCubic)
      const elapsed = now - scatterStart;
      const rawScatter = Math.min(Math.max(elapsed / scatterDuration, 0), 1);
      const scatterEase = 1 - Math.pow(1 - rawScatter, 3);

      // 自动旋转速度平滑过渡（开场散开过半后开始轻柔巡航）
      const shouldPause = isDragging || isHoverPaused || isUserPaused || viewport.matches(":focus-within") || rawScatter < 0.45;
      const targetBlend = shouldPause ? 0 : 1;
      speedBlend += (targetBlend - speedBlend) * 0.08 * dt;

      const baseCruiseSpeed = 0.14; // 每帧基础巡航角速度 (约 8.4°/秒，优雅从容不眩晕)
      if (!isDragging) {
        ringAngle += baseCruiseSpeed * speedBlend * dt;

        // 惯性滑行衰减
        if (Math.abs(velocityDeg) > 0.002) {
          ringAngle += velocityDeg * dt;
          velocityDeg *= Math.pow(0.93, dt);
        } else {
          velocityDeg = 0;
        }

        // 按钮步进平滑过渡
        if (Math.abs(stepOffsetTarget) > 0.05) {
          const stepChunk = stepOffsetTarget * 0.12 * dt;
          ringAngle += stepChunk;
          stepOffsetTarget -= stepChunk;
        }
      }

      const { radius, zCenter, maxVisibleAngle } = ringParams;
      let closestIdx = 0;
      let minAbsTheta = 999;

      for (let i = 0; i < count; i++) {
        const card = cardEls[i];
        const baseSlotAngle = i * stepDeg;
        const orbitalTheta = normalizeAngle(baseSlotAngle - ringAngle);

        // 散开阶段：所有卡片从正中央 (theta = 0) 沿环形轨道向两侧展开到位
        const theta = orbitalTheta * scatterEase;
        const absTheta = Math.abs(theta);

        if (absTheta < minAbsTheta) {
          minAbsTheta = absTheta;
          closestIdx = i;
        }

        if (absTheta > maxVisibleAngle) {
          card.style.opacity = "0";
          card.style.visibility = "hidden";
          card.style.pointerEvents = "none";
          continue;
        }

        // 近端边缘平滑渐隐，避免跨越摄像机近裁剪面
        const fadeZone = 18;
        let alpha = 1;
        if (absTheta > maxVisibleAngle - fadeZone) {
          alpha = (maxVisibleAngle - absTheta) / fadeZone;
        }
        // 开场散开初段透明度渐显
        alpha *= 0.25 + 0.75 * scatterEase;

        // 开场散开时的微妙纵向交错归零
        const scatterLiftY = (1 - scatterEase) * ((i % 2 === 0 ? 1 : -1) * 16);

        // 核心凹面内环 3D 变换：
        // x = +radius * sin(theta), z = zCenter - radius * cos(theta)
        // theta = 0 (中央) 位于最深远景 (z = zCenter - radius)，两侧大角度位于近景掠过并自然朝内面向观众
        card.style.visibility = "visible";
        card.style.pointerEvents = alpha > 0.35 ? "auto" : "none";
        card.style.opacity = alpha.toFixed(3);
        card.style.zIndex = String(Math.round(100 + absTheta));
        card.style.transform = `translate3d(0px, ${scatterLiftY.toFixed(1)}px, ${zCenter}px) rotateY(${(-theta).toFixed(2)}deg) translateZ(${-radius}px)`;
      }

      updateHud(closestIdx);
      frame = requestAnimationFrame(tick);
    }

    function startRendering() {
      if (frame) return;
      lastTime = performance.now();
      if (!scatterStart) scatterStart = lastTime;
      frame = requestAnimationFrame(tick);
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          startRendering();
        } else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      });
      observer.observe(section);
    } else {
      startRendering();
    }
  }

  if (reduceMotionQuery.addEventListener) {
    reduceMotionQuery.addEventListener("change", () => window.location.reload());
  }

  document.addEventListener("DOMContentLoaded", () => {
    initFanStorySection();
    initRingGallery3D();
  });
})();
