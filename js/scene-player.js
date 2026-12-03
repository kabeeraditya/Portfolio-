/**
 * Minimal Tap-Anywhere Scene-Changing Video Resume Player
 * Scene 1: KABEER ADITYA (same bold italic Anton font + space, top/bottom film borders) -> reel.mp4 0.0s - 4.4s
 * Scene 2: FILMMAKING / MARKETING / CONTENT -> HD scene2.mp4 + top/bottom 35mm film borders
 * Scene 3: Clean 4K-sourced Dance Composite over HD rotating curved wall -> scene3-dance.mp4
 * Scene 4: HD rotating curved wall (scene3-bg.mp4) + Large transparent About Me cutout +
 *          Boston Angel serif borderless options that instantly swap the center cutout on hover!
 */

(function () {
  const DEFAULT_CENTER_PORTRAIT = {
    src: "./assets/hover/about-me.png",
    alt: "Kabeer Aditya — About Me",
  };

  const HOVER_PORTRAITS = {
    experience: { src: "./assets/hover/mehnati-hu.png", alt: "Mehnati Hu" },
    filmmaking: { src: "./assets/hover/creative-hu.png", alt: "Creative Hu" },
    education: { src: "./assets/hover/padha-likha-hu.png", alt: "Padha Likha Hu" },
    additional: { src: "./assets/hover/aur-gyaan-lo.png?v=2", alt: "Aur Gyaan Lo" },
    por: { src: "./assets/hover/zimmedaar-hu.png", alt: "Zimmedaar Hu" },
    contact: { src: "./assets/hover/lets-connect.png", alt: "Let's Connect" },
  };

  function preloadHoverPortraits() {
    [DEFAULT_CENTER_PORTRAIT, ...Object.values(HOVER_PORTRAITS)].forEach((item) => {
      const img = new Image();
      img.src = item.src;
    });
  }

  function buildFilmReelMarkup(photos, title) {
    const singleStrip = photos
      .map(
        (src, i) => `
        <div class="film-frame">
          <img src="${src}" alt="${title} photo ${i + 1}" loading="lazy" />
        </div>`
      )
      .join("");

    const repeatsPerHalf = Math.max(1, Math.ceil(4 / photos.length));
    const halfTrack = singleStrip.repeat(repeatsPerHalf);
    const durationSec = Math.max(14, photos.length * repeatsPerHalf * 3.8);
    return `
      <div class="film-reel-shell" style="--reel-duration: ${durationSec}s;">
        <div class="film-sprockets" aria-hidden="true"></div>
        <div class="film-reel-viewport">
          <div class="film-reel-track">
            ${halfTrack}
            ${halfTrack}
          </div>
        </div>
        <div class="film-sprockets bottom" aria-hidden="true"></div>
      </div>
    `;
  }

  function buildCameraBox({ id, tag, title, sub }) {
    return `
      <button type="button" class="camera-box polaroid-cam" data-no-tap data-open-id="${id}">
        <span class="polaroid-top-deck" aria-hidden="true">
          <span class="polaroid-flash"></span>
          <span class="polaroid-vf"></span>
          <span class="polaroid-shutter"></span>
        </span>
        <span class="cam-box-body polaroid-body">
          <span class="polaroid-stripe" aria-hidden="true"></span>
          <span class="cam-lens-badge" aria-hidden="true">
            <svg viewBox="0 0 64 64" class="cam-lens-svg">
              <circle cx="32" cy="32" r="28" class="lens-outer" />
              <circle cx="32" cy="32" r="22" class="lens-ring" />
              <circle cx="32" cy="32" r="13" class="lens-inner" />
              <circle cx="32" cy="32" r="5" fill="#18181f" />
              <path d="M21 20 A16 16 0 0 1 39 18" class="lens-glare" />
            </svg>
          </span>
          <span class="cam-box-lcd">
            <span class="cam-lcd-meta">
              <span class="cam-lcd-tag">${tag}</span>
            </span>
            <h2 class="callout-title">${title}</h2>
            <span class="callout-sub">${sub}</span>
          </span>
        </span>
        <span class="polaroid-eject-slot" aria-hidden="true">
          <span class="polaroid-eject-sheet">
            <span class="eject-photo-dark"></span>
            <span class="eject-photo-caption">${title}</span>
          </span>
        </span>
      </button>
    `;
  }

  function initScenePlayer() {
    const config = window.RESUME_SCENES;
    if (!config || !config.scenes || !config.scenes.length) return;

    preloadHoverPortraits();

    const stage = document.getElementById("stage");
    const video = document.getElementById("bg-video");
    const scene2Video = document.getElementById("scene2-video");
    const danceVideo = document.getElementById("scene3-dance-video");
    const scene3BgVideo = document.getElementById("scene3-bg-video");
    const introAudio = document.getElementById("intro-audio");
    const scene2Audio = document.getElementById("scene2-audio");
    const danceAudio = document.getElementById("dance-audio");
    const sceneStage = document.getElementById("scene-stage");
    const pillsWrap = document.getElementById("scene-pills");
    const counterEl = document.getElementById("scene-counter");
    const progressEl = document.getElementById("scene-progress-fill");
    const tapLabelEl = document.getElementById("tap-prompt-label");
    const audioUnlockPill = document.getElementById("audio-unlock-pill");
    const rippleLayer = document.getElementById("tap-ripple-layer");

    const prevBtn = document.getElementById("prev-scene-btn");
    const nextBtn = document.getElementById("next-scene-btn");
    const homeBtn = document.getElementById("brand-home-btn");
    const toggleSoundBtn = document.getElementById("toggle-sound-btn");
    const connectNowBtn = document.getElementById("connect-now-btn");

    const detailBackdrop = document.getElementById("detail-backdrop");
    const detailKicker = document.getElementById("detail-kicker");
    const detailTitle = document.getElementById("detail-title");
    const detailSub = document.getElementById("detail-sub");
    const detailBody = document.getElementById("detail-body");
    const detailFooter = document.getElementById("detail-footer");
    const detailCloseBtn = document.getElementById("detail-close-btn");
    const detailPrevBtn = document.getElementById("detail-prev-btn");
    const detailNextBtn = document.getElementById("detail-next-btn");

    const scenes = config.scenes;
    const options = config.options || [];
    const total = scenes.length;

    let activeIdx = 0;
    let activeCompanyOpt = null;
    let activeCompanyIdx = 0;
    let desiredSceneSeek = null;
    let isSoundMuted = false;
    let audioSlotsPrimed = false;
    let introPendingUnlock = false;
    let scene2PendingUnlock = false;
    let dancePendingUnlock = false;
    let justUnlockedAudioAt = 0;
    let lastWheelAt = 0;
    let touchStartX = 0;
    let touchStartY = 0;

    // Top scene selector pills (optional if removed from HUD)
    const pillButtons = pillsWrap
      ? scenes.map((sc, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "scene-pill" + (idx === 0 ? " is-active" : "");
          btn.textContent = sc.shortLabel;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            closeDetail();
            goToScene(idx);
          });
          pillsWrap.appendChild(btn);
          return btn;
        })
      : [];

    function spawnRipple(x, y) {
      if (!rippleLayer) return;
      const el = document.createElement("span");
      el.className = "tap-ripple";
      el.style.left = x + "px";
      el.style.top = y + "px";
      rippleLayer.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
    }

    function renderCompanyShowcase(opt, companyIdx) {
      const item = opt.items[companyIdx];
      if (!item) return;

      activeCompanyOpt = opt;
      activeCompanyIdx = companyIdx;

      const reelHtml =
        item.photos && item.photos.length ? buildFilmReelMarkup(item.photos, item.heading) : "";
      const singleDocHtml =
        !reelHtml && item.photo
          ? `
          <div class="edu-film-card company-doc-frame">
            <div class="film-sprockets" aria-hidden="true"></div>
            <div class="company-doc-img-wrap">
              <img src="${item.photo}" alt="${item.heading}" loading="lazy" />
            </div>
            <div class="film-sprockets bottom" aria-hidden="true"></div>
          </div>`
          : "";
      const linkHtml = item.link
        ? `<div class="detail-link-row"><a class="portal-cta" href="${item.link.url}" target="_blank" rel="noopener noreferrer">${item.link.label}</a></div>`
        : "";

      detailKicker.textContent = `${item.shortName || item.heading}`;
      detailTitle.textContent = item.heading;
      detailSub.textContent = `${item.role || ""} · ${item.meta || ""}`;

      detailBody.innerHTML = `
        <div class="company-detail-view">
          ${reelHtml}
          <div class="company-hero-card ${singleDocHtml ? "has-doc" : ""}">
            <div>
              <div class="detail-item-top">
                <div>
                  <span class="detail-meta">${item.meta || ""}</span>
                  <h3>${item.heading}</h3>
                </div>
              </div>
              ${item.role ? `<p class="company-role-line">${item.role}</p>` : ""}
              <ul class="detail-bullets">
                ${(item.bullets || []).map((b) => `<li>${b}</li>`).join("")}
              </ul>
              ${linkHtml}
            </div>
            ${singleDocHtml}
          </div>
        </div>
      `;

      // Show ONLY Previous Experience & Next Experience (plus top-right X to exit)
      if (detailFooter) detailFooter.hidden = false;
    }

    function openAboutMe() {
      const about = config.aboutMe;
      if (!about || !detailBackdrop) return;
      activeCompanyOpt = null;
      if (detailFooter) detailFooter.hidden = true;

      const drawer = detailBackdrop.querySelector(".detail-drawer");
      if (drawer) {
        drawer.classList.remove("is-polaroid-print", "is-about-zoom");
        void drawer.offsetWidth;
        drawer.classList.add("is-polaroid-print");
      }

      detailKicker.textContent = "KABEER ADITYA";
      detailTitle.textContent = "About Me";
      detailSub.textContent = (about.roles || []).join(" · ");

      detailBody.innerHTML = `
        <div class="about-story-card">
          <div>
            <p class="about-opening">${about.opening}</p>
            <p class="about-bio">${about.bio}</p>
          </div>
          <div class="polaroid-profile-print">
            <div class="polaroid-print-frame">
              <img src="${about.photo}" alt="Kabeer Aditya — About Me" />
            </div>
            <div class="polaroid-print-caption">KABEER ADITYA</div>
          </div>
        </div>
      `;
      detailBackdrop.hidden = false;
    }

    function openDetailById(optId, fromPolaroid) {
      const idx = options.findIndex((o) => o.id === optId);
      if (idx !== -1) openDetail(idx, fromPolaroid);
    }

    function openDetail(optIdx, fromPolaroid) {
      const opt = options[optIdx];
      if (!opt || !detailBackdrop) return;
      activeCompanyOpt = null;
      if (detailFooter) detailFooter.hidden = true;

      const drawer = detailBackdrop.querySelector(".detail-drawer");
      if (drawer) {
        drawer.classList.remove("is-about-zoom", "is-polaroid-print");
        void drawer.offsetWidth;
        if (fromPolaroid) drawer.classList.add("is-polaroid-print");
      }

      detailKicker.textContent = "KABEER ADITYA";
      detailTitle.textContent = opt.title;
      detailSub.textContent = opt.subtitle || "";

      if (opt.hasSubOptions && opt.items) {
        const tilesHtml = opt.items
          .map((item, cIdx) => {
            const bgStyle = item.cover ? `style="background-image:url('${item.cover}')"` : "";
            return `
              <button type="button" class="company-tile polaroid-company-shot" data-company-idx="${cIdx}">
                <div class="polaroid-shot-photo">
                  ${item.cover ? `<div class="company-tile-bg" ${bgStyle}></div>` : ""}
                </div>
                <div class="polaroid-shot-chin">
                  <div class="company-tile-main">
                    <h3 class="company-short">${item.shortName || item.heading}</h3>
                    <p class="company-role">${item.role || item.heading}</p>
                  </div>
                  <span class="opt-arrow">↗</span>
                </div>
              </button>
            `;
          })
          .join("");

        detailBody.innerHTML = `<div class="company-selector-grid">${tilesHtml}</div>`;
        detailBody.querySelectorAll(".company-tile").forEach((btn) => {
          btn.addEventListener("click", () => {
            const cIdx = parseInt(btn.dataset.companyIdx || "0", 10);
            renderCompanyShowcase(opt, cIdx);
          });
        });
      } else if (opt.isContact) {
        const p = config.profile;
        const links = [
          `<a class="contact-pill primary" href="mailto:${p.email}">Email: ${p.email} ↗</a>`,
        ];
        if (p.showPhone && p.phone) {
          links.push(
            `<a class="contact-pill" href="tel:${p.phone.replace(/\s+/g, "")}">Phone: ${p.phone} ↗</a>`
          );
        }
        if (p.linkedinUrl) {
          links.push(
            `<a class="contact-pill" href="${p.linkedinUrl}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`
          );
        }
        if (p.filmPortfolioUrl) {
          links.push(
            `<a class="contact-pill" href="${p.filmPortfolioUrl}" target="_blank" rel="noopener noreferrer">Film Portfolio ↗</a>`
          );
        }

        detailBody.innerHTML = `
          <div class="contact-grid">
            <div class="detail-item">
              <div class="detail-item-top">
                <h3>Direct Contact</h3>
              </div>
              <p class="detail-meta">${p.location} · Available for Public Policy, CSR, Brand Marketing &amp; Filmmaking collaborations.</p>
              <div class="contact-links-row">${links.join("")}</div>
            </div>
          </div>
        `;
      } else if (opt.isAdditional) {
        const skillsLine = (opt.skills || []).join(" · ");
        const langsLine = (opt.languages || []).join(" · ");

        detailBody.innerHTML = `
          <div class="contact-grid">
            <div class="detail-item">
              <div class="detail-item-top">
                <h3>Technical &amp; Domain Skills</h3>
              </div>
              <p class="detail-meta">Production, Design &amp; Strategy</p>
              <p class="plain-list-line">${skillsLine}</p>
            </div>
            <div class="detail-item">
              <div class="detail-item-top">
                <h3>Languages</h3>
              </div>
              <p class="plain-list-line" style="margin-top:0.45rem;">${langsLine}</p>
            </div>
          </div>
        `;
      } else {
        let filmsBlock = "";
        if (opt.shortFilms && opt.shortFilms.length) {
          const bannerHtml = opt.filmBanner
            ? `
            <div class="film-callout">
              <h3>${opt.filmBanner.headline}</h3>
              <p>${opt.filmBanner.note}</p>
            </div>`
            : "";

          const filmCards = opt.shortFilms
            .map(
              (f, idx) => `
              <article class="short-film-card" style="animation-delay:${idx * 0.06}s">
                <div class="edu-film-card">
                  <div class="film-sprockets" aria-hidden="true"></div>
                  <div class="short-film-thumb">
                    <img src="${f.thumbnail}" alt="${f.title}" loading="lazy" />
                  </div>
                  <div class="film-sprockets bottom" aria-hidden="true"></div>
                </div>
                <div class="short-film-info">
                  <span class="detail-meta">${f.tag}</span>
                  <h4>${f.title}</h4>
                  <a class="portal-cta watch-film-btn" href="${f.url}" target="_blank" rel="noopener noreferrer">
                    Watch Short Film ↗
                  </a>
                </div>
              </article>`
            )
            .join("");

          filmsBlock = `${bannerHtml}<div class="short-films-grid">${filmCards}</div>`;
        }

        const cardsHtml = (opt.items || [])
          .map((item) => {
            const multiReel =
              item.photos && item.photos.length
                ? `<div style="margin-top:0.85rem;">${buildFilmReelMarkup(item.photos, item.heading)}</div>`
                : "";

            const singleFilmCard =
              !multiReel && item.photo
                ? `
                <div class="edu-film-card">
                  <div class="film-sprockets" aria-hidden="true"></div>
                  <div class="edu-film-img-wrap">
                    <img src="${item.photo}" alt="${item.heading}" loading="lazy" />
                  </div>
                  <div class="film-sprockets bottom" aria-hidden="true"></div>
                </div>
              `
                : "";

            return `
            <article class="detail-item ${singleFilmCard ? "has-photo" : ""}">
              <div class="detail-item-content">
                <div class="detail-item-top">
                  <h3>${item.heading}</h3>
                </div>
                ${item.meta ? `<p class="detail-meta">${item.meta}</p>` : ""}
                <ul class="detail-bullets">
                  ${(item.bullets || []).map((b) => `<li>${b}</li>`).join("")}
                </ul>
                ${multiReel}
              </div>
              ${singleFilmCard}
            </article>
          `;
          })
          .join("");

        detailBody.innerHTML = filmsBlock + cardsHtml;
      }

      detailBackdrop.hidden = false;
    }

    function closeDetail() {
      activeCompanyOpt = null;
      if (detailFooter) detailFooter.hidden = true;
      if (detailBackdrop) detailBackdrop.hidden = true;
    }

    function renderSceneContent(idx) {
      const sc = scenes[idx];
      stage.classList.toggle("is-scene1", sc.id === "name");
      stage.classList.toggle("is-dance", sc.type === "dance");
      stage.classList.toggle("is-menu", sc.type === "menu");
      stage.classList.toggle("is-scene2", sc.videoSource === "scene2");

      if (sc.type === "statement") {
        if (sc.id === "name") {
          sceneStage.innerHTML = `
            <div class="statement-wrap">
              <h1 class="intro-name">
                <span class="name-word-same">Kabeer</span>
                <span class="name-word-same">Aditya</span>
              </h1>
            </div>
          `;
        } else {
          sceneStage.innerHTML = `
            <div class="statement-wrap">
              <div class="pillars-row">
                <span class="pillar-word">Filmmaking</span>
                <span class="pillar-word">/</span>
                <span class="pillar-word">Marketing</span>
                <span class="pillar-word">/</span>
                <span class="pillar-word">Content</span>
              </div>
            </div>
          `;
        }
      } else if (sc.type === "dance") {
        sceneStage.innerHTML = `
          <div class="dance-stage" aria-hidden="true">
            <div class="dance-wing dance-wing-left">
              <span>HEY,</span>
              <span>WELCOME</span>
            </div>
            <div class="dance-wing dance-wing-right">
              <span>SWAGAT HAI</span>
              <span>AAPKA</span>
            </div>
          </div>
        `;
      } else if (sc.type === "menu") {
        sceneStage.innerHTML = `
          <div class="spatial-stage">
            <!-- Left Column: Polaroid Cameras -->
            <div class="camera-col camera-col-left">
              ${buildCameraBox({
                id: "experience",
                tag: "EXPERIENCE",
                title: "Professional Experience",
                sub: "Dabur · Prepium · UNICEF · Sarvam · Srijan",
              })}
              ${buildCameraBox({
                id: "education",
                tag: "ACADEMICS",
                title: "Educational Background",
                sub: "IIM Sambalpur · 96% Class XII · Merit Award",
              })}
              ${buildCameraBox({
                id: "additional",
                tag: "SKILLS & LANGUAGES",
                title: "Additional Information",
                sub: "Video Editing · Cinematography · Policy · Languages",
              })}
            </div>

            <!-- Huge Center Cutout (No label below legs) -->
            <button type="button" class="about-me-trigger" id="about-me-trigger" data-no-tap aria-label="About Me">
              <img id="center-character-img" src="./assets/hover/about-me.png" alt="Kabeer Aditya — About Me" />
            </button>

            <!-- Right Column: Polaroid Cameras (Contact Info cleanly below POR) -->
            <div class="camera-col camera-col-right">
              ${buildCameraBox({
                id: "filmmaking",
                tag: "CINEMA & REELS",
                title: "Filmmaking & Content",
                sub: "iPhone 15 Films · Mood Indigo · Reels",
              })}
              ${buildCameraBox({
                id: "por",
                tag: "LEADERSHIP",
                title: "Positions of Responsibility",
                sub: "Placements · Ethos PR · RISGNMUN · Council",
              })}
              ${buildCameraBox({
                id: "contact",
                tag: "CONNECT",
                title: "Contact Info",
                sub: "Email · Phone · LinkedIn",
              })}
            </div>
          </div>
        `;

        const aboutBtn = document.getElementById("about-me-trigger");
        const centerImg = document.getElementById("center-character-img");
        let activeHoverId = null;

        function setCenterCutout(optId) {
          if (!aboutBtn || !centerImg) return;
          const next = optId ? HOVER_PORTRAITS[optId] : DEFAULT_CENTER_PORTRAIT;
          if (!next) return;
          if (activeHoverId === optId) return;

          activeHoverId = optId;
          centerImg.src = next.src;
          centerImg.alt = next.alt;
          aboutBtn.classList.toggle("is-hover-swapped", Boolean(optId));
          aboutBtn.classList.remove("is-swapping");
          void aboutBtn.offsetWidth;
          aboutBtn.classList.add("is-swapping");
        }

        if (aboutBtn) {
          aboutBtn.addEventListener("mouseenter", () => setCenterCutout(null));
          aboutBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            aboutBtn.classList.add("is-zooming");
            setTimeout(() => {
              openAboutMe();
              aboutBtn.classList.remove("is-zooming");
            }, 220);
          });
        }

        let isPrinting = false;
        sceneStage.querySelectorAll("[data-open-id]").forEach((btn) => {
          const optId = btn.dataset.openId;
          btn.addEventListener("mouseenter", () => setCenterCutout(optId));
          btn.addEventListener("pointerenter", () => setCenterCutout(optId));
          btn.addEventListener("focus", () => setCenterCutout(optId));
          btn.addEventListener("mouseleave", () => setCenterCutout(null));
          btn.addEventListener("blur", () => setCenterCutout(null));
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            if (isPrinting) return;
            isPrinting = true;
            btn.classList.remove("is-printing");
            void btn.offsetWidth;
            btn.classList.add("is-printing");
            setTimeout(() => {
              btn.classList.remove("is-printing");
              isPrinting = false;
              openDetailById(optId, true);
            }, 340);
          });
        });
      }
    }

    function updateHUD(idx) {
      const sc = scenes[idx];
      pillButtons.forEach((btn, i) => btn.classList.toggle("is-active", i === idx));
      if (counterEl) {
        counterEl.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
      }
      if (progressEl) {
        progressEl.style.width = `${(((idx + 1) / total) * 100).toFixed(2)}%`;
      }
      if (tapLabelEl) {
        tapLabelEl.textContent = sc.prompt || "Tap anywhere to continue";
      }
      if (nextBtn) {
        nextBtn.textContent = idx === total - 1 ? "Replay ↺" : "Next →";
      }
    }

    function pauseAllVideosExcept(activeKey) {
      if (activeKey !== "bg" && video) video.pause();
      if (activeKey !== "scene2" && scene2Video) scene2Video.pause();
      if (activeKey !== "dance" && danceVideo) danceVideo.pause();
      if (activeKey !== "scene3bg" && scene3BgVideo) scene3BgVideo.pause();
    }

    function syncVideoToScene(idx) {
      const sc = scenes[idx];
      desiredSceneSeek = null;

      if (sc.videoSource === "scene2" && scene2Video) {
        pauseAllVideosExcept("scene2");
        try {
          scene2Video.currentTime = sc.enterFrom ?? 0;
          const p = scene2Video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
        return;
      }

      if (sc.videoSource === "dance" && danceVideo) {
        pauseAllVideosExcept("dance");
        try {
          danceVideo.currentTime = 0;
          const p = danceVideo.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
        return;
      }

      if (sc.videoSource === "scene3bg" && scene3BgVideo) {
        pauseAllVideosExcept("scene3bg");
        try {
          scene3BgVideo.currentTime = 0;
          const p = scene3BgVideo.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
        return;
      }

      pauseAllVideosExcept("bg");
      if (!video) return;
      const targetTime = sc.enterFrom ?? sc.loopStart ?? 0;
      desiredSceneSeek = targetTime;

      const applySeek = () => {
        try {
          if (video.seekable && video.seekable.length > 0) {
            const maxSeek = video.seekable.end(video.seekable.length - 1);
            if (targetTime <= maxSeek) {
              video.currentTime = targetTime;
              desiredSceneSeek = null;
            }
          } else {
            video.currentTime = targetTime;
          }
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
      };

      if (video.readyState >= 1) {
        applySeek();
      } else {
        video.addEventListener("loadedmetadata", applySeek, { once: true });
      }
    }

    function stopTrack(track) {
      if (!track) return;
      try {
        track.pause();
        track.currentTime = 0;
      } catch (_) {}
    }

    function setAudioUnlockPrompt(show) {
      stage.classList.toggle("needs-audio-unlock", Boolean(show));
      if (audioUnlockPill) audioUnlockPill.hidden = !show;
    }

    function primeAudioSlots(activeTrack) {
      if (audioSlotsPrimed || isSoundMuted) return;
      audioSlotsPrimed = true;
      [introAudio, scene2Audio, danceAudio].forEach((a) => {
        if (!a || a === activeTrack || !a.paused) return;
        try {
          a.muted = true;
          const p = a.play();
          if (p && typeof p.then === "function") {
            p.then(() => {
              a.pause();
              a.currentTime = 0;
              a.muted = isSoundMuted;
            }).catch(() => {
              a.muted = isSoundMuted;
            });
          } else {
            a.muted = isSoundMuted;
          }
        } catch (_) {
          a.muted = isSoundMuted;
        }
      });
    }

    function playTrack(track, onBlocked, onPlaying) {
      if (!track) return;
      track.muted = isSoundMuted;
      if (isSoundMuted) return;
      try {
        if (track.readyState >= 1 && track.currentTime > 0.05) {
          track.currentTime = 0;
        }
        const p = track.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (typeof onPlaying === "function") onPlaying();
          }).catch(() => {
            if (typeof onBlocked === "function") onBlocked();
          });
        } else if (typeof onPlaying === "function") {
          onPlaying();
        }
      } catch (_) {
        if (typeof onBlocked === "function") onBlocked();
      }
    }

    function syncAudioToScene(idx) {
      const sc = scenes[idx];
      if (!sc) return;

      if (sc.id === "name") {
        stopTrack(scene2Audio);
        stopTrack(danceAudio);
        scene2PendingUnlock = false;
        dancePendingUnlock = false;
        playTrack(
          introAudio,
          () => {
            introPendingUnlock = true;
            setAudioUnlockPrompt(true);
            if (tapLabelEl && scenes[activeIdx] && scenes[activeIdx].id === "name") {
              tapLabelEl.textContent = "Tap anywhere to start with sound";
            }
          },
          () => {
            introPendingUnlock = false;
            setAudioUnlockPrompt(false);
          }
        );
        // Fallback guard if browser pauses or delays autoplay silently without rejecting immediately
        setTimeout(() => {
          if (scenes[activeIdx] && scenes[activeIdx].id === "name" && !isSoundMuted && introAudio && introAudio.paused) {
            introPendingUnlock = true;
            setAudioUnlockPrompt(true);
            if (tapLabelEl) tapLabelEl.textContent = "Tap anywhere to start with sound";
          }
        }, 650);
        return;
      }

      setAudioUnlockPrompt(false);

      if (sc.videoSource === "scene2") {
        stopTrack(introAudio);
        stopTrack(danceAudio);
        introPendingUnlock = false;
        dancePendingUnlock = false;
        playTrack(
          scene2Audio,
          () => {
            scene2PendingUnlock = true;
          },
          () => {
            scene2PendingUnlock = false;
          }
        );
        return;
      }

      if (sc.videoSource === "dance") {
        stopTrack(introAudio);
        stopTrack(scene2Audio);
        introPendingUnlock = false;
        scene2PendingUnlock = false;
        playTrack(
          danceAudio,
          () => {
            dancePendingUnlock = true;
          },
          () => {
            dancePendingUnlock = false;
          }
        );
        return;
      }

      stopTrack(introAudio);
      stopTrack(scene2Audio);
      stopTrack(danceAudio);
      introPendingUnlock = false;
      scene2PendingUnlock = false;
      dancePendingUnlock = false;
    }

    function unlockAudioOnGesture(e) {
      if (e && e.target && typeof e.target.closest === "function" && e.target.closest("#toggle-sound-btn")) {
        return;
      }
      if (isSoundMuted) return;
      const sc = scenes[activeIdx];
      if (!sc) return;

      if (introPendingUnlock && introAudio && sc.id === "name") {
        justUnlockedAudioAt = performance.now();
        primeAudioSlots(introAudio);
        playTrack(
          introAudio,
          () => {
            introPendingUnlock = true;
          },
          () => {
            introPendingUnlock = false;
            setAudioUnlockPrompt(false);
            if (tapLabelEl) tapLabelEl.textContent = sc.prompt || "Tap anywhere to continue";
          }
        );
        return;
      }
      if (scene2PendingUnlock && scene2Audio && sc.videoSource === "scene2") {
        primeAudioSlots(scene2Audio);
        playTrack(scene2Audio, null, () => {
          scene2PendingUnlock = false;
        });
        return;
      }
      if (dancePendingUnlock && danceAudio && sc.videoSource === "dance") {
        primeAudioSlots(danceAudio);
        playTrack(danceAudio, null, () => {
          dancePendingUnlock = false;
        });
        return;
      }

      const activeTrack =
        sc.id === "name" ? introAudio : sc.videoSource === "scene2" ? scene2Audio : sc.videoSource === "dance" ? danceAudio : null;
      primeAudioSlots(activeTrack);
    }

    function goToScene(idx) {
      const nextIdx = ((idx % total) + total) % total;
      activeIdx = nextIdx;
      renderSceneContent(nextIdx);
      updateHUD(nextIdx);
      syncVideoToScene(nextIdx);
      syncAudioToScene(nextIdx);
    }

    function nextScene() {
      closeDetail();
      goToScene(activeIdx + 1);
    }

    function prevScene() {
      closeDetail();
      goToScene(activeIdx - 1);
    }

    if (video) {
      video.addEventListener("progress", () => {
        if (desiredSceneSeek !== null && video.seekable && video.seekable.length > 0) {
          const maxSeek = video.seekable.end(video.seekable.length - 1);
          if (desiredSceneSeek <= maxSeek) {
            video.currentTime = desiredSceneSeek;
            desiredSceneSeek = null;
          }
        }
      });

      video.addEventListener("timeupdate", () => {
        const sc = scenes[activeIdx];
        if (!sc || sc.videoSource) return;
        if (video.currentTime >= sc.loopEnd) {
          video.currentTime = sc.loopStart;
        }
      });

      video.addEventListener("canplay", () => {
        const sc = scenes[activeIdx];
        if (sc && sc.videoSource) return;
        if (video.paused) {
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      });
    }

    if (danceVideo) {
      danceVideo.addEventListener("timeupdate", () => {
        const sc = scenes[activeIdx];
        if (!sc || sc.videoSource !== "dance") return;
        if (sc.autoAdvanceAt !== null && danceVideo.currentTime >= sc.autoAdvanceAt) {
          goToScene(activeIdx + 1);
        }
      });
      danceVideo.addEventListener("ended", () => {
        const sc = scenes[activeIdx];
        if (sc && sc.videoSource === "dance") {
          goToScene(activeIdx + 1);
        }
      });
    }

    stage.addEventListener("click", (e) => {
      if (detailBackdrop && !detailBackdrop.hidden) return;
      if (e.target.closest("a, button, [data-no-tap]")) return;
      // If first tap unlocked blocked intro sound on Scene 1, let the intro play instead of skipping immediately
      if (scenes[activeIdx] && scenes[activeIdx].id === "name" && performance.now() - justUnlockedAudioAt < 350) {
        spawnRipple(e.clientX, e.clientY);
        return;
      }
      spawnRipple(e.clientX, e.clientY);
      nextScene();
    });

    window.addEventListener("keydown", (e) => {
      if (detailBackdrop && !detailBackdrop.hidden) {
        if (e.key === "Escape") closeDetail();
        if (activeCompanyOpt) {
          const n = activeCompanyOpt.items.length;
          if (e.key === "ArrowLeft") renderCompanyShowcase(activeCompanyOpt, (activeCompanyIdx - 1 + n) % n);
          if (e.key === "ArrowRight") renderCompanyShowcase(activeCompanyOpt, (activeCompanyIdx + 1) % n);
        }
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
        e.preventDefault();
        nextScene();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        prevScene();
      }
    });

    window.addEventListener(
      "wheel",
      (e) => {
        if (detailBackdrop && !detailBackdrop.hidden) return;
        const now = performance.now();
        if (now - lastWheelAt < 700 || Math.abs(e.deltaY) < 18) return;
        lastWheelAt = now;
        if (e.deltaY > 0) nextScene();
        else prevScene();
      },
      { passive: true }
    );

    stage.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches[0]) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      },
      { passive: true }
    );
    stage.addEventListener(
      "touchend",
      (e) => {
        if ((detailBackdrop && !detailBackdrop.hidden) || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) nextScene();
          else prevScene();
        }
      },
      { passive: true }
    );

    if (prevBtn) prevBtn.addEventListener("click", prevScene);
    if (nextBtn) nextBtn.addEventListener("click", nextScene);
    if (homeBtn)
      homeBtn.addEventListener("click", () => {
        closeDetail();
        goToScene(0);
      });

    if (audioUnlockPill) {
      audioUnlockPill.addEventListener("click", (e) => {
        e.stopPropagation();
        if (isSoundMuted) {
          isSoundMuted = false;
          if (toggleSoundBtn) toggleSoundBtn.textContent = "Sound Off";
        }
        primeAudioSlots(introAudio);
        playTrack(
          introAudio,
          null,
          () => {
            introPendingUnlock = false;
            setAudioUnlockPrompt(false);
            if (tapLabelEl && scenes[activeIdx]) {
              tapLabelEl.textContent = scenes[activeIdx].prompt || "Tap anywhere to continue";
            }
          }
        );
      });
    }

    window.addEventListener("touchend", unlockAudioOnGesture, { capture: true, passive: true });
    window.addEventListener("click", unlockAudioOnGesture, { capture: true, passive: true });
    window.addEventListener("keydown", unlockAudioOnGesture, { capture: true, passive: true });

    if (toggleSoundBtn) {
      toggleSoundBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        isSoundMuted = !isSoundMuted;
        [introAudio, scene2Audio, danceAudio].forEach((a) => {
          if (a) {
            a.muted = isSoundMuted;
            if (isSoundMuted) {
              try {
                a.pause();
              } catch (_) {}
            }
          }
        });
        toggleSoundBtn.textContent = isSoundMuted ? "Sound On" : "Sound Off";
        if (!isSoundMuted) {
          const sc = scenes[activeIdx];
          if (sc && sc.id === "name" && introAudio && introAudio.paused) {
            introPendingUnlock = false;
            playTrack(introAudio);
          } else if (sc && sc.videoSource === "scene2" && scene2Audio && scene2Audio.paused) {
            scene2PendingUnlock = false;
            playTrack(scene2Audio);
          } else if (sc && sc.videoSource === "dance" && danceAudio && danceAudio.paused) {
            dancePendingUnlock = false;
            playTrack(danceAudio);
          }
        }
      });
    }

    if (connectNowBtn) {
      connectNowBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openDetailById("contact");
      });
    }

    if (detailCloseBtn) detailCloseBtn.addEventListener("click", closeDetail);
    if (detailBackdrop) {
      detailBackdrop.addEventListener("click", (e) => {
        if (e.target === detailBackdrop) closeDetail();
      });
    }
    if (detailPrevBtn) {
      detailPrevBtn.addEventListener("click", () => {
        if (!activeCompanyOpt) return;
        const n = activeCompanyOpt.items.length;
        renderCompanyShowcase(activeCompanyOpt, (activeCompanyIdx - 1 + n) % n);
      });
    }
    if (detailNextBtn) {
      detailNextBtn.addEventListener("click", () => {
        if (!activeCompanyOpt) return;
        const n = activeCompanyOpt.items.length;
        renderCompanyShowcase(activeCompanyOpt, (activeCompanyIdx + 1) % n);
      });
    }

    goToScene(0);
  }

  document.addEventListener("DOMContentLoaded", initScenePlayer);
})();
