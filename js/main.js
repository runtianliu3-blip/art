/**
 * 南京艺术培训机构官网 — 公共组件渲染与页面交互逻辑
 */

(function () {
  const DATA = window.SITE_DATA;
  if (!DATA) return;

  let lightboxTrigger = null;

  /**
   * 1. 移动端菜单切换与导航高亮
   */
  function initNavigation() {
    const toggleBtn = document.querySelector("[data-mobile-toggle]");
    const navWrap = document.querySelector("[data-nav-wrap]");
    if (toggleBtn && navWrap) {
      const setMenuOpen = (isOpen) => {
        navWrap.classList.toggle("open", isOpen);
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
        toggleBtn.setAttribute("aria-label", isOpen ? "关闭导航菜单" : "展开导航菜单");
      };
      toggleBtn.addEventListener("click", () => setMenuOpen(!navWrap.classList.contains("open")));
      navWrap.addEventListener("click", (event) => {
        if (event.target.closest("a")) setMenuOpen(false);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navWrap.classList.contains("open")) {
          setMenuOpen(false);
          toggleBtn.focus();
        }
      });
    }
  }

  /**
   * 2. 生成课程卡片 HTML
   */
  function createCourseCardHTML(course, courseType, detailed = true) {
    const highlightsHTML = (course.highlights || [])
      .map((item) => `<span class="course-highlight-chip">${item}</span>`)
      .join("");

    const bookingUrl = `./booking.html?type=${encodeURIComponent(courseType)}&course=${encodeURIComponent(course.title)}`;

    return `
      <article class="course-card" data-category="${course.category}">
        <div class="course-card-thumb">
          <img src="${course.image}" alt="${course.title}" loading="lazy" />
          ${detailed ? `<div class="course-tag-group">
            ${course.badge ? `<span class="course-badge course-badge--accent">${course.badge}</span>` : ""}
            <span class="course-badge">${course.audienceTag}</span>
          </div>` : ""}
        </div>
        <div class="course-card-body">
          <div class="course-meta">
            <span>适用：${course.ageRange}</span>
          </div>
          <h3 class="course-card-title">${course.title}</h3>
          <p class="course-card-desc">${course.summary}</p>
          ${detailed ? `<div class="course-highlights">${highlightsHTML}</div>` : ""}
          <div class="course-card-footer">
            <span class="course-schedule-info">${course.duration}</span>
            <a class="course-link-btn" href="${bookingUrl}">
              预约试听 <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * 3. 渲染首页精选课程切换
   */
  function initHomeFeatured() {
    const container = document.getElementById("home-featured-grid");
    if (!container) return;

    function renderTab(tabKey) {
      let items = [];
      if (tabKey === "dance") {
        items = DATA.danceCourses.slice(0, 3).map((c) => ({ ...c, _type: "dance" }));
      } else if (tabKey === "art") {
        items = DATA.artCourses.slice(0, 3).map((c) => ({ ...c, _type: "art" }));
      } else {
        items = [
          { ...DATA.danceCourses[0], _type: "dance" },
          { ...DATA.artCourses[1], _type: "art" },
          { ...DATA.danceCourses[1], _type: "dance" },
          { ...DATA.artCourses[0], _type: "art" },
          { ...DATA.danceCourses[2], _type: "dance" },
          { ...DATA.artCourses[2], _type: "art" }
        ];
      }
      container.innerHTML = items.map((item) => createCourseCardHTML(item, item._type, false)).join("");
    }

    bindFilterPills("data-home-tab", renderTab);
    renderTab("all");
  }

  /**
   * 4. 渲染舞蹈课程页 / 美术课程页列表与分类筛选
   */
  function initCourseCatalogPage() {
    const danceGrid = document.getElementById("dance-course-grid");
    const artGrid = document.getElementById("art-course-grid");

    if (danceGrid) {
      const renderDance = (filter) => {
        const list =
          filter === "all"
            ? DATA.danceCourses
            : DATA.danceCourses.filter((c) => c.category === filter);
        danceGrid.innerHTML = list.map((c) => createCourseCardHTML(c, "dance")).join("");
      };
      bindFilterPills("data-dance-filter", renderDance);
      renderDance("all");
    }

    if (artGrid) {
      const renderArt = (filter) => {
        const list =
          filter === "all"
            ? DATA.artCourses
            : DATA.artCourses.filter((c) => c.category === filter);
        artGrid.innerHTML = list.map((c) => createCourseCardHTML(c, "art")).join("");
      };
      bindFilterPills("data-art-filter", renderArt);
      renderArt("all");
    }
  }

  function bindFilterPills(attribute, callback) {
    const pills = document.querySelectorAll(`[${attribute}]`);
    pills.forEach((pill) => {
      pill.setAttribute("aria-pressed", String(pill.classList.contains("active")));
      pill.addEventListener("click", () => {
        pills.forEach((button) => {
          const isActive = button === pill;
          button.classList.toggle("active", isActive);
          button.setAttribute("aria-pressed", String(isActive));
        });
        callback(pill.getAttribute(attribute) || "all");
      });
    });
  }

  /**
   * 5. 渲染导师列表
   */
  function initMentors() {
    const mentorContainer = document.querySelector("[data-mentor-list]");
    if (!mentorContainer) return;
    const filterAttr = mentorContainer.getAttribute("data-mentor-list"); // all | dance | art

    let list = DATA.mentors;
    if (filterAttr === "dance") {
      list = [DATA.mentors[0], DATA.mentors[2]];
    } else if (filterAttr === "art") {
      list = [DATA.mentors[1], DATA.mentors[3]];
    }

    mentorContainer.innerHTML = list
      .map(
        (m) => `
      <article class="mentor-card">
        <div class="mentor-photo">
          <img src="${m.image}" alt="" loading="lazy" />
        </div>
        <div class="mentor-info">
          <span class="mentor-role">${m.role}</span>
          <h3 class="mentor-name">${m.name}</h3>
          <p class="mentor-Alma">${m.alma}</p>
          <p class="mentor-bio">${m.bio}</p>
        </div>
      </article>
    `
      )
      .join("");
  }

  /**
   * 6. 学员风采画廊与灯箱预览 (首页精选与 showcase.html 共用)
   */
  function initShowcaseGallery() {
    const previewContainer = document.getElementById("home-showcase-grid");
    const fullContainer = document.getElementById("full-showcase-grid");

    if (previewContainer) {
      const featured = DATA.showcaseItems.slice(0, 4);
      previewContainer.innerHTML = featured.map((item) => createShowcaseCardHTML(item)).join("");
      bindLightboxTriggers(previewContainer);
    }

    if (fullContainer) {
      const renderGallery = (cat) => {
        const items =
          cat === "all"
            ? DATA.showcaseItems
            : DATA.showcaseItems.filter((i) => i.category === cat);
        fullContainer.innerHTML = items.map((item) => createShowcaseCardHTML(item)).join("");
        bindLightboxTriggers(fullContainer);
      };

      bindFilterPills("data-showcase-filter", renderGallery);
      renderGallery("all");
    }

    initLightboxClose();
  }

  function createShowcaseCardHTML(item) {
    return `
      <article class="showcase-item ${item.wide ? "showcase-item--wide" : ""}" data-showcase-id="${item.id}" tabindex="0" role="button" aria-label="查看作品：${item.title}">
        <div class="showcase-thumb">
          <img src="${item.image}" alt="" loading="lazy" />
        </div>
        <div class="showcase-caption">
          <span class="showcase-cat">${item.categoryLabel}</span>
          <h3 class="showcase-title">${item.title}</h3>
          <p class="showcase-author">${item.author}</p>
        </div>
      </article>
    `;
  }

  function bindLightboxTriggers(root) {
    const cards = root.querySelectorAll("[data-showcase-id]");
    cards.forEach((card) => {
      const openHandler = () => {
        const id = card.getAttribute("data-showcase-id");
        const found = DATA.showcaseItems.find((x) => x.id === id);
        if (found) openLightbox(found);
      };
      card.addEventListener("click", openHandler);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler();
        }
      });
    });
  }

  let activeLightboxList = [];
  let activeLightboxIndex = 0;

  function renderLightboxItem(item) {
    document.getElementById("lb-img").src = item.image;
    document.getElementById("lb-img").alt = item.title;
    document.getElementById("lb-cat").textContent = item.categoryLabel;
    document.getElementById("lb-title").textContent = item.title;
    document.getElementById("lb-author").textContent = item.author;
    document.getElementById("lb-mentor").textContent = `${item.mentor} · ${item.year}`;
    document.getElementById("lb-story").textContent = item.story;

    const counterEl = document.getElementById("lb-counter");
    if (counterEl && activeLightboxList.length > 0) {
      const cur = String(activeLightboxIndex + 1).padStart(2, "0");
      const tot = String(activeLightboxList.length).padStart(2, "0");
      counterEl.textContent = `${cur} / ${tot}`;
    }
  }

  function stepLightbox(delta) {
    if (!activeLightboxList.length) return;
    activeLightboxIndex = (activeLightboxIndex + delta + activeLightboxList.length) % activeLightboxList.length;
    renderLightboxItem(activeLightboxList[activeLightboxIndex]);
  }

  function openLightbox(item, customList) {
    const backdrop = document.getElementById("showcase-lightbox");
    if (!backdrop) return;
    activeLightboxList = Array.isArray(customList) && customList.length ? customList : DATA.showcaseItems;
    const foundIdx = activeLightboxList.findIndex((x) => x.id === item.id);
    activeLightboxIndex = foundIdx >= 0 ? foundIdx : 0;
    renderLightboxItem(activeLightboxList[activeLightboxIndex]);
    lightboxTrigger = document.activeElement;
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    backdrop.querySelector("[data-lightbox-close]")?.focus();
  }

  // 暴露给 3D 环形画廊、Selected Works 景深画廊与减少动态效果模式调用
  window.openShowcaseLightbox = openLightbox;

  function initLightboxClose() {
    const backdrop = document.getElementById("showcase-lightbox");
    if (!backdrop) return;
    const closeBtn = backdrop.querySelector("[data-lightbox-close]");
    const prevBtn = backdrop.querySelector("[data-lightbox-prev]");
    const nextBtn = backdrop.querySelector("[data-lightbox-next]");
    const closeFn = () => {
      backdrop.classList.remove("open");
      document.body.style.overflow = "";
      if (lightboxTrigger?.isConnected) lightboxTrigger.focus();
      lightboxTrigger = null;
    };
    if (closeBtn) closeBtn.addEventListener("click", closeFn);
    if (prevBtn) prevBtn.addEventListener("click", () => stepLightbox(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepLightbox(1));
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeFn();
    });
    document.addEventListener("keydown", (event) => {
      if (!backdrop.classList.contains("open")) return;
      if (event.key === "Escape") closeFn();
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(backdrop.querySelectorAll("button, a[href]"));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /**
   * 7. 预约体验课页面逻辑 (自动读取 URL 参数、实时预约单同步、快捷备注、校验、邀约函复制与历史记录)
   */
  function initBookingPage() {
    const form = document.getElementById("trial-booking-form");
    const courseSelect = document.getElementById("booking-course");
    const ageSelect = document.getElementById("booking-age");
    const partySelect = document.getElementById("booking-party");
    const dateInput = document.getElementById("booking-date");
    const nameInput = document.getElementById("booking-name");
    const phoneInput = document.getElementById("booking-phone");
    const notesInput = document.getElementById("booking-notes");
    const errorEl = document.getElementById("booking-form-error");
    const typeRadios = document.querySelectorAll('input[name="courseType"]');
    const faqContainer = document.getElementById("booking-faq-list");

    // 渲染 FAQ（带齐线序号与丝滑旋转加号图标）
    if (faqContainer) {
      faqContainer.innerHTML = DATA.faqs
        .map(
          (f, idx) => `
        <div class="faq-item ${idx === 0 ? "open" : ""}">
          <button type="button" class="faq-question" aria-expanded="${idx === 0}" aria-controls="booking-faq-answer-${idx}">
            <span class="faq-question-main">
              <span class="faq-index" aria-hidden="true">${String(idx + 1).padStart(2, "0")}</span>
              <span>${f.q}</span>
            </span>
            <span class="faq-toggle-icon" aria-hidden="true"></span>
          </button>
          <div class="faq-answer" id="booking-faq-answer-${idx}">${f.a}</div>
        </div>
      `
        )
        .join("");

      faqContainer.querySelectorAll(".faq-question").forEach((btn) => {
        btn.addEventListener("click", () => {
          btn.setAttribute("aria-expanded", String(btn.parentElement.classList.toggle("open")));
        });
      });
    }

    if (!form || !courseSelect) return;

    const TYPE_LABEL_MAP = {
      dance: "舞蹈课程",
      art: "美术课程",
      both: "双科联报体验"
    };

    // 默认到访日期设为最近的周六（且不早于今日）
    function setDefaultSaturday() {
      if (!dateInput) return;
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      dateInput.min = todayStr;
      const daysUntilSat = (6 - now.getDay() + 7) % 7 || 7;
      const nextSat = new Date(now);
      nextSat.setDate(now.getDate() + daysUntilSat);
      dateInput.value = `${nextSat.getFullYear()}-${pad(nextSat.getMonth() + 1)}-${pad(nextSat.getDate())}`;
    }
    setDefaultSaturday();

    function syncLivePreview() {
      const selectedType = form.querySelector('input[name="courseType"]:checked')?.value || "dance";
      const selectedCampus =
        form.querySelector('input[name="campus"]:checked')?.value ||
        document.getElementById("booking-campus")?.value ||
        "旗舰美学中心校区";
      const selectedSlot =
        form.querySelector('input[name="timeSlot"]:checked')?.value ||
        document.getElementById("booking-time")?.value ||
        "周六上午 (09:30-12:00)";
      const dateStr = dateInput?.value ? `${dateInput.value} · ` : "";

      const setText = (id, text) => {
        const node = document.getElementById(id);
        if (node) node.textContent = text;
      };
      setText("preview-type", TYPE_LABEL_MAP[selectedType] || "舞蹈课程");
      setText("preview-course", courseSelect.value || "待选择");
      setText("preview-age", ageSelect?.value || "少儿启蒙（4–7岁）");
      setText("preview-campus", selectedCampus.replace(/（.*?）/g, ""));
      setText("preview-party", partySelect?.value || "学员本人体验（1人）");
      setText("preview-time", `${dateStr}${selectedSlot}`);
    }

    function renderBookingHistory() {
      const panel = document.getElementById("booking-history-panel");
      const listEl = document.getElementById("booking-history-list");
      if (!panel || !listEl) return;

      let history = [];
      try {
        history = JSON.parse(localStorage.getItem("jwt_bookings") || "[]");
      } catch (_) {}

      if (!Array.isArray(history) || !history.length) {
        panel.hidden = true;
        listEl.replaceChildren();
        return;
      }

      panel.hidden = false;
      listEl.replaceChildren(
        ...history.slice(0, 3).map((item) => {
          const li = document.createElement("li");
          li.className = "booking-history-item";
          const head = document.createElement("strong");
          const courseSpan = document.createElement("span");
          courseSpan.textContent = item.course || "艺术体验课";
          const codeEl = document.createElement("code");
          codeEl.textContent = item.refCode || "";
          head.append(courseSpan, codeEl);

          const meta = document.createElement("div");
          const datePrefix = item.visitDate ? `${item.visitDate} · ` : "";
          meta.textContent = `${item.name || ""} · ${datePrefix}${item.timeSlot || ""}`;
          li.append(head, meta);
          return li;
        })
      );
    }

    function populateCourses(selectedType, preferredCourseTitle) {
      let options = [];
      if (selectedType === "dance") {
        options = DATA.danceCourses.map((c) => c.title);
      } else if (selectedType === "art") {
        options = DATA.artCourses.map((c) => c.title);
      } else {
        options = [
          "舞蹈+美术双科美学测评体验",
          ...DATA.danceCourses.map((c) => `【舞蹈】${c.title}`),
          ...DATA.artCourses.map((c) => `【美术】${c.title}`)
        ];
      }

      courseSelect.innerHTML = options
        .map((title) => `<option value="${title}">${title}</option>`)
        .join("");

      if (preferredCourseTitle) {
        const match = Array.from(courseSelect.options).find((opt) =>
          opt.value.includes(preferredCourseTitle)
        );
        if (match) courseSelect.value = match.value;
      }
      syncLivePreview();
    }

    // 解析 URL 参数实现点击课程一键带入
    const params = new URLSearchParams(window.location.search);
    const initialType = params.get("type") || "dance";
    const initialCourse = params.get("course") || "";

    typeRadios.forEach((radio) => {
      if (radio.value === initialType) {
        radio.checked = true;
      }
      radio.addEventListener("change", () => {
        if (radio.checked) populateCourses(radio.value, "");
      });
    });

    populateCourses(initialType, initialCourse);
    renderBookingHistory();

    // 任意表单选项变动即实时刷新右侧黑金预约单预览
    form.addEventListener("change", syncLivePreview);

    // 快捷备注标签点击填入
    form.querySelectorAll("[data-note-chip]").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!notesInput) return;
        const phrase = chip.getAttribute("data-note-chip") || "";
        if (!phrase) return;
        const cur = notesInput.value.trim();
        if (cur.includes(phrase)) return;
        notesInput.value = cur ? `${cur}；${phrase}` : phrase;
        notesInput.focus();
      });
    });

    // 输入时清除错误态
    [nameInput, phoneInput].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", () => {
        input.classList.remove("is-invalid");
        if (errorEl) errorEl.textContent = "";
      });
    });

    // 清空本地记录
    const clearHistoryBtn = document.getElementById("booking-history-clear");
    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem("jwt_bookings");
        } catch (_) {}
        renderBookingHistory();
      });
    }

    // 一键复制预约编号
    let lastRefCode = "";
    const copyBtn = document.getElementById("booking-copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!lastRefCode) return;
        try {
          await navigator.clipboard.writeText(lastRefCode);
        } catch (_) {
          const temp = document.createElement("textarea");
          temp.value = lastRefCode;
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          temp.remove();
        }
        copyBtn.textContent = "已复制 ✓";
        setTimeout(() => {
          copyBtn.textContent = "复制编号";
        }, 1800);
      });
    }

    // 表单提交处理与优雅校验
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const name = (formData.get("studentName") || "").toString().trim();
      const phone = (formData.get("phone") || "").toString().trim();
      const course = (formData.get("course") || "").toString();
      const ageGroup = (formData.get("ageGroup") || "").toString();
      const campus = (formData.get("campus") || "").toString();
      const visitParty = (formData.get("visitParty") || "").toString();
      const visitDate = (formData.get("visitDate") || "").toString();
      const timeSlot = (formData.get("timeSlot") || "").toString();

      if (!name) {
        if (errorEl) errorEl.textContent = "请填写学员或联系人姓名，方便顾问联系称呼。";
        if (nameInput) {
          nameInput.classList.add("is-invalid");
          nameInput.focus();
        }
        return;
      }

      if (!/^[0-9\-+\s]{7,16}$/.test(phone)) {
        if (errorEl) errorEl.textContent = "请输入有效的 7–16 位联系电话（如 11 位手机号码）。";
        if (phoneInput) {
          phoneInput.classList.add("is-invalid");
          phoneInput.focus();
        }
        return;
      }

      if (errorEl) errorEl.textContent = "";

      const refCode = "NJA-" + Math.floor(100000 + Math.random() * 900000);
      lastRefCode = refCode;
      const refCodeEl = document.getElementById("booking-ref-code");
      if (refCodeEl) refCodeEl.textContent = refCode;

      const summaryEl = document.getElementById("booking-result-summary");
      const successBox = document.getElementById("booking-success-state");

      if (summaryEl) {
        const rows = [
          ["预约学员", `${name}（${phone}）`],
          ["意向课程", course],
          ["年龄基础", ageGroup],
          ["预约校区", campus],
          ["到访形式", visitParty || "学员本人体验（1人）"],
          ["期望时间", visitDate ? `${visitDate} · ${timeSlot}` : timeSlot]
        ];
        summaryEl.replaceChildren(
          ...rows.map(([label, val]) => {
            const row = document.createElement("div");
            row.className = "summary-row";
            const k = document.createElement("span");
            k.textContent = label;
            const v = document.createElement("strong");
            v.textContent = val;
            row.append(k, v);
            return row;
          })
        );
      }

      // 保存至浏览器本地存储方便演示查看
      try {
        const history = JSON.parse(localStorage.getItem("jwt_bookings") || "[]");
        history.unshift({
          refCode,
          name,
          phone,
          course,
          ageGroup,
          campus,
          visitDate,
          timeSlot,
          createdAt: new Date().toISOString()
        });
        localStorage.setItem("jwt_bookings", JSON.stringify(history.slice(0, 20)));
      } catch (_) {}

      renderBookingHistory();
      form.style.display = "none";
      if (successBox) successBox.classList.add("visible");
    });

    const resetBtn = document.getElementById("booking-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        setDefaultSaturday();
        form.style.display = "block";
        document.getElementById("booking-success-state").classList.remove("visible");
        populateCourses("dance", "");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initHomeFeatured();
    initCourseCatalogPage();
    initMentors();
    initShowcaseGallery();
    initBookingPage();
  });
})();
