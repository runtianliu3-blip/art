/**
 * 南京艺术培训机构官网 — 前沿交互体验引擎 (vibe-interactions.js)
 * --------------------------------------------------------------------------
 * 融合拆解自《Vibe Coding自制设计师个人网站》的 5 大核心交互：
 * 1. 首屏舞台鼠标追光 & 3D 雕塑微视差（滚动自动释放，带状态遥测与暂停开关）
 * 2. 触感拟物「课程档案夹」（悬停轻探，点击虚化聚焦展开，支持 ESC / 空白处收起）
 * 3. SELECTED WORKS. 3D 景深横幅画廊（带数量统计筛选、拖拽/点击切换、巨幅计数与进度轨）
 * 4. 首页底部极简章节时间轴导览条
 * 5. 全站优雅滚动显现 (Scroll Reveal)
 */

(function () {
  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ========================================================================
     1. 首屏剧场：鼠标追光 + 3D 雕塑微视差（滚动后自动停止控制，丝滑回中）
     ======================================================================== */
  function initHeroSpotlight() {
    const hero = document.getElementById("hero-stage");
    const bgWrap = hero?.querySelector(".hero-bg-wrap");
    const stateLabel = document.getElementById("hero-telemetry-state");
    const toggleBtn = document.getElementById("hero-motion-toggle");
    if (!hero || !bgWrap) return;

    if (reduceMotionQuery.matches) {
      if (stateLabel) stateLabel.textContent = "静谧浏览模式";
      if (toggleBtn) toggleBtn.style.display = "none";
      return;
    }

    let isPaused = false;
    let isScrolledPast = false;
    let targetX = 0.66; // 0..1 归一化坐标（默认聚焦右侧青铜舞者雕塑）
    let targetY = 0.44;
    let curX = targetX;
    let curY = targetY;

    function getDirectionText(nx, ny) {
      if (isPaused) return "互动已暂停";
      if (isScrolledPast) return "已随滚动释放";
      const h = nx < 0.38 ? "左" : nx > 0.62 ? "右" : "中";
      const v = ny < 0.36 ? "上" : ny > 0.64 ? "下" : "";
      if (h === "中" && !v) return "追光居中 · 舞台焦点";
      return `追光${h}${v} · 实时跟随`;
    }

    hero.addEventListener("pointermove", (e) => {
      if (isPaused || isScrolledPast || e.pointerType === "touch") return;
      const rect = hero.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0.05), 0.95);
      targetY = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0.08), 0.92);
      if (stateLabel) stateLabel.textContent = getDirectionText(targetX, targetY);
    });

    hero.addEventListener("pointerleave", () => {
      targetX = 0.66;
      targetY = 0.44;
      if (stateLabel && !isPaused && !isScrolledPast) {
        stateLabel.textContent = "舞台待机 · 移动鼠标追光";
      }
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        toggleBtn.setAttribute("aria-pressed", String(isPaused));
        toggleBtn.textContent = isPaused ? "恢复互动" : "暂停互动";
        if (isPaused) {
          targetX = 0.66;
          targetY = 0.44;
        }
        if (stateLabel) stateLabel.textContent = getDirectionText(targetX, targetY);
      });
    }

    // 滚动离开首屏即平滑停止鼠标控制，防止误触并让页面过渡自然
    window.addEventListener(
      "scroll",
      () => {
        const passed = window.scrollY > Math.min(180, hero.offsetHeight * 0.35);
        if (passed !== isScrolledPast) {
          isScrolledPast = passed;
          if (passed) {
            targetX = 0.66;
            targetY = 0.44;
          }
          if (stateLabel) stateLabel.textContent = getDirectionText(targetX, targetY);
        }
      },
      { passive: true }
    );

    function renderLoop() {
      curX += (targetX - curX) * 0.075;
      curY += (targetY - curY) * 0.075;

      hero.style.setProperty("--spot-x", `${(curX * 100).toFixed(2)}%`);
      hero.style.setProperty("--spot-y", `${(curY * 100).toFixed(2)}%`);

      // 克制的 3D 视差偏移（±12px 水平，±7px 垂直），保证画面边缘永不露白
      const shiftX = (0.5 - curX) * 20;
      const shiftY = (0.5 - curY) * 12;
      bgWrap.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) scale(1.045)`;

      requestAnimationFrame(renderLoop);
    }

    requestAnimationFrame(renderLoop);
  }

  /* ========================================================================
     2. 触感拟物「课程档案夹」 (点击虚化聚焦展开 · 支持空白与 ESC 收起)
     ======================================================================== */
  function initCourseFolders() {
    const triggers = document.querySelectorAll("[data-open-folder]");
    const backdrop = document.getElementById("folder-drawer-backdrop");
    const panel = document.getElementById("folder-drawer-panel");
    const closeBtn = document.getElementById("folder-drawer-close");
    const kickerEl = document.getElementById("folder-drawer-kicker");
    const titleEl = document.getElementById("folder-drawer-title");
    const cardsEl = document.getElementById("folder-drawer-cards");
    const allLinkEl = document.getElementById("folder-drawer-all-link");

    if (!triggers.length || !backdrop || !cardsEl) return;

    let lastTrigger = null;

    function openFolder(type, triggerEl) {
      const isDance = type === "dance";
      const courses = isDance ? DATA.danceCourses : DATA.artCourses;
      lastTrigger = triggerEl;

      if (kickerEl) {
        kickerEl.textContent = isDance
          ? "01 / DANCE CONSERVATORY ARCHIVE"
          : "02 / FINE ARTS ATELIER ARCHIVE";
      }
      if (titleEl) {
        titleEl.textContent = isDance ? "舞蹈学院 · 完整课程档案" : "美术画室 · 完整课程档案";
      }
      if (allLinkEl) {
        allLinkEl.href = isDance ? "./dance.html" : "./art.html";
        allLinkEl.textContent = isDance ? "前往舞蹈课程专页 →" : "前往美术课程专页 →";
      }

      cardsEl.innerHTML = courses
        .map((c, idx) => {
          const bookHref = `./booking.html?type=${encodeURIComponent(type)}&course=${encodeURIComponent(c.title)}`;
          return `
          <article class="folder-item-card">
            <img src="${c.image}" alt="${c.title}" loading="lazy" />
            <div class="folder-item-body">
              <span class="folder-item-tag">0${idx + 1} · ${c.badge || c.audienceTag}</span>
              <h4 class="folder-item-title">${c.title}</h4>
              <p class="folder-item-desc">${c.summary}</p>
              <div class="folder-item-foot">
                <span>${c.ageRange}</span>
                <a class="folder-item-link" href="${bookHref}">预约试听 →</a>
              </div>
            </div>
          </article>
        `;
        })
        .join("");

      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeBtn?.focus();
    }

    function closeFolder() {
      if (!backdrop.classList.contains("open")) return;
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      lastTrigger?.focus();
      lastTrigger = null;
    }

    triggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        openFolder(btn.getAttribute("data-open-folder"), btn);
      });
    });

    closeBtn?.addEventListener("click", closeFolder);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeFolder();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("open")) {
        closeFolder();
      }
    });
  }

  /* ========================================================================
     3. SELECTED WORKS. — 3D 景深横幅作品画廊 (支持分类计数、拖拽与灯箱联动)
     ======================================================================== */
  function initSelectedWorksCarousel() {
    const stage = document.getElementById("selected-works-stage");
    const pillsWrap = document.getElementById("sw-filter-pills");
    const titleEl = document.getElementById("sw-active-title");
    const storyEl = document.getElementById("sw-active-story");
    const counterEl = document.getElementById("sw-big-counter");
    const progressEl = document.getElementById("sw-progress-fill");
    const prevBtn = document.getElementById("sw-prev-btn");
    const nextBtn = document.getElementById("sw-next-btn");
    const pauseBtn = document.getElementById("sw-pause-btn");
    const viewBtn = document.getElementById("sw-view-btn");

    if (!stage || !Array.isArray(DATA.showcaseItems)) return;

    const allItems = DATA.showcaseItems;
    const categories = [
      { key: "all", num: "01", label: "全部精选" },
      { key: "dance", num: "02", label: "舞蹈舞台" },
      { key: "art", num: "03", label: "架上绘画" },
      { key: "exhibition", num: "04", label: "年度联展" }
    ];

    let activeCategory = "all";
    let filteredItems = allItems.slice();
    let activeIdx = 0;
    let isPaused = reduceMotionQuery.matches;
    let isHovered = false;
    let autoTimer = null;
    let cardEls = [];

    function pad2(n) {
      return String(n).padStart(2, "0");
    }

    // 渲染带实时作品计数的顶部筛选胶囊
    if (pillsWrap) {
      pillsWrap.innerHTML = categories
        .map((cat) => {
          const count =
            cat.key === "all"
              ? allItems.length
              : allItems.filter((item) => item.category === cat.key).length;
          return `
          <button type="button" class="sw-pill ${cat.key === "all" ? "active" : ""}" data-sw-cat="${cat.key}" aria-pressed="${cat.key === "all"}">
            <span class="sw-pill-num">${cat.num}</span>
            <span>${cat.label}</span>
            <span class="sw-pill-count">${pad2(count)}</span>
          </button>
        `;
        })
        .join("");

      pillsWrap.querySelectorAll("[data-sw-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextCat = btn.getAttribute("data-sw-cat");
          if (nextCat === activeCategory) return;
          activeCategory = nextCat;
          pillsWrap.querySelectorAll("[data-sw-cat]").forEach((b) => {
            const on = b === btn;
            b.classList.toggle("active", on);
            b.setAttribute("aria-pressed", String(on));
          });
          filteredItems =
            activeCategory === "all"
              ? allItems.slice()
              : allItems.filter((item) => item.category === activeCategory);
          activeIdx = 0;
          rebuildStageCards();
        });
      });
    }

    function openActiveDetail() {
      const current = filteredItems[activeIdx];
      if (current && window.openShowcaseLightbox) {
        window.openShowcaseLightbox(current, filteredItems);
      }
    }

    function rebuildStageCards() {
      stage.innerHTML = filteredItems
        .map(
          (item, i) => `
        <article class="sw-card" data-sw-idx="${i}" tabindex="0" role="button" aria-label="浏览作品：${item.title}">
          <img src="${item.image}" alt="${item.title}" loading="lazy" draggable="false" />
          <div class="sw-card-badge-bar">
            <div>
              <span style="display:block;font-size:0.68rem;letter-spacing:0.2em;color:var(--accent-bronze);margin-bottom:4px;">${item.categoryLabel}</span>
              <strong style="font-family:var(--font-serif);font-size:1.1rem;font-weight:500;color:#FAF6F0;letter-spacing:0.05em;">${item.title}</strong>
            </div>
            <span class="sw-card-view-btn">VIEW / 查看 ↗</span>
          </div>
        </article>
      `
        )
        .join("");

      cardEls = Array.from(stage.querySelectorAll(".sw-card"));
      cardEls.forEach((el, idx) => {
        el.addEventListener("click", () => {
          if (dragMoved) return;
          if (idx === activeIdx) {
            openActiveDetail();
          } else {
            activeIdx = idx;
            layoutCards();
          }
        });
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (idx === activeIdx) openActiveDetail();
            else {
              activeIdx = idx;
              layoutCards();
            }
          }
        });
      });

      layoutCards();
    }

    function layoutCards() {
      const total = filteredItems.length;
      if (!total) return;

      cardEls.forEach((el, i) => {
        let diff = i - activeIdx;
        if (total > 2) {
          if (diff > total / 2) diff -= total;
          if (diff < -total / 2) diff += total;
        }

        el.classList.toggle("sw-card--active", diff === 0);
        el.tabIndex = diff === 0 ? 0 : -1;

        if (diff === 0) {
          el.style.transform = "translate(-50%, -50%) translate3d(0px, 0px, 0px) rotateY(0deg) scale(1)";
          el.style.opacity = "1";
          el.style.zIndex = "30";
          el.style.filter = "brightness(1)";
          el.style.pointerEvents = "auto";
        } else if (diff === -1) {
          el.style.transform = "translate(-50%, -50%) translate3d(-56%, 0px, -210px) rotateY(17deg) scale(0.81)";
          el.style.opacity = "0.56";
          el.style.zIndex = "20";
          el.style.filter = "brightness(0.62)";
          el.style.pointerEvents = "auto";
        } else if (diff === 1) {
          el.style.transform = "translate(-50%, -50%) translate3d(56%, 0px, -210px) rotateY(-17deg) scale(0.81)";
          el.style.opacity = "0.56";
          el.style.zIndex = "20";
          el.style.filter = "brightness(0.62)";
          el.style.pointerEvents = "auto";
        } else if (diff === -2 || diff === 2) {
          const sign = diff > 0 ? 1 : -1;
          el.style.transform = `translate(-50%, -50%) translate3d(${sign * 94}%, 0px, -390px) rotateY(${-sign * 24}deg) scale(0.66)`;
          el.style.opacity = "0.14";
          el.style.zIndex = "10";
          el.style.filter = "brightness(0.45)";
          el.style.pointerEvents = "none";
        } else {
          el.style.transform = "translate(-50%, -50%) translate3d(0px, 0px, -500px) scale(0.55)";
          el.style.opacity = "0";
          el.style.zIndex = "1";
          el.style.pointerEvents = "none";
        }
      });

      const current = filteredItems[activeIdx];
      if (titleEl) titleEl.textContent = current.title;
      if (storyEl) storyEl.textContent = `${current.author} — ${current.story}`;
      if (counterEl) {
        counterEl.innerHTML = `${pad2(activeIdx + 1)}<span>/ ${pad2(total)}</span>`;
      }
      if (progressEl) {
        progressEl.style.width = `${((activeIdx + 1) / total) * 100}%`;
      }
    }

    function step(delta) {
      const total = filteredItems.length;
      if (total <= 1) return;
      activeIdx = (activeIdx + delta + total) % total;
      layoutCards();
    }

    prevBtn?.addEventListener("click", () => step(-1));
    nextBtn?.addEventListener("click", () => step(1));
    viewBtn?.addEventListener("click", openActiveDetail);

    if (pauseBtn) {
      if (isPaused) {
        pauseBtn.textContent = "继续轮播";
        pauseBtn.setAttribute("aria-pressed", "true");
      }
      pauseBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? "继续轮播" : "暂停互动";
        pauseBtn.setAttribute("aria-pressed", String(isPaused));
      });
    }

    // 水平拖拽/滑屏切卡
    let startX = 0;
    let dragging = false;
    let dragMoved = false;

    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      dragMoved = false;
      startX = e.clientX;
      stage.classList.add("dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (Math.abs(e.clientX - startX) > 10) dragMoved = true;
    });

    window.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("dragging");
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 45) {
        step(dx < 0 ? 1 : -1);
      }
      setTimeout(() => {
        dragMoved = false;
      }, 40);
    });

    stage.addEventListener("mouseenter", () => {
      isHovered = true;
    });
    stage.addEventListener("mouseleave", () => {
      isHovered = false;
    });

    rebuildStageCards();

    // 轻柔自动巡航轮播（悬停或暂停时静默停驻）
    autoTimer = setInterval(() => {
      if (!isPaused && !isHovered && filteredItems.length > 1 && !document.hidden) {
        step(1);
      }
    }, 5200);
  }

  /* ========================================================================
     4. 首页底部极简章节时间轴导览条 (实时章节高亮 + 细线滚动进度)
     ======================================================================== */
  function initChapterDock() {
    const dock = document.getElementById("chapter-dock");
    const progressEl = document.getElementById("chapter-dock-progress");
    const currentLabel = document.getElementById("chapter-dock-current");
    const links = Array.from(document.querySelectorAll("[data-chapter-target]"));
    if (!dock || !links.length) return;

    const sections = links
      .map((link) => {
        const id = link.getAttribute("data-chapter-target");
        const el = document.getElementById(id);
        return el ? { id, el, link, label: link.getAttribute("data-chapter-label") || link.textContent } : null;
      })
      .filter(Boolean);

    function updateDock() {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const pct = Math.min(Math.max((scrollY / maxScroll) * 100, 0), 100);

      // 滚过首屏一小段后优雅浮出底部极简进度条
      dock.classList.toggle("visible", scrollY > 320);
      if (progressEl) progressEl.style.width = `${pct.toFixed(2)}%`;

      let active = sections[0];
      const probeY = scrollY + window.innerHeight * 0.38;
      for (const sec of sections) {
        const top = sec.el.getBoundingClientRect().top + window.scrollY;
        if (top <= probeY) active = sec;
      }

      if (active) {
        if (currentLabel) currentLabel.textContent = active.label;
        sections.forEach((s) => s.link.classList.toggle("active", s.id === active.id));
      }
    }

    window.addEventListener("scroll", updateDock, { passive: true });
    window.addEventListener("resize", updateDock);
    updateDock();
  }

  /* ========================================================================
     5. 全站优雅滚动显现 (Scroll Reveal)
     ======================================================================== */
  function initScrollReveal() {
    if (reduceMotionQuery.matches || !("IntersectionObserver" in window)) return;

    const targets = document.querySelectorAll(
      ".section-header, .folder-shelf-wrap, .philosophy-grid, .mentor-card, .quote-card, .showcase-story, .step-card"
    );
    if (!targets.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    targets.forEach((el) => {
      el.classList.add("reveal-ready");
      io.observe(el);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeroSpotlight();
    initCourseFolders();
    initSelectedWorksCarousel();
    initChapterDock();
    initScrollReveal();
  });
})();
