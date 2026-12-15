(function () {
  "use strict";

  const STORAGE_KEY = "elearning_islam_tk_v2";
  const MODULES = window.MODULES || [];
  const appEl = document.getElementById("app");
  const modalRoot = document.getElementById("modalRoot");
  const globalStarsEl = document.getElementById("globalStars");
  const soundToggleBtn = document.getElementById("soundToggle");
  const soundIconEl = document.getElementById("soundIcon");
  const soundLabelEl = document.getElementById("soundLabel");

  const ICONS = {
    starFull: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#f59e0b" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"/></svg>',
    starEmpty: '<svg width="20" height="20" viewBox="0 0 24 24" fill="#cbd5e1" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"/></svg>',
    starBigFull: '<svg width="42" height="42" viewBox="0 0 24 24" fill="#f59e0b" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"/></svg>',
    starBigEmpty: '<svg width="42" height="42" viewBox="0 0 24 24" fill="#e2e8f0" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5z"/></svg>',
    volOn: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>',
    volOff: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5z"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
  };

  let store = loadStore();
  let audioCtx = null;
  let voicePlayer = null;
  let userInteracted = false;
  let suppressClickUntil = 0;
  let stepTimer = null;
  let activeDragCancel = null;
  let viewToken = 0;

  function resetTransient() {
    viewToken++;
    if (stepTimer) {
      clearTimeout(stepTimer);
      stepTimer = null;
    }
    if (activeDragCancel) {
      activeDragCancel();
      activeDragCancel = null;
    }
  }

  function loadStore() {
    const fallback = { stars: {}, muted: false };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        stars: parsed && typeof parsed.stars === "object" && parsed.stars ? parsed.stars : {},
        muted: Boolean(parsed && parsed.muted)
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  function totalStars() {
    return MODULES.reduce((sum, m) => sum + (Number(store.stars[m.id]) || 0), 0);
  }

  function updateTopbar() {
    const maxStars = MODULES.length * 3;
    globalStarsEl.innerHTML = `${ICONS.starFull}<span>${totalStars()} / ${maxStars}</span>`;
    soundToggleBtn.setAttribute("aria-pressed", String(!store.muted));
    soundIconEl.innerHTML = store.muted ? ICONS.volOff : ICONS.volOn;
    soundLabelEl.textContent = store.muted ? "Suara Mati" : "Suara Aktif";
  }

  /* Audio: Web Audio API SFX + Web Speech API Indonesian Voice */
  function playSfx(kind) {
    if (store.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const map = {
        tap: [[540, 0.05, 0.06]],
        ok: [[523, 0.08, 0.09], [659, 0.08, 0.09], [784, 0.14, 0.1]],
        retry: [[330, 0.09, 0.06], [277, 0.14, 0.06]],
        win: [[523, 0.09, 0.1], [659, 0.09, 0.1], [784, 0.09, 0.1], [1046, 0.24, 0.12]]
      };
      const seq = map[kind] || map.tap;
      let offset = audioCtx.currentTime;
      seq.forEach(([freq, dur, gainVal]) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = kind === "retry" ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, offset);
        gain.gain.setValueAtTime(gainVal, offset);
        gain.gain.exponentialRampToValueAtTime(0.001, offset + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(offset);
        osc.stop(offset + dur);
        offset += dur * 0.85;
      });
    } catch (_) {}
  }

  // Plays pre-generated neural MP3 in assets/audio/, falling back to Web Speech API only if missing
  function speakFallback(text) {
    if (store.muted || !text || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "id-ID";
      utter.rate = 0.95;
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => /^id([-_]|$)/i.test(v.lang));
      if (idVoice) utter.voice = idVoice;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  function playVoice(clipKey, fallbackText) {
    if (store.muted) return;
    stopSpeech();
    if (clipKey && typeof Audio !== "undefined") {
      try {
        voicePlayer = new Audio(`assets/audio/${clipKey}.mp3`);
        const playPromise = voicePlayer.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => speakFallback(fallbackText));
        }
        return;
      } catch (_) {}
    }
    speakFallback(fallbackText);
  }

  function stopSpeech() {
    if (voicePlayer) {
      try {
        voicePlayer.pause();
        voicePlayer.currentTime = 0;
      } catch (_) {}
      voicePlayer = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  window.addEventListener("pointerdown", () => { userInteracted = true; }, { once: true });
  window.addEventListener("keydown", () => { userInteracted = true; }, { once: true });

  soundToggleBtn.addEventListener("click", () => {
    userInteracted = true;
    store.muted = !store.muted;
    if (store.muted) stopSpeech();
    else playSfx("tap");
    saveStore();
    updateTopbar();
  });

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function starsHtml(count, big) {
    const full = big ? ICONS.starBigFull : ICONS.starFull;
    const empty = big ? ICONS.starBigEmpty : ICONS.starEmpty;
    let out = "";
    for (let i = 1; i <= 3; i++) out += i <= count ? full : empty;
    return out;
  }

  function escapeAttr(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function imgTag(src, alt) {
    return `<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" loading="eager" onerror="this.style.opacity='0.2'">`;
  }

  /* Pointer Drag + Tap helper: locks pointerId + viewToken and cancels cleanly across round transitions */
  function makeDraggable(el, canDrag, getPayload, onDropTarget) {
    el.addEventListener("pointerdown", (startEv) => {
      if (startEv.button && startEv.button !== 0) return;
      if (startEv.target.closest("[data-no-drag]")) return;
      if (activeDragCancel || !canDrag()) return;

      const dragPointerId = startEv.pointerId;
      const startToken = viewToken;
      const startX = startEv.clientX;
      const startY = startEv.clientY;
      const rect = el.getBoundingClientRect();
      let ghost = null;
      let hovered = null;

      function clearHover() {
        if (hovered) {
          hovered.classList.remove("drag-over");
          hovered = null;
        }
      }

      function cleanup() {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        el.style.opacity = "";
        clearHover();
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        if (activeDragCancel === cleanup) activeDragCancel = null;
      }

      function onMove(ev) {
        if (dragPointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== dragPointerId) return;
        if (startToken !== viewToken || !canDrag()) {
          cleanup();
          return;
        }
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!ghost && Math.hypot(dx, dy) > 8) {
          ghost = el.cloneNode(true);
          ghost.classList.add("drag-ghost");
          ghost.style.width = `${rect.width}px`;
          document.body.appendChild(ghost);
          el.style.opacity = "0.4";
        }
        if (!ghost) return;
        ev.preventDefault();
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;

        const under = document.elementsFromPoint(ev.clientX, ev.clientY);
        const dropZone = under.map((n) => n.closest && n.closest("[data-drop]")).find(Boolean);
        if (dropZone !== hovered) {
          clearHover();
          if (dropZone) {
            hovered = dropZone;
            hovered.classList.add("drag-over");
          }
        }
      }

      function onUp(ev) {
        if (dragPointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== dragPointerId) return;
        const hadGhost = Boolean(ghost);
        const target = hovered;
        cleanup();

        if (hadGhost) {
          suppressClickUntil = Date.now() + 260;
          if (target && ev.type !== "pointercancel" && startToken === viewToken && canDrag()) {
            onDropTarget(target.dataset.drop, getPayload(), target, el);
          }
        }
      }

      activeDragCancel = cleanup;
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  }

  /* Home Screen */
  function renderHome() {
    resetTransient();
    closeModal();
    stopSpeech();
    const earned = totalStars();
    const maxStars = MODULES.length * 3;
    const tipText = earned === 0
      ? "Pilih salah satu topik, buka Kenali Dulu untuk belajar dengan suara, lalu kumpulkan bintangnya!"
      : earned === maxStars
      ? "Alhamdulillah, semua 12 bintang sudah terkumpul! Kamu tetap bisa bermain lagi kapan saja."
      : `Sudah terkumpul ${earned} dari ${maxStars} bintang. Yuk lanjutkan petualangan belajarnya!`;

    appEl.innerHTML = `
      <div class="screen-enter">
        <section class="hero" aria-labelledby="heroTitle">
          <div>
            <h1 id="heroTitle">Belajar Ibadah & Akhlak Sambil Bermain</h1>
            <p>Kenali waktu sholat, gerakan sholat, urutan wudhu, dan perilaku anak sholeh bersama Ahmad dan Aisyah.</p>
            <div class="hero-tip">${ICONS.starFull}<span>${tipText}</span></div>
          </div>
          <div class="hero-art">
            ${imgTag("assets/mascots/hero-kids.jpg", "Ahmad dan Aisyah menyapa ceria")}
          </div>
        </section>

        <h2 class="section-heading">Pilih Topik Belajar</h2>
        <div class="module-grid">
          ${MODULES.map((m) => {
            const s = Number(store.stars[m.id]) || 0;
            return `
              <article class="module-card" data-theme="${m.theme}">
                <div class="module-top">
                  <div class="module-thumb">${imgTag(m.cover, m.title)}</div>
                  <div>
                    <div class="module-meta">
                      <span class="topic-tag">${m.badge}</span>
                      <span class="stars-row" aria-label="${s} dari 3 bintang">${starsHtml(s, false)}</span>
                    </div>
                    <h3>${m.title}</h3>
                    <p>${m.subtitle}</p>
                  </div>
                </div>
                <div class="module-actions">
                  <a class="btn btn-secondary" href="#${m.id}">${ICONS.book}<span>Kenali Dulu</span></a>
                  <a class="btn btn-primary" href="#${m.id}/play">${ICONS.play}<span>Ayo Bermain</span></a>
                </div>
              </article>
            `;
          }).join("")}
        </div>

        <footer class="home-footer">
          <span>Ketuk atau geser kartu untuk bermain di HP, tablet, maupun laptop.</span>
          ${earned > 0 ? '<button type="button" class="reset-link" id="resetStarsBtn">Atur Ulang Bintang</button>' : ""}
        </footer>
      </div>
    `;

    const resetBtn = document.getElementById("resetStarsBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        playSfx("tap");
        openConfirmResetModal();
      });
    }
  }

  /* Module Header Bar */
  function moduleHeaderHtml(mod, mode) {
    return `
      <div class="mod-bar">
        <a href="#menu" class="icon-btn">${ICONS.back}<span>Menu Utama</span></a>
        <div class="mode-tabs" role="tablist" aria-label="Pilih mode belajar atau bermain">
          <button type="button" class="mode-tab ${mode === "learn" ? "active" : ""}" data-nav="#${mod.id}" role="tab" aria-selected="${mode === "learn"}">Kenali Dulu</button>
          <button type="button" class="mode-tab ${mode === "play" ? "active" : ""}" data-nav="#${mod.id}/play" role="tab" aria-selected="${mode === "play"}">Ayo Bermain</button>
        </div>
      </div>
    `;
  }

  function bindModeTabs() {
    appEl.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSfx("tap");
        location.hash = btn.dataset.nav;
      });
    });
  }

  /* Learn Mode (Flashcard Carousel) */
  function renderLearn(mod, startIdx) {
    resetTransient();
    closeModal();
    let idx = Math.max(0, Math.min(startIdx || 0, mod.items.length - 1));

    function draw() {
      const item = mod.items[idx];
      const isLast = idx === mod.items.length - 1;

      let extraBadge = "";
      if (mod.id === "rakaat") {
        const dots = Array.from({ length: item.answer }, () => '<span class="rakaat-dot"></span>').join("");
        extraBadge = `<div class="rakaat-dots" aria-label="${item.answer} rakaat">${dots}<span>${item.answer} Rakaat</span></div>`;
      } else if (mod.id === "akhlak") {
        extraBadge = item.answer === "good"
          ? '<div class="akhlak-pill good">Akhlak Terpuji (Yuk Kita Tiru)</div>'
          : '<div class="akhlak-pill bad">Perilaku Tidak Baik (Hindari Ya)</div>';
      }

      appEl.innerHTML = `
        <div class="screen-enter">
          ${moduleHeaderHtml(mod, "learn")}
          <section class="learn-card" aria-live="polite">
            <div class="step-counter">${mod.title} &bull; Bagian ${idx + 1} dari ${mod.items.length}</div>
            <div class="learn-visual">${imgTag(item.img, item.title)}</div>
            ${extraBadge}
            <h2>${item.title}</h2>
            <p class="learn-desc">${item.desc}</p>
            <button type="button" class="mini-speak-btn" id="speakCardBtn">${ICONS.volOn}<span>Dengarkan Suara</span></button>

            <div class="learn-nav">
              <button type="button" class="btn btn-secondary" id="prevLearnBtn" ${idx === 0 ? "disabled style='opacity:.45;cursor:default'" : ""}>Sebelumnya</button>
              ${isLast
                ? `<button type="button" class="btn btn-primary" id="goPlayBtn">${ICONS.play}<span>Yuk Coba Bermain!</span></button>`
                : `<button type="button" class="btn btn-primary" id="nextLearnBtn">Selanjutnya</button>`}
            </div>

            <div class="learn-dots" aria-label="Pilih urutan materi">
              ${mod.items.map((_, i) => `<button type="button" class="learn-dot ${i === idx ? "active" : ""}" data-dot="${i}" aria-label="Bagian ${i + 1}"></button>`).join("")}
            </div>
          </section>
        </div>
      `;

      bindModeTabs();
      document.getElementById("speakCardBtn").addEventListener("click", () => {
        userInteracted = true;
        playVoice(`learn-${mod.id}-${item.id}`, `${item.title}. ${item.desc}`);
      });

      const prevBtn = document.getElementById("prevLearnBtn");
      if (prevBtn && idx > 0) {
        prevBtn.addEventListener("click", () => {
          playSfx("tap");
          idx--;
          draw();
        });
      }

      const nextBtn = document.getElementById("nextLearnBtn");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          playSfx("tap");
          idx++;
          draw();
        });
      }

      const goPlayBtn = document.getElementById("goPlayBtn");
      if (goPlayBtn) {
        goPlayBtn.addEventListener("click", () => {
          playSfx("tap");
          location.hash = `#${mod.id}/play`;
        });
      }

      appEl.querySelectorAll("[data-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          playSfx("tap");
          idx = Number(dot.dataset.dot);
          draw();
        });
      });

      if (userInteracted) playVoice(`learn-${mod.id}-${item.id}`, `${item.title}. ${item.desc}`);
    }

    draw();
  }

  /* Play Mode Router */
  function renderPlay(mod) {
    resetTransient();
    closeModal();
    stopSpeech();
    if (mod.type === "sequence") renderSequenceGame(mod);
    else renderBucketGame(mod);
  }

  /* Game Type 1: Guided Step-by-Step Sequence (Sholat 11 steps & Wudhu 8 steps) */
  function renderSequenceGame(mod) {
    let stepIdx = 0;
    let mistakes = 0;
    let locked = false;

    function buildChoices(targetItem) {
      const pool = shuffle(mod.items.filter((it) => it.kind !== targetItem.kind));
      const pickedKinds = new Set([targetItem.kind]);
      const distractors = [];
      for (const candidate of pool) {
        if (!pickedKinds.has(candidate.kind)) {
          pickedKinds.add(candidate.kind);
          distractors.push(candidate);
          if (distractors.length === 3) break;
        }
      }
      return shuffle([targetItem, ...distractors]);
    }

    function drawStep(feedbackMsg, feedbackTone) {
      resetTransient();
      const roundToken = viewToken;
      const target = mod.items[stepIdx];
      const choices = buildChoices(target);
      const pct = Math.round((stepIdx / mod.items.length) * 100);
      const prevHint = stepIdx === 0
        ? "Pilih gerakan paling pertama untuk memulai"
        : `Setelah "${mod.items[stepIdx - 1].title}", gerakan apa berikutnya?`;

      appEl.innerHTML = `
        <div class="screen-enter">
          ${moduleHeaderHtml(mod, "play")}
          <section class="game-shell">
            <div class="game-top">
              <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${pct}%"></div></div>
              <span class="progress-label">Langkah ${stepIdx + 1} / ${mod.items.length}</span>
            </div>

            <div class="seq-strip" id="seqStrip">
              ${mod.items.map((it, i) => {
                const cls = i < stepIdx ? "done" : i === stepIdx ? "current" : "";
                const label = i < stepIdx ? `${ICONS.check}<span>${i + 1}. ${it.title}</span>` : `<span>Urutan ${i + 1}</span>`;
                return `<div class="seq-chip ${cls}">${label}</div>`;
              }).join("")}
            </div>

            <div class="target-slot" data-drop="slot" id="seqTargetSlot">
              <div class="target-slot-num">Urutan ke-${stepIdx + 1}</div>
              <div class="target-slot-hint">${prevHint}</div>
            </div>

            <div class="choices-grid">
              ${choices.map((c) => `
                <button type="button" class="choice-card" data-kind="${c.kind}" data-title="${c.title}">
                  ${imgTag(c.img, c.title)}
                  <span class="choice-title">${c.title}</span>
                </button>
              `).join("")}
            </div>

            <div class="feedback-bar ${feedbackTone || ""}" id="feedbackBar" aria-live="polite">
              ${feedbackMsg || "Ketuk kartu gerakan yang benar, atau geser ke kotak Urutan di atas!"}
            </div>
          </section>
        </div>
      `;

      bindModeTabs();

      const currentChip = appEl.querySelector(".seq-chip.current");
      if (currentChip && currentChip.scrollIntoView) {
        currentChip.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }

      function evaluateChoice(chosenKind, cardEl) {
        if (locked || roundToken !== viewToken) return;
        userInteracted = true;
        const bar = document.getElementById("feedbackBar");
        const slot = document.getElementById("seqTargetSlot");

        if (chosenKind === target.kind) {
          locked = true;
          if (activeDragCancel) activeDragCancel();
          playSfx("ok");
          slot.classList.add("pop-ok");
          slot.style.borderColor = "#22c55e";
          slot.style.background = "#dcfce7";
          slot.innerHTML = `<div class="target-slot-num" style="color:#15803d">MasyaAllah, Benar!</div><div class="target-slot-hint" style="color:#166534;font-weight:800">${target.title}</div>`;
          bar.className = "feedback-bar ok";
          bar.textContent = `Alhamdulillah tepat: ${target.title}!`;
          playVoice(`fb-${mod.id}-${target.id}`, `Benar! ${target.title}.`);

          stepTimer = setTimeout(() => {
            if (roundToken !== viewToken) return;
            stepIdx++;
            locked = false;
            if (stepIdx >= mod.items.length) finishGame(mod, mistakes);
            else drawStep("Lanjut ke urutan berikutnya ya!", "");
          }, 1150);
        } else {
          mistakes++;
          playSfx("retry");
          if (cardEl) {
            cardEl.classList.remove("shake");
            void cardEl.offsetWidth;
            cardEl.classList.add("shake");
          }
          bar.className = "feedback-bar retry";
          bar.textContent = "Belum tepat, yuk coba pilih gerakan lainnya ya!";
          playVoice("retry", "Belum tepat, coba lihat lagi ya.");
        }
      }

      appEl.querySelectorAll(".choice-card").forEach((card) => {
        card.addEventListener("click", () => {
          if (Date.now() < suppressClickUntil) return;
          evaluateChoice(card.dataset.kind, card);
        });
        makeDraggable(card, () => !locked && roundToken === viewToken, () => card.dataset.kind, (_dropId, chosenKind, _zone, srcEl) => {
          evaluateChoice(chosenKind, srcEl);
        });
      });
    }

    drawStep();
    if (userInteracted) playVoice(`intro-${mod.id}`, `Mari susun ${mod.title} mulai dari urutan pertama.`);
  }

  /* Game Type 2: Bucket Matching & Sorting (Rakaat 5 items & Akhlak 8 items) */
  function renderBucketGame(mod) {
    const queue = shuffle(mod.items);
    let idx = 0;
    let mistakes = 0;
    let locked = false;

    function drawRound() {
      resetTransient();
      const roundToken = viewToken;
      const item = queue[idx];
      const pct = Math.round((idx / queue.length) * 100);
      const promptText = mod.id === "rakaat"
        ? "Berapa jumlah rakaat sholat ini? Geser kartu atau ketuk kotaknya!"
        : "Termasuk perbuatan manakah ini? Geser kartu atau ketuk kantongnya!";

      appEl.innerHTML = `
        <div class="screen-enter">
          ${moduleHeaderHtml(mod, "play")}
          <section class="game-shell">
            <div class="game-top">
              <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width:${pct}%"></div></div>
              <span class="progress-label">Soal ${idx + 1} / ${queue.length}</span>
            </div>

            <p class="game-prompt">${promptText}</p>

            <div class="stage-card-wrap">
              <div class="stage-card" id="stageCard">
                ${imgTag(item.img, item.title)}
                <h3>${item.title}</h3>
                <button type="button" class="mini-speak-btn" id="replayPromptBtn" data-no-drag="1">
                  ${ICONS.volOn}<span>Dengarkan</span>
                </button>
              </div>
            </div>

            <div class="buckets-grid">
              ${mod.buckets.map((b) => {
                const dots = b.dots
                  ? `<span class="bucket-dots" aria-hidden="true">${Array.from({ length: b.dots }, () => '<span class="rakaat-dot"></span>').join("")}</span>`
                  : "";
                const sub = b.sub ? `<span class="bucket-sub">${b.sub}</span>` : "";
                return `
                  <button type="button" class="bucket-btn" data-drop="${b.value}" data-tone="${b.tone || ""}">
                    ${dots}
                    <span class="bucket-label">${b.label}</span>
                    ${sub}
                  </button>
                `;
              }).join("")}
            </div>

            <div class="feedback-bar" id="feedbackBar" aria-live="polite">
              Geser kartu di atas ke kotak jawaban, atau langsung ketuk kotaknya.
            </div>
          </section>
        </div>
      `;

      bindModeTabs();

      const stageCard = document.getElementById("stageCard");
      document.getElementById("replayPromptBtn").addEventListener("click", (e) => {
        e.stopPropagation();
        userInteracted = true;
        playVoice(`play-${mod.id}-${item.id}`, item.voice || item.title);
      });

      function evaluateBucket(chosenVal, bucketEl) {
        if (locked || roundToken !== viewToken) return;
        userInteracted = true;
        const bar = document.getElementById("feedbackBar");

        if (String(chosenVal) === String(item.answer)) {
          locked = true;
          if (activeDragCancel) activeDragCancel();
          playSfx("ok");
          if (bucketEl) bucketEl.classList.add("pop-ok");
          stageCard.classList.add("pop-ok");
          const msg = item.feedback || `MasyaAllah benar! ${item.title} itu ${item.answer} rakaat.`;
          const fbKey = mod.id === "rakaat" ? `fb-rakaat-${item.answer}` : `fb-${mod.id}-${item.id}`;
          bar.className = "feedback-bar ok";
          bar.textContent = msg;
          playVoice(fbKey, msg);

          stepTimer = setTimeout(() => {
            if (roundToken !== viewToken) return;
            idx++;
            locked = false;
            if (idx >= queue.length) finishGame(mod, mistakes);
            else drawRound();
          }, item.feedback ? 2100 : 1350);
        } else {
          mistakes++;
          playSfx("retry");
          const shakeTarget = bucketEl || stageCard;
          shakeTarget.classList.remove("shake");
          void shakeTarget.offsetWidth;
          shakeTarget.classList.add("shake");
          bar.className = "feedback-bar retry";
          bar.textContent = "Hmm, belum tepat. Yuk coba pilih kotak yang satunya ya!";
          playVoice("retry", "Belum tepat, yuk coba lagi ya.");
        }
      }

      appEl.querySelectorAll(".bucket-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (Date.now() < suppressClickUntil) return;
          evaluateBucket(btn.dataset.drop, btn);
        });
      });

      makeDraggable(stageCard, () => !locked && roundToken === viewToken, () => item.id, (dropVal, _payload, zoneEl) => {
        evaluateBucket(dropVal, zoneEl);
      });

      if (userInteracted) playVoice(`play-${mod.id}-${item.id}`, item.voice || item.title);
    }

    drawRound();
  }

  /* End-of-Game Celebration & Reset Modals */
  function finishGame(mod, mistakes) {
    resetTransient();
    const earned = mistakes <= 1 ? 3 : mistakes <= 3 ? 2 : 1;
    const prev = Number(store.stars[mod.id]) || 0;
    if (earned > prev) {
      store.stars[mod.id] = earned;
      saveStore();
      updateTopbar();
    }

    playSfx("win");
    const praise = earned === 3
      ? "MasyaAllah, Hebat Sekali! Kamu meraih 3 bintang penuh!"
      : earned === 2
      ? "Alhamdulillah, Pintar! Kamu meraih 2 bintang. Yuk main lagi kalau ingin 3 bintang!"
      : "Alhamdulillah, Selesai! Kamu mendapat 1 bintang karena sudah berusaha sampai tuntas!";

    const extra = mod.outroNote ? ` ${mod.outroNote}` : "";
    const winKey = mod.id === "wudhu" && earned === 3 ? "win-wudhu" : `win-${earned}`;
    playVoice(winKey, `${praise}${extra}`);

    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="activeModal">
        <div class="modal-card pop-ok" role="dialog" aria-modal="true" aria-labelledby="winModalTitle">
          <div class="modal-art">${imgTag("assets/mascots/hero-kids.jpg", "Ahmad dan Aisyah ikut gembira")}</div>
          <div class="modal-stars" aria-label="Mendapat ${earned} dari 3 bintang">${starsHtml(earned, true)}</div>
          <h2 id="winModalTitle">Alhamdulillah, Berhasil!</h2>
          <p>${praise}${extra ? `<br><strong>${mod.outroNote}</strong>` : ""}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="playAgainBtn">Main Lagi</button>
            <button type="button" class="btn btn-primary" id="backHomeModalBtn">Menu Utama</button>
          </div>
        </div>
      </div>
    `;

    const homeBtn = document.getElementById("backHomeModalBtn");
    const replayBtn = document.getElementById("playAgainBtn");
    homeBtn.focus();

    replayBtn.addEventListener("click", () => {
      playSfx("tap");
      closeModal();
      renderPlay(mod);
    });

    homeBtn.addEventListener("click", () => {
      playSfx("tap");
      closeModal();
      location.hash = "#menu";
    });
  }

  function openConfirmResetModal() {
    modalRoot.innerHTML = `
      <div class="modal-backdrop" id="activeModal">
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="resetModalTitle">
          <h2 id="resetModalTitle">Atur Ulang Bintang?</h2>
          <p>Semua bintang yang sudah dikumpulkan akan kembali ke nol supaya bisa dimainkan dari awal.</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-secondary" id="cancelResetBtn">Batal</button>
            <button type="button" class="btn btn-primary" id="confirmResetBtn">Ya, Atur Ulang</button>
          </div>
        </div>
      </div>
    `;
    const cancelBtn = document.getElementById("cancelResetBtn");
    cancelBtn.focus();
    cancelBtn.addEventListener("click", () => {
      playSfx("tap");
      closeModal();
    });
    document.getElementById("confirmResetBtn").addEventListener("click", () => {
      store.stars = {};
      saveStore();
      updateTopbar();
      playSfx("tap");
      closeModal();
      renderHome();
    });
  }

  function closeModal() {
    modalRoot.innerHTML = "";
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalRoot.innerHTML) {
      closeModal();
    }
  });

  /* Hash Router */
  function route() {
    const raw = (location.hash || "#menu").replace(/^#\/?/, "");
    if (!raw || raw === "menu") {
      renderHome();
      return;
    }
    const [modId, sub] = raw.split("/");
    const mod = MODULES.find((m) => m.id === modId);
    if (!mod) {
      renderHome();
      return;
    }
    if (sub === "play") renderPlay(mod);
    else renderLearn(mod, 0);
  }

  window.addEventListener("hashchange", route);
  updateTopbar();
  route();
})();
