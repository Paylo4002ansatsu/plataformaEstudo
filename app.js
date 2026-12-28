(function () {
  const DATA = window.PCTO_DATA;
  const STORAGE_KEY = "pcto_80_20_state_v1";

  const defaultState = {
    theme: "light",
    topicStatus: {},
    sessionDone: {},
    weekStats: {},
    watchedVideos: {},
    customVideos: [],
    customFlashcards: [],
    fcStatus: {},
    discDraft: "",
    simulados: [],
    errors: []
  };

  let state = loadState();
  let activeView = "dashboard";
  let activeSubjectId = DATA.subjects[0].id;
  let schedulePhaseFilter = "all";
  let videoSubjectFilter = "all";
  let fcSubjectFilter = "all";
  let fcIndex = 0;
  let fcDeckOrder = null;
  let activeTimerPhase = 0;
  let timerSeconds = DATA.timerPhases[0].minutes * 60;
  let timerInterval = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return { ...structuredClone(defaultState), ...parsed };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      toast("Não foi possível salvar no navegador.");
    }
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSubject(id) {
    return DATA.subjects.find((s) => s.id === id) || DATA.subjects[0];
  }

  function getAllTopics() {
    return DATA.subjects.flatMap((s) =>
      s.topics.map((t) => ({ ...t, subjectId: s.id, subjectName: s.short }))
    );
  }

  function getAllFlashcards() {
    return [...DATA.flashcards, ...state.customFlashcards];
  }

  function getAllVideos() {
    return [...state.customVideos, ...DATA.videos];
  }

  function toast(msg) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function extractYouTubeId(url) {
    try {
      const u = new URL(url);
      if (u.hostname.includes("youtu.be")) {
        const id = u.pathname.replace("/", "").slice(0, 11);
        return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
      }
      if (u.hostname.includes("youtube.com")) {
        const v = u.searchParams.get("v");
        if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
        const m = u.pathname.match(/\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/);
        if (m) return m[1];
      }
    } catch {
      return null;
    }
    return null;
  }

  function applyTheme() {
    if (state.theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = state.theme === "dark" ? "Claro" : "Escuro";
  }

  function updateCountdown() {
    const chip = document.getElementById("countdown-chip");
    const target = new Date(DATA.exam.targetDate + "T08:00:00-03:00");
    const diffMs = target.getTime() - Date.now();
    const days = Math.ceil(diffMs / 86400000);
    if (days > 0) {
      chip.textContent = `Faltam ${days} dias (18/04/2027)`;
    } else if (days === 0) {
      chip.textContent = "Dia de prova (18/04/2027)";
    } else {
      chip.textContent = "Prova 18/04/2027 encerrada";
    }
  }

  function switchView(view) {
    activeView = view;
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === "view-" + view);
    });
    document.querySelectorAll("#sidebar-nav .nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === view);
    });
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-overlay").classList.remove("open");
    if (view === "dashboard") renderDashboard();
    if (view === "disciplinas") renderSubjects();
    if (view === "cronograma") renderSchedule();
    if (view === "videos") renderVideos();
    if (view === "flashcards") renderFlashcard();
    if (view === "simulados") renderSimulados();
  }

  function computeMetrics() {
    const totalSessions = DATA.schedule.length * 4;
    let doneSessions = 0;
    const subjectDoneHours = {};
    DATA.subjects.forEach((s) => (subjectDoneHours[s.id] = 0));

    DATA.schedule.forEach((w) => {
      w.sessions.forEach((sid, idx) => {
        if (state.sessionDone[`${w.week}-${idx}`]) {
          doneSessions += 1;
          subjectDoneHours[sid] = (subjectDoneHours[sid] || 0) + 2;
        }
      });
    });

    const topics = getAllTopics();
    let mastered = 0;
    let studying = 0;
    let reviewTopics = 0;
    topics.forEach((t) => {
      const st = state.topicStatus[t.id] || "pendente";
      if (st === "dominado") mastered += 1;
      if (st === "estudando") studying += 1;
      if (st === "revisar") reviewTopics += 1;
    });

    let totalQ = 0;
    let totalHits = 0;
    Object.values(state.weekStats).forEach((ws) => {
      totalQ += Number(ws.q) || 0;
      totalHits += Number(ws.a) || 0;
    });
    state.simulados.forEach((s) => {
      totalQ += Number(s.total) || 0;
      totalHits += Number(s.hits) || 0;
    });

    const reviewCards = getAllFlashcards().filter(
      (c) => state.fcStatus[c.id] === "revisar"
    ).length;

    const doneHours = doneSessions * 2;
    const pct = Math.round((doneSessions / totalSessions) * 100);

    return {
      totalSessions,
      doneSessions,
      doneHours,
      pct,
      subjectDoneHours,
      totalTopics: topics.length,
      mastered,
      studying,
      reviewTopics,
      reviewCards,
      totalReviews: reviewTopics + reviewCards,
      totalQ,
      totalHits,
      accuracy: totalQ > 0 ? Math.round((totalHits / totalQ) * 100) : null
    };
  }

  function updateSidebarStats(metrics) {
    document.getElementById("sidebar-pct").textContent = metrics.pct + "%";
    document.getElementById("sidebar-bar").style.width = metrics.pct + "%";
    document.getElementById("sidebar-hours").textContent =
      `${metrics.doneHours}h de ${DATA.exam.totalHours}h concluídas`;
    const pill = document.getElementById("nav-review-pill");
    pill.textContent = metrics.reviewTopics;
    pill.classList.toggle("alert", metrics.reviewTopics > 0);
  }

  function renderDashboard() {
    const m = computeMetrics();
    updateSidebarStats(m);

    document.getElementById("kpi-hours").textContent = `${m.doneHours}h`;
    document.getElementById("kpi-hours-meta").textContent =
      `${m.doneSessions} de ${m.totalSessions} sessões (${m.pct}%)`;
    document.getElementById("kpi-topics").textContent =
      `${m.mastered}/${m.totalTopics}`;
    document.getElementById("kpi-topics-meta").textContent =
      `${m.studying} em estudo • ${m.reviewTopics} p/ revisar`;
    document.getElementById("kpi-accuracy").textContent =
      m.accuracy !== null ? `${m.accuracy}%` : "—";
    document.getElementById("kpi-accuracy-meta").textContent =
      m.totalQ > 0 ? `${m.totalHits}/${m.totalQ} questões` : "Sem questões registradas";
    document.getElementById("kpi-reviews").textContent = m.totalReviews;
    document.getElementById("kpi-reviews-meta").textContent =
      `${m.reviewTopics} tópicos • ${m.reviewCards} flashcards`;

    const maxH = Math.max(...DATA.subjects.map((s) => s.hours));
    const chartEl = document.getElementById("subject-bar-chart");
    chartEl.innerHTML = DATA.subjects
      .map((s) => {
        const w = Math.round((s.hours / maxH) * 100);
        const done = m.subjectDoneHours[s.id] || 0;
        return `
          <div class="bar-row" data-open-subject="${s.id}">
            <div class="bar-label">${esc(s.short)} <span>(${esc(s.questions)})</span></div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${w}%;background:${s.color};"></div>
            </div>
            <div class="bar-val">${done}/${s.hours}h</div>
          </div>`;
      })
      .join("");

    chartEl.querySelectorAll("[data-open-subject]").forEach((row) => {
      row.addEventListener("click", () => {
        activeSubjectId = row.dataset.openSubject;
        switchView("disciplinas");
      });
    });

    const msEl = document.getElementById("milestones-list");
    msEl.innerHTML = DATA.milestones
      .map(
        (ms) => `
        <div class="milestone-item ${ms.type}">
          <span class="milestone-date">${esc(ms.date)}</span>
          <div class="milestone-info">
            <strong>${esc(ms.title)}</strong>
            <span>${esc(ms.desc)}</span>
          </div>
        </div>`
      )
      .join("");

    const qEl = document.getElementById("review-queue");
    const items = getAllTopics().filter(
      (t) => state.topicStatus[t.id] === "revisar"
    );
    if (items.length === 0) {
      qEl.innerHTML = `<div class="info-note" style="margin:0;">Nenhum tópico marcado para revisão ainda. Use o seletor de status no Guia 80/20 para montar sua fila.</div>`;
    } else {
      qEl.innerHTML = items
        .map(
          (t) => `
          <div class="review-item">
            <div>
              <strong style="display:block;font-size:13px;">${esc(t.title)}</strong>
              <span class="badge badge-amber">${esc(t.subjectName)}</span>
            </div>
            <button class="btn btn-sm" data-goto-subj="${t.subjectId}" type="button">Abrir</button>
          </div>`
        )
        .join("");
      qEl.querySelectorAll("[data-goto-subj]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeSubjectId = btn.dataset.gotoSubj;
          switchView("disciplinas");
        });
      });
    }
  }

  function renderTimer() {
    const phasesEl = document.getElementById("timer-phases");
    phasesEl.innerHTML = DATA.timerPhases
      .map(
        (p, i) => `
        <button class="timer-phase-btn ${i === activeTimerPhase ? "active" : ""}" data-tphase="${i}" type="button">
          <strong>${esc(p.label)}</strong>
          ${p.minutes} min
        </button>`
      )
      .join("");

    phasesEl.querySelectorAll("[data-tphase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pauseTimer();
        activeTimerPhase = Number(btn.dataset.tphase);
        timerSeconds = DATA.timerPhases[activeTimerPhase].minutes * 60;
        renderTimer();
      });
    });

    const mm = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const ss = String(timerSeconds % 60).padStart(2, "0");
    document.getElementById("timer-display").textContent = `${mm}:${ss}`;
    document.getElementById("timer-desc").textContent =
      DATA.timerPhases[activeTimerPhase].desc;
  }

  function startTimer() {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds -= 1;
        const mm = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
        const ss = String(timerSeconds % 60).padStart(2, "0");
        document.getElementById("timer-display").textContent = `${mm}:${ss}`;
      } else {
        pauseTimer();
        toast(`${DATA.timerPhases[activeTimerPhase].label} concluído!`);
      }
    }, 1000);
  }

  function pauseTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function resetTimer() {
    pauseTimer();
    timerSeconds = DATA.timerPhases[activeTimerPhase].minutes * 60;
    renderTimer();
  }

  function renderSubjects() {
    const m = computeMetrics();
    updateSidebarStats(m);

    const listEl = document.getElementById("subject-list");
    listEl.innerHTML = DATA.subjects
      .map((s) => {
        const done = s.topics.filter(
          (t) => state.topicStatus[t.id] === "dominado"
        ).length;
        const badgeCls =
          s.priority === "Alta"
            ? "badge-red"
            : s.priority === "Média"
            ? "badge-amber"
            : "badge-neutral";
        return `
          <button class="subject-tab ${s.id === activeSubjectId ? "active" : ""}" data-sid="${s.id}" type="button">
            <div class="subject-tab-top">
              <span>${esc(s.short)}</span>
              <span class="badge ${badgeCls}">${esc(s.priority)}</span>
            </div>
            <div class="subject-tab-meta">
              <span>${s.hours}h • ${esc(s.questions)}</span>
              <span>${done}/${s.topics.length} ok</span>
            </div>
          </button>`;
      })
      .join("");

    listEl.querySelectorAll("[data-sid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSubjectId = btn.dataset.sid;
        renderSubjects();
      });
    });

    const subj = getSubject(activeSubjectId);
    const doneHours = m.subjectDoneHours[subj.id] || 0;
    const detailEl = document.getElementById("subject-detail");

    detailEl.innerHTML = `
      <div class="subject-detail-header">
        <div>
          <h3>${esc(subj.name)}</h3>
          <div class="subject-meta-strip">
            <span class="badge badge-primary">Prioridade: ${esc(subj.priority)}</span>
            <span class="badge badge-teal">${doneHours}h / ${subj.hours}h feitas</span>
            <span class="badge badge-neutral">${esc(subj.questions)}</span>
          </div>
        </div>
        <button class="btn btn-sm" id="jump-subj-videos" type="button">Ver videoaulas</button>
      </div>
      <div class="strategy-callout"><strong>Estratégia 80/20:</strong> ${esc(subj.strategy)}</div>
      <div class="mnemonic-callout"><strong>Mnemônico / Regra de bolso:</strong> ${esc(subj.mnemonic)}</div>
      <div class="trap-callout"><strong>Pegadinha frequente:</strong> ${esc(subj.trap)}</div>
      ${subj.topics
        .map((t) => {
          const st = state.topicStatus[t.id] || "pendente";
          return `
            <div class="topic-card status-${esc(st)}">
              <div class="topic-head">
                <div class="topic-title">${esc(t.title)}</div>
                <div class="topic-controls">
                  <select class="select-control" data-topic-status="${t.id}">
                    <option value="pendente" ${st === "pendente" ? "selected" : ""}>Não iniciado</option>
                    <option value="estudando" ${st === "estudando" ? "selected" : ""}>Estudando</option>
                    <option value="revisar" ${st === "revisar" ? "selected" : ""}>Revisar</option>
                    <option value="dominado" ${st === "dominado" ? "selected" : ""}>Dominado</option>
                  </select>
                </div>
              </div>
              <div class="topic-body">${t.body}</div>
              <div class="topic-trap"><strong>Atenção:</strong> ${esc(t.trap)}</div>
              <div class="topic-gran"><strong>Ação prática:</strong> ${esc(t.tip)}</div>
            </div>`;
        })
        .join("")}`;

    detailEl.querySelector("#jump-subj-videos").addEventListener("click", () => {
      videoSubjectFilter = subj.id;
      switchView("videos");
    });

    detailEl.querySelectorAll("[data-topic-status]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const id = sel.dataset.topicStatus;
        if (sel.value === "pendente") {
          delete state.topicStatus[id];
        } else {
          state.topicStatus[id] = sel.value;
        }
        saveState();
        renderSubjects();
        toast("Status do tópico atualizado.");
      });
    });
  }

  function renderSchedule() {
    const m = computeMetrics();
    updateSidebarStats(m);

    const phaseCardsEl = document.getElementById("phase-cards");
    phaseCardsEl.innerHTML = DATA.phases
      .map((ph) => {
        const weeks = DATA.schedule.filter((w) => w.phase === ph.id);
        let done = 0;
        weeks.forEach((w) => {
          w.sessions.forEach((_, idx) => {
            if (state.sessionDone[`${w.week}-${idx}`]) done += 1;
          });
        });
        const total = weeks.length * 4;
        const pct = Math.round((done / total) * 100);
        return `
          <div class="phase-card">
            <div class="phase-period">${esc(ph.period)}</div>
            <h4>${esc(ph.title)}</h4>
            <p>${esc(ph.desc)}</p>
            <div class="progress-track light"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div class="kpi-meta" style="margin-top:6px;">${done}/${total} sessões (${pct}%)</div>
          </div>`;
      })
      .join("");

    const filtersEl = document.getElementById("schedule-filters");
    const filterOpts = [
      { id: "all", label: "Todas" },
      { id: "1", label: "Fase 1" },
      { id: "2", label: "Fase 2" },
      { id: "3", label: "Fase 3" },
      { id: "4", label: "Fase 4" }
    ];
    filtersEl.innerHTML = filterOpts
      .map(
        (f) =>
          `<button class="pill-btn ${schedulePhaseFilter === f.id ? "active" : ""}" data-pfilter="${f.id}" type="button">${f.label}</button>`
      )
      .join("");
    filtersEl.querySelectorAll("[data-pfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        schedulePhaseFilter = btn.dataset.pfilter;
        renderSchedule();
      });
    });

    const pendingOnly = document.getElementById("schedule-pending-only").checked;
    const tbody = document.getElementById("schedule-tbody");
    const rows = DATA.schedule.filter((w) => {
      if (schedulePhaseFilter !== "all" && String(w.phase) !== schedulePhaseFilter) {
        return false;
      }
      if (pendingOnly) {
        const allDone = w.sessions.every((_, i) => state.sessionDone[`${w.week}-${i}`]);
        if (allDone) return false;
      }
      return true;
    });

    tbody.innerHTML = rows
      .map((w) => {
        const doneCount = w.sessions.filter(
          (_, i) => state.sessionDone[`${w.week}-${i}`]
        ).length;
        const ws = state.weekStats[w.week] || { q: "", a: "" };
        const statusBadge =
          doneCount === 4
            ? `<span class="badge badge-green">Concluída</span>`
            : doneCount > 0
            ? `<span class="badge badge-amber">${doneCount}/4</span>`
            : `<span class="badge badge-neutral">0/4</span>`;

        const sessCells = w.sessions
          .map((sid, idx) => {
            const key = `${w.week}-${idx}`;
            const checked = !!state.sessionDone[key];
            const subj = getSubject(sid);
            return `
              <td>
                <label class="sess-check ${checked ? "checked" : ""}">
                  <input type="checkbox" data-sess="${key}" ${checked ? "checked" : ""}>
                  <span>${esc(subj.short)}</span>
                </label>
              </td>`;
          })
          .join("");

        return `
          <tr>
            <td><strong>S${String(w.week).padStart(2, "0")}</strong></td>
            <td><span class="badge badge-primary">F${w.phase}</span></td>
            ${sessCells}
            <td><input class="mini-input" type="number" min="0" data-wq="${w.week}" value="${esc(ws.q)}" placeholder="0"></td>
            <td><input class="mini-input" type="number" min="0" data-wa="${w.week}" value="${esc(ws.a)}" placeholder="0"></td>
            <td>${statusBadge}</td>
          </tr>`;
      })
      .join("");

    tbody.querySelectorAll("[data-sess]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const key = cb.dataset.sess;
        if (cb.checked) state.sessionDone[key] = true;
        else delete state.sessionDone[key];
        saveState();
        renderSchedule();
      });
    });

    tbody.querySelectorAll("[data-wq]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const w = inp.dataset.wq;
        state.weekStats[w] = { ...(state.weekStats[w] || {}), q: inp.value };
        saveState();
      });
    });

    tbody.querySelectorAll("[data-wa]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const w = inp.dataset.wa;
        state.weekStats[w] = { ...(state.weekStats[w] || {}), a: inp.value };
        saveState();
      });
    });
  }

  function renderVideos() {
    const filtersEl = document.getElementById("video-filters");
    const opts = [{ id: "all", short: "Todas" }, ...DATA.subjects];
    filtersEl.innerHTML = opts
      .map(
        (s) =>
          `<button class="pill-btn ${videoSubjectFilter === s.id ? "active" : ""}" data-vfilter="${s.id}" type="button">${esc(s.short)}</button>`
      )
      .join("");
    filtersEl.querySelectorAll("[data-vfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        videoSubjectFilter = btn.dataset.vfilter;
        renderVideos();
      });
    });

    const hideWatched = document.getElementById("video-hide-watched").checked;
    const grid = document.getElementById("video-grid");
    const videos = getAllVideos().filter((v) => {
      if (videoSubjectFilter !== "all" && v.subject !== videoSubjectFilter) return false;
      if (hideWatched && state.watchedVideos[v.id]) return false;
      return true;
    });

    if (videos.length === 0) {
      grid.innerHTML = `<div class="info-note">Nenhuma videoaula neste filtro.</div>`;
      return;
    }

    grid.innerHTML = videos
      .map((v) => {
        const subj = getSubject(v.subject);
        const watched = !!state.watchedVideos[v.id];
        const hasEmbed = !!v.ytId;
        const thumbHtml = hasEmbed
          ? `<img src="https://i.ytimg.com/vi/${esc(v.ytId)}/hqdefault.jpg" alt="${esc(v.title)}" loading="lazy">`
          : `<div style="color:#cbd5e1;font-weight:700;padding:18px;text-align:center;">${esc(subj.name)}</div>`;
        const delBtn = v.custom
          ? `<button class="btn btn-sm btn-danger" data-del-vid="${esc(v.id)}" type="button">Excluir</button>`
          : "";
        return `
          <article class="video-card ${watched ? "watched" : ""}">
            <div class="video-thumb" data-play-vid="${esc(v.id)}">
              ${thumbHtml}
              <div class="video-play-overlay">
                <span class="play-circle">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                </span>
              </div>
              <span class="video-dur">${esc(v.dur || "—")}</span>
            </div>
            <div class="video-body">
              <div class="video-tags">
                <span class="badge badge-primary">${esc(subj.short)}</span>
                ${hasEmbed ? `<span class="badge badge-teal">Player embutido</span>` : `<span class="badge badge-neutral">Busca YouTube</span>`}
              </div>
              <h4 class="video-title">${esc(v.title)}</h4>
              <div class="video-channel">${esc(v.channel || "YouTube")}</div>
              <div class="video-actions">
                <label class="watch-check">
                  <input type="checkbox" data-watch-vid="${esc(v.id)}" ${watched ? "checked" : ""}>
                  Assistido
                </label>
                <div style="display:flex;gap:6px;">
                  ${delBtn}
                  <button class="btn btn-sm btn-primary" data-play-vid="${esc(v.id)}" type="button">${hasEmbed ? "Assistir" : "Buscar"}</button>
                </div>
              </div>
            </div>
          </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-watch-vid]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.watchVid;
        if (cb.checked) state.watchedVideos[id] = true;
        else delete state.watchedVideos[id];
        saveState();
        renderVideos();
      });
    });

    grid.querySelectorAll("[data-del-vid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delVid;
        state.customVideos = state.customVideos.filter((x) => x.id !== id);
        delete state.watchedVideos[id];
        saveState();
        renderVideos();
        toast("Vídeo removido.");
      });
    });

    grid.querySelectorAll("[data-play-vid]").forEach((el) => {
      el.addEventListener("click", () => {
        const v = getAllVideos().find((x) => x.id === el.dataset.playVid);
        if (!v) return;
        if (v.ytId) {
          openVideoModal(v);
        } else {
          const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(v.searchQuery || v.title)}`;
          window.open(url, "_blank", "noopener,noreferrer");
        }
      });
    });
  }

  function openVideoModal(video) {
    document.getElementById("modal-title").textContent = video.title;
    document.getElementById("modal-body").innerHTML = `
      <div class="iframe-wrap">
        <iframe src="https://www.youtube.com/embed/${esc(video.ytId)}?rel=0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <span class="kpi-meta">${esc(video.channel || "YouTube")}</span>
        <a class="btn btn-sm" href="https://www.youtube.com/watch?v=${esc(video.ytId)}" target="_blank" rel="noopener noreferrer">Abrir no YouTube</a>
      </div>`;
    document.getElementById("video-modal").classList.add("open");
  }

  function closeVideoModal() {
    document.getElementById("video-modal").classList.remove("open");
    document.getElementById("modal-body").innerHTML = "";
  }

  function getFilteredDeck() {
    const reviewOnly = document.getElementById("fc-review-only").checked;
    let deck = getAllFlashcards().filter((c) => {
      if (fcSubjectFilter !== "all" && c.subject !== fcSubjectFilter) return false;
      if (reviewOnly && state.fcStatus[c.id] !== "revisar") return false;
      return true;
    });
    if (fcDeckOrder) {
      const map = new Map(deck.map((c) => [c.id, c]));
      const ordered = fcDeckOrder.map((id) => map.get(id)).filter(Boolean);
      const extras = deck.filter((c) => !fcDeckOrder.includes(c.id));
      deck = [...ordered, ...extras];
    }
    return deck;
  }

  function renderFlashcard() {
    const deck = getFilteredDeck();
    const cardEl = document.getElementById("flashcard");
    cardEl.classList.remove("flipped");
    const counter = document.getElementById("fc-counter");

    if (deck.length === 0) {
      counter.textContent = "0 / 0";
      document.getElementById("fc-front-badge").textContent = "Vazio";
      document.getElementById("fc-back-badge").textContent = "Vazio";
      document.getElementById("fc-question").textContent =
        "Nenhum flashcard para o filtro atual.";
      document.getElementById("fc-answer").textContent = "—";
      return;
    }

    if (fcIndex >= deck.length) fcIndex = 0;
    if (fcIndex < 0) fcIndex = deck.length - 1;
    const card = deck[fcIndex];
    const subj = getSubject(card.subject);
    const st = state.fcStatus[card.id];
    const stLabel =
      st === "revisar" ? " • Revisar" : st === "dominado" ? " • Dominado" : "";

    counter.textContent = `${fcIndex + 1} / ${deck.length}`;
    document.getElementById("fc-front-badge").textContent = subj.short + stLabel;
    document.getElementById("fc-back-badge").textContent = subj.short;
    document.getElementById("fc-question").textContent = card.q;
    document.getElementById("fc-answer").textContent = card.a;
  }

  function updateDiscursivaCalc() {
    const nc = parseFloat(document.getElementById("disc-nc").value);
    const ne = parseInt(document.getElementById("disc-ne").value, 10);
    const tl = parseInt(document.getElementById("disc-tl").value, 10);
    const k = parseFloat(document.getElementById("disc-k").value);
    const cut = parseFloat(document.getElementById("disc-cut").value);

    document.getElementById("disc-nc-val").textContent = nc.toFixed(1).replace(".", ",");
    document.getElementById("disc-ne-val").textContent = ne;
    document.getElementById("disc-tl-val").textContent = tl;
    document.getElementById("disc-k-val").textContent = k.toString().replace(".", ",");
    document.getElementById("disc-cut-val").textContent = cut.toFixed(1).replace(".", ",");

    const discount = (k * ne) / tl;
    const score = Math.max(0, Math.min(20, nc - discount));
    const pass = score >= cut;

    document.getElementById("disc-score").textContent = score.toFixed(2).replace(".", ",");
    document.getElementById("disc-status").textContent = pass
      ? "Acima do corte simulado"
      : "Abaixo do corte simulado";
    document.getElementById("disc-detail").textContent =
      `Desconto gramatical: ${discount.toFixed(2).replace(".", ",")} pt`;
    const box = document.getElementById("disc-result");
    box.classList.toggle("pass", pass);
    box.classList.toggle("fail", !pass);
  }

  function updateDraftCounts() {
    const txt = document.getElementById("disc-draft").value;
    const lines = txt.length === 0 ? 0 : txt.split("\n").length;
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    const linesBadge = document.getElementById("disc-lines");
    linesBadge.textContent = `${lines} / 15 linhas`;
    linesBadge.className = lines > 15 ? "badge badge-red" : "badge badge-primary";
    document.getElementById("disc-words").textContent = `${words} palavras`;
    document.getElementById("disc-chars").textContent = `${txt.length} caracteres`;
  }

  function renderSimulados() {
    const tbody = document.getElementById("sim-tbody");
    const chart = document.getElementById("sim-chart");

    if (state.simulados.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="color:var(--text-muted);">Nenhum simulado registrado ainda.</td></tr>`;
      chart.innerHTML = `<div class="info-note" style="margin:0;">Registre seu primeiro simulado para acompanhar a curva de acertos.</div>`;
    } else {
      tbody.innerHTML = state.simulados
        .map((s) => {
          const pct = Math.round((Number(s.hits) / Math.max(1, Number(s.total))) * 100);
          const badge =
            pct >= 75 ? "badge-green" : pct >= 60 ? "badge-amber" : "badge-red";
          return `
            <tr>
              <td>${esc(s.date)}</td>
              <td><strong>${esc(s.name)}</strong></td>
              <td>${esc(s.hits)} / ${esc(s.total)}</td>
              <td><span class="badge ${badge}">${pct}%</span></td>
              <td>${esc(s.time || "—")}</td>
              <td>${esc(s.notes || "—")}</td>
              <td><button class="btn btn-sm btn-danger" data-del-sim="${esc(s.id)}" type="button">Excluir</button></td>
            </tr>`;
        })
        .join("");

      chart.innerHTML = state.simulados
        .slice(0, 8)
        .map((s) => {
          const pct = Math.round((Number(s.hits) / Math.max(1, Number(s.total))) * 100);
          const color = pct >= 75 ? "var(--green)" : pct >= 60 ? "var(--amber)" : "var(--red)";
          return `
            <div class="bar-row" style="cursor:default;">
              <div class="bar-label">${esc(s.name)}</div>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color};"></div></div>
              <div class="bar-val">${pct}%</div>
            </div>`;
        })
        .join("");

      tbody.querySelectorAll("[data-del-sim]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.simulados = state.simulados.filter((x) => x.id !== btn.dataset.delSim);
          saveState();
          renderSimulados();
          renderDashboard();
          toast("Simulado removido.");
        });
      });
    }

    const q = document.getElementById("err-search").value.trim().toLowerCase();
    const errBody = document.getElementById("err-tbody");
    const filteredErrs = state.errors.filter((e) => {
      if (!q) return true;
      const subj = getSubject(e.subject).name.toLowerCase();
      return (
        subj.includes(q) ||
        e.topic.toLowerCase().includes(q) ||
        e.note.toLowerCase().includes(q)
      );
    });

    if (filteredErrs.length === 0) {
      errBody.innerHTML = `<tr><td colspan="4" style="color:var(--text-muted);">Nenhum erro registrado.</td></tr>`;
    } else {
      errBody.innerHTML = filteredErrs
        .map((e) => {
          const subj = getSubject(e.subject);
          return `
            <tr>
              <td><span class="badge badge-primary">${esc(subj.short)}</span></td>
              <td><strong>${esc(e.topic)}</strong></td>
              <td>${esc(e.note)}</td>
              <td><button class="btn btn-sm btn-danger" data-del-err="${esc(e.id)}" type="button">Excluir</button></td>
            </tr>`;
        })
        .join("");

      errBody.querySelectorAll("[data-del-err]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.errors = state.errors.filter((x) => x.id !== btn.dataset.delErr);
          saveState();
          renderSimulados();
          toast("Registro de erro excluído.");
        });
      });
    }
  }

  function populateSelects() {
    const subjOptions = DATA.subjects
      .map((s) => `<option value="${s.id}">${esc(s.name)}</option>`)
      .join("");
    ["v-subject", "fc-new-subj", "err-subject"].forEach((id) => {
      document.getElementById(id).innerHTML = subjOptions;
    });
    document.getElementById("fc-subject-filter").innerHTML =
      `<option value="all">Todas as disciplinas</option>` + subjOptions;
  }

  function initEvents() {
    document.querySelectorAll("#sidebar-nav .nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    document.getElementById("menu-btn").addEventListener("click", () => {
      sidebar.classList.toggle("open");
      overlay.classList.toggle("open");
    });
    overlay.addEventListener("click", () => {
      sidebar.classList.remove("open");
      overlay.classList.remove("open");
    });

    document.getElementById("theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
    });

    document.getElementById("export-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], {
        type: "application/json"
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "backup-pcto-80-20.json";
      a.click();
      URL.revokeObjectURL(a.href);
      toast("Backup exportado.");
    });

    document.getElementById("import-btn").addEventListener("click", () => {
      document.getElementById("import-file").click();
    });

    document.getElementById("import-file").addEventListener("change", (ev) => {
      const file = ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          state = { ...structuredClone(defaultState), ...imported };
          saveState();
          applyTheme();
          document.getElementById("disc-draft").value = state.discDraft || "";
          updateDraftCounts();
          switchView(activeView);
          toast("Backup restaurado.");
        } catch {
          toast("Arquivo JSON inválido.");
        }
      };
      reader.readAsText(file);
      ev.target.value = "";
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      if (!confirm("Apagar todo o progresso salvo neste navegador?")) return;
      state = structuredClone(defaultState);
      saveState();
      applyTheme();
      document.getElementById("disc-draft").value = "";
      updateDraftCounts();
      switchView(activeView);
      toast("Progresso zerado.");
    });

    document.getElementById("global-search").addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter") return;
      const q = ev.target.value.trim().toLowerCase();
      if (!q) return;
      const foundSubj = DATA.subjects.find(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.topics.some(
            (t) =>
              t.title.toLowerCase().includes(q) ||
              t.body.toLowerCase().includes(q)
          )
      );
      if (foundSubj) {
        activeSubjectId = foundSubj.id;
        switchView("disciplinas");
        toast(`Exibindo ${foundSubj.short}`);
        return;
      }
      const foundErr = state.errors.find(
        (e) =>
          e.topic.toLowerCase().includes(q) || e.note.toLowerCase().includes(q)
      );
      if (foundErr) {
        document.getElementById("err-search").value = q;
        switchView("simulados");
        return;
      }
      toast("Nenhum tópico encontrado para a busca.");
    });

    document.getElementById("timer-start").addEventListener("click", startTimer);
    document.getElementById("timer-pause").addEventListener("click", pauseTimer);
    document.getElementById("timer-reset").addEventListener("click", resetTimer);

    document
      .getElementById("schedule-pending-only")
      .addEventListener("change", renderSchedule);

    document
      .getElementById("video-hide-watched")
      .addEventListener("change", renderVideos);

    document.getElementById("video-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const url = document.getElementById("v-url").value.trim();
      const ytId = extractYouTubeId(url);
      if (!ytId) {
        toast("Cole uma URL válida do YouTube (watch?v=... ou youtu.be/...).");
        return;
      }
      state.customVideos.unshift({
        id: "cv-" + Date.now(),
        subject: document.getElementById("v-subject").value,
        title: document.getElementById("v-title").value.trim(),
        channel: document.getElementById("v-channel").value.trim() || "YouTube",
        dur: document.getElementById("v-dur").value.trim() || "Vídeo",
        ytId,
        custom: true
      });
      saveState();
      ev.target.reset();
      renderVideos();
      toast("Vídeo salvo e pronto no player.");
    });

    document.getElementById("modal-close").addEventListener("click", closeVideoModal);
    document.getElementById("video-modal").addEventListener("click", (ev) => {
      if (ev.target.id === "video-modal") closeVideoModal();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") closeVideoModal();
    });

    document.getElementById("fc-subject-filter").addEventListener("change", (ev) => {
      fcSubjectFilter = ev.target.value;
      fcIndex = 0;
      renderFlashcard();
    });
    document.getElementById("fc-review-only").addEventListener("change", () => {
      fcIndex = 0;
      renderFlashcard();
    });
    document.getElementById("flashcard").addEventListener("click", () => {
      document.getElementById("flashcard").classList.toggle("flipped");
    });
    document.getElementById("fc-flip-btn").addEventListener("click", () => {
      document.getElementById("flashcard").classList.toggle("flipped");
    });
    document.getElementById("fc-prev").addEventListener("click", () => {
      fcIndex -= 1;
      renderFlashcard();
    });
    document.getElementById("fc-next").addEventListener("click", () => {
      fcIndex += 1;
      renderFlashcard();
    });
    document.getElementById("fc-shuffle").addEventListener("click", () => {
      const ids = getAllFlashcards().map((c) => c.id);
      for (let i = ids.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      fcDeckOrder = ids;
      fcIndex = 0;
      renderFlashcard();
      toast("Baralho embaralhado.");
    });
    document.getElementById("fc-mark-review").addEventListener("click", () => {
      const deck = getFilteredDeck();
      if (!deck[fcIndex]) return;
      state.fcStatus[deck[fcIndex].id] = "revisar";
      saveState();
      updateSidebarStats(computeMetrics());
      fcIndex += 1;
      renderFlashcard();
      toast("Marcado para revisão.");
    });
    document.getElementById("fc-mark-done").addEventListener("click", () => {
      const deck = getFilteredDeck();
      if (!deck[fcIndex]) return;
      state.fcStatus[deck[fcIndex].id] = "dominado";
      saveState();
      updateSidebarStats(computeMetrics());
      fcIndex += 1;
      renderFlashcard();
      toast("Flashcard dominado.");
    });
    document.getElementById("fc-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      state.customFlashcards.push({
        id: "cfc-" + Date.now(),
        subject: document.getElementById("fc-new-subj").value,
        q: document.getElementById("fc-new-q").value.trim(),
        a: document.getElementById("fc-new-a").value.trim()
      });
      saveState();
      ev.target.reset();
      fcIndex = getFilteredDeck().length - 1;
      renderFlashcard();
      toast("Flashcard criado.");
    });

    ["disc-nc", "disc-ne", "disc-tl", "disc-k", "disc-cut"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateDiscursivaCalc);
    });

    const draftEl = document.getElementById("disc-draft");
    draftEl.value = state.discDraft || "";
    draftEl.addEventListener("input", () => {
      state.discDraft = draftEl.value;
      saveState();
      updateDraftCounts();
    });
    document.getElementById("disc-clear").addEventListener("click", () => {
      if (!confirm("Limpar o rascunho atual?")) return;
      draftEl.value = "";
      state.discDraft = "";
      saveState();
      updateDraftCounts();
    });

    document.getElementById("sim-date").value = new Date().toISOString().slice(0, 10);
    document.getElementById("sim-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const total = Number(document.getElementById("sim-total").value) || 80;
      const hits = Math.min(total, Number(document.getElementById("sim-hits").value) || 0);
      state.simulados.unshift({
        id: "sim-" + Date.now(),
        date: document.getElementById("sim-date").value,
        name: document.getElementById("sim-name").value.trim(),
        total,
        hits,
        time: document.getElementById("sim-time").value.trim(),
        notes: document.getElementById("sim-notes").value.trim()
      });
      saveState();
      ev.target.reset();
      document.getElementById("sim-date").value = new Date().toISOString().slice(0, 10);
      document.getElementById("sim-total").value = "80";
      renderSimulados();
      renderDashboard();
      toast("Simulado registrado.");
    });

    document.getElementById("err-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      state.errors.unshift({
        id: "err-" + Date.now(),
        subject: document.getElementById("err-subject").value,
        topic: document.getElementById("err-topic").value.trim(),
        note: document.getElementById("err-note").value.trim()
      });
      saveState();
      ev.target.reset();
      renderSimulados();
      toast("Erro adicionado ao caderno.");
    });
    document.getElementById("err-search").addEventListener("input", renderSimulados);
  }

  applyTheme();
  updateCountdown();
  populateSelects();
  initEvents();
  renderTimer();
  updateDiscursivaCalc();
  updateDraftCounts();
  renderDashboard();
})();