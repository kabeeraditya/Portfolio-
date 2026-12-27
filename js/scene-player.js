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
    const partVideos = {
      part1: document.getElementById("part1-video"),
      part2: document.getElementById("part2-video"),
      part3: document.getElementById("part3-video"),
    };
    const scene2Video = document.getElementById("scene2-video");
    const scene3BgVideo = document.getElementById("scene3-bg-video");
    const curtainHoldAudio = document.getElementById("curtain-hold-audio");
    const discoContAudio = document.getElementById("disco-cont-audio");

    const desktopVideoSources = {
      part1: partVideos.part1 ? partVideos.part1.getAttribute("src") : "",
      part2: partVideos.part2 ? partVideos.part2.getAttribute("src") : "",
      part3: partVideos.part3 ? partVideos.part3.getAttribute("src") : "",
      scene2: scene2Video ? scene2Video.getAttribute("src") : "",
    };
    const mobileVideoSources = {
      part1: "./assets/video/part1-kabirs-mobile.mp4?v=20261227r",
      part2: "./assets/video/part2-curtain-mobile.mp4?v=20261227p",
      part3: "./assets/video/part3-disco-mobile.mp4?v=20261227p",
      scene2: "./assets/video/scene2-mobile.mp4?v=20261227r",
    };
    const portraitMediaQuery = window.matchMedia("(max-width: 768px) and (orientation: portrait)");
    let usingMobileVideos = false;

    function applyResponsiveVideoSources(forceReloadActive) {
      const wantMobile = portraitMediaQuery.matches;
      if (wantMobile === usingMobileVideos) return;
      usingMobileVideos = wantMobile;
      const targetMap = wantMobile ? mobileVideoSources : desktopVideoSources;
      Object.keys(targetMap).forEach((key) => {
        const el = key === "scene2" ? scene2Video : partVideos[key];
        const nextSrc = targetMap[key];
        if (!el || !nextSrc) return;
        const wasPlaying = !el.paused;
        el.preload = key === "part1" ? "auto" : "metadata";
        el.src = nextSrc;
        el.load();
        if (forceReloadActive && wasPlaying) {
          const p = el.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      });
    }

    applyResponsiveVideoSources(false);
    if (typeof portraitMediaQuery.addEventListener === "function") {
      portraitMediaQuery.addEventListener("change", () => applyResponsiveVideoSources(true));
    }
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
    let isSoundMuted = false;
    let awaitingFirstTapOrScrollSound = true;
    let audioSlotsPrimed = false;
    let soundTapConsumedThisEvent = false;
    let touchUnlockTimestamp = 0;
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
      stage.classList.toggle("is-part1", sc.videoSource === "part1");
      stage.classList.toggle("is-part2", sc.videoSource === "part2");
      stage.classList.remove("is-part2-frozen");
      stage.classList.toggle("is-part3", sc.videoSource === "part3");
      stage.classList.toggle("is-menu", sc.type === "menu");
      stage.classList.toggle("is-scene2", sc.videoSource === "scene2");

      if (sc.type === "intro") {
        sceneStage.innerHTML = "";
      } else if (sc.type === "statement") {
        sceneStage.innerHTML = `
          <div class="statement-wrap">
            <div class="pillars-row">
              <span class="pillar-word">Filmmaking</span>
              <span class="pillar-word">/</span>
              <span class="pillar-word">Content</span>
              <span class="pillar-word">/</span>
              <span class="pillar-word">Marketing</span>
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
        if (idx === 0 && awaitingFirstTapOrScrollSound && !isSoundMuted) {
          tapLabelEl.textContent = "Tap anywhere or scroll to begin sound";
        } else {
          tapLabelEl.textContent = sc.prompt || "Tap anywhere to continue";
        }
      }
      if (nextBtn) {
        nextBtn.textContent = idx === total - 1 ? "Replay ↺" : "Next →";
      }
    }

    function updateSoundButtonUI(blocked) {
      if (!toggleSoundBtn) return;
      toggleSoundBtn.textContent = isSoundMuted || blocked ? "Sound On" : "Sound Off";
    }

    function getActivePartVideo() {
      const sc = scenes[activeIdx];
      return sc && sc.videoSource ? partVideos[sc.videoSource] || null : null;
    }

    function pauseAllVideosExcept(activeKey) {
      Object.keys(partVideos).forEach((key) => {
        const v = partVideos[key];
        if (key !== activeKey && v) {
          v.pause();
          v.muted = true;
        }
      });
      if (activeKey !== "scene2" && scene2Video) scene2Video.pause();
      if (activeKey !== "scene3bg" && scene3BgVideo) scene3BgVideo.pause();
    }

    function playActivePartVideo(partVideo, sc) {
      if (!partVideo) return;
      partVideo.volume = 1;
      const keepSilentUntilFirstAction = sc && sc.id === "part1" && awaitingFirstTapOrScrollSound;
      partVideo.muted = isSoundMuted || keepSilentUntilFirstAction;
      if (keepSilentUntilFirstAction) {
        setAudioUnlockPrompt(true);
        updateSoundButtonUI(true);
      }
      const p = partVideo.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (!isSoundMuted && !partVideo.muted && !keepSilentUntilFirstAction) {
            setAudioUnlockPrompt(false);
            updateSoundButtonUI(false);
          }
        }).catch((err) => {
          if (err && err.name === "AbortError") return;
          if (!isSoundMuted) {
            partVideo.muted = true;
            setAudioUnlockPrompt(true);
            updateSoundButtonUI(true);
            if (tapLabelEl && sc && sc.id === "part1") {
              tapLabelEl.textContent = "Tap anywhere or scroll to begin sound";
            }
            const mp = partVideo.play();
            if (mp && typeof mp.catch === "function") mp.catch(() => {});
          }
        });
      }
    }

    function getVideoForKey(key) {
      if (key === "scene2") return scene2Video;
      if (key === "scene3bg") return scene3BgVideo;
      return key ? partVideos[key] || null : null;
    }

    function prefetchNextSceneVideo(idx) {
      const nextSc = scenes[(idx + 1) % total];
      if (!nextSc || !nextSc.videoSource) return;
      const nextVid = getVideoForKey(nextSc.videoSource);
      if (nextVid && nextVid.preload !== "auto") {
        nextVid.preload = "auto";
        if (nextVid.readyState === 0 && nextVid.networkState === 0) {
          try {
            nextVid.load();
          } catch (_) {}
        }
      }
    }

    function playMutedLoopVideo(v, sc, targetTime) {
      if (!v) return;
      v.muted = true;
      v.preload = "auto";
      if (v.networkState === 0 || v.networkState === 3) {
        try {
          v.load();
        } catch (_) {}
      }
      const attemptPlay = () => {
        if (scenes[activeIdx] !== sc) return;
        try {
          if (v.readyState >= 1 && typeof targetTime === "number") {
            v.currentTime = targetTime;
          }
          const p = v.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } catch (_) {}
      };
      attemptPlay();
      if (v.readyState < 2) {
        v.addEventListener("canplay", attemptPlay, { once: true });
      }
    }

    function syncVideoToScene(idx) {
      const sc = scenes[idx];
      prefetchNextSceneVideo(idx);

      if (sc.videoSource === "scene2" && scene2Video) {
        pauseAllVideosExcept("scene2");
        playMutedLoopVideo(scene2Video, sc, sc.enterFrom ?? 0);
        return;
      }

      if (sc.videoSource === "scene3bg" && scene3BgVideo) {
        pauseAllVideosExcept("scene3bg");
        playMutedLoopVideo(scene3BgVideo, sc, 0);
        return;
      }

      const activeKey = sc.videoSource;
      const partVideo = activeKey ? partVideos[activeKey] : null;
      pauseAllVideosExcept(activeKey);
      if (!partVideo) return;

      if (partVideo.readyState >= 1) {
        try {
          partVideo.currentTime = 0;
        } catch (_) {}
      } else {
        // Ensure late metadata never leaves a previously scrubbed offset without losing user-gesture play()
        partVideo.addEventListener(
          "loadedmetadata",
          () => {
            if (scenes[activeIdx] === sc && partVideo.currentTime > 0.2) {
              try {
                partVideo.currentTime = 0;
              } catch (_) {}
            }
          },
          { once: true }
        );
      }

      // Always invoke play() synchronously inside the tap/scene-transition stack so browsers keep audio unlocked
      playActivePartVideo(partVideo, sc);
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

    function primeAudioSlots() {
      if (audioSlotsPrimed || isSoundMuted) return;
      audioSlotsPrimed = true;
      [curtainHoldAudio, discoContAudio].forEach((track) => {
        if (!track || !track.paused) return;
        try {
          track.muted = true;
          const p = track.play();
          if (p && typeof p.then === "function") {
            p.then(() => {
              const sc = scenes[activeIdx];
              if (track === discoContAudio && sc && sc.videoSource === "scene2") return;
              if (track === curtainHoldAudio && sc && sc.videoSource === "part2" && stage.classList.contains("is-part2-frozen")) return;
              track.pause();
              track.currentTime = 0;
              track.muted = isSoundMuted;
            }).catch(() => {
              track.muted = isSoundMuted;
            });
          } else {
            track.muted = isSoundMuted;
          }
        } catch (_) {
          track.muted = isSoundMuted;
        }
      });
    }

    function syncAudioToScene(idx) {
      const sc = scenes[idx];
      if (!sc) return;

      const partVideo = sc.videoSource ? partVideos[sc.videoSource] : null;
      if (partVideo) {
        if (curtainHoldAudio) stopTrack(curtainHoldAudio);
        if (discoContAudio) stopTrack(discoContAudio);
        if (sc.id === "part1" && awaitingFirstTapOrScrollSound && !isSoundMuted) {
          setAudioUnlockPrompt(true);
          updateSoundButtonUI(true);
          if (tapLabelEl) tapLabelEl.textContent = "Tap anywhere or scroll to begin sound";
          return;
        }
        setAudioUnlockPrompt(false);
        updateSoundButtonUI(false);
        return;
      }

      if (curtainHoldAudio) stopTrack(curtainHoldAudio);

      // Keep Jimmy Jimmy playing only on Scene 4 (Filmmaking); mute cleanly once Scene 5 (About Me) opens
      if (discoContAudio) {
        if (sc.videoSource === "scene2") {
          discoContAudio.volume = 1;
          discoContAudio.muted = isSoundMuted;
          if (!isSoundMuted && discoContAudio.paused) {
            const p = discoContAudio.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          }
        } else {
          stopTrack(discoContAudio);
        }
      }

      setAudioUnlockPrompt(false);
      updateSoundButtonUI(false);
    }

    function activateFirstSoundOnly() {
      const sc = scenes[activeIdx];
      const partVideo = getActivePartVideo();
      awaitingFirstTapOrScrollSound = false;
      isSoundMuted = false;
      primeAudioSlots();
      if (partVideo) {
        partVideo.volume = 1;
        partVideo.muted = false;
        const p = partVideo.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            setAudioUnlockPrompt(false);
            updateSoundButtonUI(false);
            if (tapLabelEl && sc && sc.prompt) tapLabelEl.textContent = sc.prompt;
          }).catch((err) => {
            if (err && err.name === "AbortError") return;
            // Some browsers do not grant unmute permission on wheel scroll before a click/key gesture
            awaitingFirstTapOrScrollSound = true;
            partVideo.muted = true;
            setAudioUnlockPrompt(true);
            updateSoundButtonUI(true);
            if (tapLabelEl) tapLabelEl.textContent = "Tap anywhere or scroll to begin sound";
            const mp = partVideo.play();
            if (mp && typeof mp.catch === "function") mp.catch(() => {});
          });
          return;
        }
      }
      setAudioUnlockPrompt(false);
      updateSoundButtonUI(false);
      if (tapLabelEl && sc && sc.prompt) tapLabelEl.textContent = sc.prompt;
    }

    function unlockAudioOnGesture(e) {
      if (e && e.target && typeof e.target.closest === "function" && e.target.closest("#toggle-sound-btn")) {
        return;
      }
      if (isSoundMuted) return;
      const sc = scenes[activeIdx];
      if (!sc) return;

      primeAudioSlots();

      const partVideo = sc.videoSource ? partVideos[sc.videoSource] : null;
      if (
        partVideo &&
        !(sc.id === "part2" && stage.classList.contains("is-part2-frozen")) &&
        (awaitingFirstTapOrScrollSound || partVideo.muted || partVideo.paused)
      ) {
        if (sc.id === "part1" && e) {
          if (e.type === "click") {
            soundTapConsumedThisEvent = true;
          } else if (e.type === "touchend") {
            touchUnlockTimestamp = performance.now();
          }
        }
        activateFirstSoundOnly();
      } else if (discoContAudio && sc.videoSource === "scene2" && discoContAudio.paused) {
        discoContAudio.muted = false;
        const p = discoContAudio.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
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

    // Part 1 loops until tapped; Part 2 freezes with disco lights + continuous beat until user taps/scrolls; Part 3 advances cleanly into Craft & continues Jimmy Jimmy
    if (partVideos.part2) {
      partVideos.part2.addEventListener("ended", () => {
        const sc = scenes[activeIdx];
        if (sc && sc.videoSource === "part2") {
          stage.classList.add("is-part2-frozen");
          if (curtainHoldAudio) {
            curtainHoldAudio.volume = 1;
            curtainHoldAudio.muted = isSoundMuted;
            if (!isSoundMuted) {
              try {
                curtainHoldAudio.currentTime = 0;
              } catch (_) {}
              const p = curtainHoldAudio.play();
              if (p && typeof p.catch === "function") p.catch(() => {});
            }
          }
        }
      });
    }
    if (partVideos.part3) {
      partVideos.part3.addEventListener("ended", () => {
        const sc = scenes[activeIdx];
        if (sc && sc.videoSource === "part3") {
          goToScene(activeIdx + 1);
        }
      });
    }

    stage.addEventListener("click", (e) => {
      if (detailBackdrop && !detailBackdrop.hidden) return;
      if (e.target.closest("a, button, [data-no-tap]")) return;
      // First tap/click on Scene 1 turns sound ON only; second tap advances to Curtain Reveal
      if (
        soundTapConsumedThisEvent ||
        (scenes[activeIdx] && scenes[activeIdx].id === "part1" && (awaitingFirstTapOrScrollSound || performance.now() - touchUnlockTimestamp < 650))
      ) {
        soundTapConsumedThisEvent = false;
        touchUnlockTimestamp = 0;
        if (awaitingFirstTapOrScrollSound) activateFirstSoundOnly();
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
        if (scenes[activeIdx] && scenes[activeIdx].id === "part1" && awaitingFirstTapOrScrollSound) {
          activateFirstSoundOnly();
          return;
        }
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
        if (e.deltaY > 0) {
          // First scroll down on Scene 1 plays sound only; second scroll advances to Curtain Reveal
          if (scenes[activeIdx] && scenes[activeIdx].id === "part1" && awaitingFirstTapOrScrollSound) {
            activateFirstSoundOnly();
            return;
          }
          nextScene();
        } else {
          prevScene();
        }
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
        const isHorizontalSwipe = Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy);
        const isVerticalSwipe = Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx);
        if (!isHorizontalSwipe && !isVerticalSwipe) return;

        // First swipe on Scene 1 activates sound only (matches desktop first-scroll behavior)
        if (
          scenes[activeIdx] &&
          scenes[activeIdx].id === "part1" &&
          (awaitingFirstTapOrScrollSound || performance.now() - touchUnlockTimestamp < 650)
        ) {
          touchUnlockTimestamp = 0;
          if (awaitingFirstTapOrScrollSound) activateFirstSoundOnly();
          return;
        }

        if (isHorizontalSwipe) {
          if (dx < 0) nextScene();
          else prevScene();
        } else {
          if (dy < 0) nextScene();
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
        activateFirstSoundOnly();
      });
    }

    window.addEventListener("touchend", unlockAudioOnGesture, { capture: true, passive: true });
    window.addEventListener("click", unlockAudioOnGesture, { capture: true, passive: true });
    window.addEventListener("keydown", unlockAudioOnGesture, { capture: true, passive: true });

    if (toggleSoundBtn) {
      toggleSoundBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const sc = scenes[activeIdx];
        const activeKey = sc ? sc.videoSource : null;
        const partVideo = getActivePartVideo();
        const isCurrentlyBlocked =
          !isSoundMuted &&
          (awaitingFirstTapOrScrollSound || (partVideo && partVideo.muted));

        if (isCurrentlyBlocked) {
          isSoundMuted = false;
        } else {
          isSoundMuted = !isSoundMuted;
        }
        awaitingFirstTapOrScrollSound = false;

        Object.keys(partVideos).forEach((key) => {
          const v = partVideos[key];
          if (v) v.muted = isSoundMuted || key !== activeKey;
        });
        if (curtainHoldAudio) {
          curtainHoldAudio.muted = isSoundMuted;
          if (isSoundMuted) {
            try {
              curtainHoldAudio.pause();
            } catch (_) {}
          }
        }
        if (discoContAudio) {
          discoContAudio.muted = isSoundMuted;
          if (isSoundMuted) {
            try {
              discoContAudio.pause();
            } catch (_) {}
          }
        }
        updateSoundButtonUI(false);
        if (!isSoundMuted) {
          primeAudioSlots();
          if (partVideo) {
            setAudioUnlockPrompt(false);
            partVideo.volume = 1;
            partVideo.muted = false;
            if (activeKey === "part2" && stage.classList.contains("is-part2-frozen") && curtainHoldAudio) {
              curtainHoldAudio.volume = 1;
              const p = curtainHoldAudio.play();
              if (p && typeof p.catch === "function") p.catch(() => {});
            } else if (partVideo.paused) {
              const p = partVideo.play();
              if (p && typeof p.catch === "function") p.catch(() => {});
            }
            if (tapLabelEl && sc && sc.prompt) tapLabelEl.textContent = sc.prompt;
          } else if (discoContAudio && activeKey === "scene2" && discoContAudio.paused) {
            discoContAudio.volume = 1;
            const p = discoContAudio.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          }
        } else {
          setAudioUnlockPrompt(false);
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
