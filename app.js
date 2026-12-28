(function () {
  const DATA = window.PLATFORM_DATA;
  if (!DATA || !Array.isArray(DATA.subjects) || DATA.subjects.length === 0) {
    const content = document.querySelector(".content");
    if (content) {
      content.innerHTML =
        '<div class="card"><h3>Erro ao carregar data.js</h3><p>Verifique se <code>data.js</code> está na mesma pasta que <code>index.html</code> e exporta <code>window.PLATFORM_DATA</code>.</p></div>';
    }
    return;
  }

  const STORAGE_KEY = "pcto_platform_state_v1";
  const TIMER_PHASES = [
    {
      id: "teoria",
      label: "Teoria",
      minutes: 35,
      desc: "Leitura focada, lei seca ou videoaula curta apenas do tópico do dia."
    },
    {
      id: "questoes",
      label: "Questões",
      minutes: 65,
      desc: "Resolução ativa de questões estilo Cebraspe, anotando dúvidas e erros."
    },
    {
      id: "revisao",
      label: "Revisão",
      minutes: 20,
      desc: "Flashcards, resumo curto e registro no caderno de erros."
    }
  ];

  const defaultState = {
    theme: "light",
    topicStatus: {},
    sessionDone: {},
    sessionStats: {},
    watchedVideos: {},
    customVideos: [],
    customFlashcards: [],
    fcStatus: {},
    fcSR: {},
    fcLog: [],
    discDraft: "",
    simulados: [],
    errors: []
  };

  let state = loadState();
  let activeView = "dashboard";
  let activeSubjectId = DATA.subjects[0].id;
  let schedulePhaseFilter = "all";
  let scheduleSubjectFilter = "all";
  let videoSubjectFilter = "all";
  let fcSubjectFilter = "all";
  let fcIndex = 0;
  let fcDeckOrder = null;
  let activeTimerPhase = 0;
  let timerSeconds = TIMER_PHASES[0].minutes * 60;
  let timerInterval = null;

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(defaultState));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaults();
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    } catch {
      return cloneDefaults();
    }
  }

  function normalizeState(raw) {
    const base = cloneDefaults();
    if (!raw || typeof raw !== "object") return base;
    base.theme = raw.theme === "dark" ? "dark" : "light";
    if (raw.topicStatus && typeof raw.topicStatus === "object") base.topicStatus = raw.topicStatus;
    if (raw.sessionDone && typeof raw.sessionDone === "object") base.sessionDone = raw.sessionDone;
    if (raw.sessionStats && typeof raw.sessionStats === "object") base.sessionStats = raw.sessionStats;
    if (raw.watchedVideos && typeof raw.watchedVideos === "object") base.watchedVideos = raw.watchedVideos;
    if (Array.isArray(raw.customVideos)) base.customVideos = raw.customVideos;
    if (Array.isArray(raw.customFlashcards)) base.customFlashcards = raw.customFlashcards;
    if (raw.fcStatus && typeof raw.fcStatus === "object") base.fcStatus = raw.fcStatus;
    if (raw.fcSR && typeof raw.fcSR === "object") base.fcSR = raw.fcSR;
    if (Array.isArray(raw.fcLog)) base.fcLog = raw.fcLog;
    if (typeof raw.discDraft === "string") base.discDraft = raw.discDraft;
    if (Array.isArray(raw.simulados)) base.simulados = raw.simulados;
    if (Array.isArray(raw.errors)) base.errors = raw.errors;
    return base;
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

  function getSubjId(item) {
    return item.subjectId || item.subject || DATA.subjects[0].id;
  }

  function getSubject(id) {
    return DATA.subjects.find((s) => s.id === id) || DATA.subjects[0];
  }

  function getAllTopics() {
    return DATA.subjects.flatMap((s) =>
      (s.topics || []).map((t) => ({ ...t, subjectId: s.id, subjectName: s.short }))
    );
  }

  function getAllVideos() {
    return [...state.customVideos, ...(DATA.videos || [])];
  }

  function getAllFlashcards() {
    return [...(DATA.flashcards || []), ...state.customFlashcards];
  }

  function formatDateBR(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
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

  function getDaysToExam() {
    const target = new Date(DATA.meta.examDate + "T08:00:00-03:00");
    return Math.ceil((target.getTime() - Date.now()) / 86400000);
  }

  function applyTheme() {
    if (state.theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    document.getElementById("theme-toggle").textContent =
      state.theme === "dark" ? "Claro" : "Escuro";
  }

  function updateCountdown() {
    const days = getDaysToExam();
    const chip = document.getElementById("countdown-chip");
    const heroDays = document.getElementById("hero-days");
    const dateBR = formatDateBR(DATA.meta.examDate);

    if (days > 0) {
      chip.textContent = `Faltam ${days} dias (${dateBR})`;
      heroDays.textContent = String(days);
    } else if (days === 0) {
      chip.textContent = `Dia de prova (${dateBR})`;
      heroDays.textContent = "0";
    } else {
      chip.textContent = `Prova encerrada (${dateBR})`;
      heroDays.textContent = "0";
    }
  }

  function computeMetrics() {
    const schedule = DATA.schedule || [];
    const totalSessions = schedule.length;
    let doneSessions = 0;
    const subjectDoneHours = {};
    DATA.subjects.forEach((s) => (subjectDoneHours[s.id] = 0));

    schedule.forEach((s) => {
      if (state.sessionDone[s.id]) {
        doneSessions += 1;
        subjectDoneHours[s.subjectId] = (subjectDoneHours[s.subjectId] || 0) + 2;
      }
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

    const videos = getAllVideos();
    const watchedCount = videos.filter((v) => !!state.watchedVideos[v.id]).length;

    const flashcards = getAllFlashcards();
    const reviewCards = flashcards.filter((c) => state.fcStatus[c.id] === "revisar").length;

    let totalQ = 0;
    let totalHits = 0;
    Object.values(state.sessionStats).forEach((st) => {
      totalQ += Number(st.q) || 0;
      totalHits += Number(st.a) || 0;
    });
    state.simulados.forEach((sim) => {
      totalQ += Number(sim.total) || 0;
      totalHits += Number(sim.hits) || 0;
    });

    const doneHours = doneSessions * 2;
    const pct = totalSessions > 0 ? Math.round((doneSessions / totalSessions) * 100) : 0;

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
      totalVideos: videos.length,
      watchedCount,
      totalFlashcards: flashcards.length,
      reviewCards,
      totalReviews: reviewTopics + reviewCards,
      totalQ,
      totalHits,
      accuracy: totalQ > 0 ? Math.round((totalHits / totalQ) * 100) : 0
    };
  }

  function updateGlobalStats() {
    const m = computeMetrics();
    document.getElementById("sidebar-pct").textContent = `${m.pct}%`;
    document.getElementById("sidebar-bar").style.width = `${m.pct}%`;
    document.querySelector(".sidebar .progress-track").setAttribute("aria-valuenow", String(m.pct));
    document.getElementById("sidebar-hours").textContent =
      `${m.doneHours}h de ${DATA.meta.totalHours}h • Salvo localmente`;

    document.getElementById("nav-topics-pill").textContent = `${m.mastered}/${m.totalTopics}`;
    document.getElementById("nav-sessions-pill").textContent = `${m.doneSessions}/${m.totalSessions}`;
    document.getElementById("nav-videos-pill").textContent = String(m.totalVideos);
    document.getElementById("nav-fc-pill").textContent = String(m.totalFlashcards);
    const duePill = document.getElementById("nav-fc-due-pill");
    if (duePill) {
      duePill.textContent = String(fcDueCount());
      duePill.classList.toggle("alert", fcDueCount() > 0);
    }
    const revPill = document.getElementById("nav-review-pill");
    revPill.textContent = String(m.totalReviews);
    revPill.classList.toggle("alert", m.totalReviews > 0);

    document.getElementById("hero-hours").textContent = `${m.doneHours}h`;
    document.getElementById("hero-hours-meta").textContent = `de ${DATA.meta.totalHours}h`;
    document.getElementById("hero-q").textContent = String(m.totalQ);
    document.getElementById("hero-acc").textContent = `${m.accuracy}%`;

    document.getElementById("kpi-sessions").textContent = `${m.doneSessions}/${m.totalSessions}`;
    document.getElementById("kpi-sessions-meta").textContent = `${m.pct}% das ${DATA.meta.totalWeeks} semanas`;
    document.getElementById("kpi-topics").textContent = `${m.mastered}/${m.totalTopics}`;
    document.getElementById("kpi-topics-meta").textContent = `${m.reviewTopics} marcados para revisar`;
    document.getElementById("kpi-videos").textContent = `${m.watchedCount}/${m.totalVideos}`;
    document.getElementById("kpi-sims").textContent = String(state.simulados.length);
    document.getElementById("kpi-sims-meta").textContent =
      `Mínimo objetiva: ${DATA.meta.minScore}/${DATA.meta.totalQuestions}`;
    document.getElementById("total-q-badge").textContent = `${DATA.meta.totalQuestions} questões`;
    return m;
  }

  function switchView(view) {
    activeView = view;
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === "view-" + view);
    });
    document.querySelectorAll("#sidebar-nav .nav-item").forEach((btn) => {
      const isActive = btn.dataset.view === view;
      btn.classList.toggle("active", isActive);
      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-overlay").classList.remove("open");
    document.getElementById("menu-btn").setAttribute("aria-expanded", "false");

    if (view === "dashboard") renderDashboard();
    if (view === "disciplinas") renderSubjects();
    if (view === "cronograma") renderSchedule();
    if (view === "videos") renderVideos();
    if (view === "flashcards") renderFlashcard();
    if (view === "estatisticas") renderFcStats();
    if (view === "revisao") renderRevisao();
  }

  /* ----- Revisão espaçada (SM-2 simplificado) ----- */
  function fcDayKey(date) {
    const d = date || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function fcAddDays(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return fcDayKey(d);
  }

  function fcGetSR(id) {
    return state.fcSR[id] || { reps: 0, interval: 0, ease: 2.5, due: null, lastDay: null };
  }

  function fcGradeCard(id, known) {
    const today = fcDayKey();
    const sr = fcGetSR(id);
    let reps, interval, ease = sr.ease;
    if (!known) {
      reps = 0;
      interval = 1;
      ease = Math.max(1.3, ease - 0.2);
    } else if (sr.reps === 0) {
      reps = 1;
      interval = 1;
    } else if (sr.reps === 1) {
      reps = 2;
      interval = 6;
    } else {
      reps = sr.reps + 1;
      interval = Math.round(sr.interval * ease);
      ease = Math.min(2.8, ease + 0.05);
    }
    state.fcSR[id] = { reps, interval, ease: Math.round(ease * 100) / 100, due: fcAddDays(interval), lastDay: today };
    state.fcLog.push({ id, ok: !!known, day: today, ts: Date.now() });
    if (state.fcLog.length > 500) state.fcLog = state.fcLog.slice(-500);
  }

  function fcIsDue(id) {
    const sr = state.fcSR[id];
    if (!sr) return true;
    return !sr.due || sr.due <= fcDayKey();
  }

  function fcDueCount() {
    return getAllFlashcards().filter((c) => fcIsDue(c.id)).length;
  }

  function fcDueLabel(id) {
    const sr = state.fcSR[id];
    if (!sr || !sr.due) return "Novo";
    const today = fcDayKey();
    if (sr.due < today) return "Atrasado";
    if (sr.due === today) return "Hoje";
    const diff = Math.round((new Date(sr.due + "T12:00:00") - new Date(today + "T12:00:00")) / 86400000);
    return `em ${diff} ${diff === 1 ? "dia" : "dias"}`;
  }

  function renderFcStats() {
    const all = getAllFlashcards();
    const log = Array.isArray(state.fcLog) ? state.fcLog : [];
    const today = fcDayKey();
    const totalReviews = log.length;
    const correct = log.filter((e) => e.ok).length;
    const accuracy = totalReviews ? Math.round((correct / totalReviews) * 100) : 0;
    const mastered = all.filter((c) => state.fcStatus[c.id] === "dominado").length;
    const due = all.filter((c) => fcIsDue(c.id)).length;
    const todayReviews = log.filter((e) => e.day === today).length;

    document.getElementById("fc-stats-kpis").innerHTML = [
      ["Cards no baralho", String(all.length), `${mastered} dominados`],
      ["Avaliações registradas", String(totalReviews), `${todayReviews} hoje`],
      ["Taxa de acerto", totalReviews ? accuracy + "%" : "—", `${correct} acertos de ${totalReviews}`],
      ["Para revisar hoje", String(due), "vencidos + novos"]
    ]
      .map(
        ([label, value, meta]) =>
          `<div class="kpi-card"><span class="kpi-label">${label}</span><span class="kpi-value">${value}</span><span class="kpi-meta">${meta}</span></div>`
      )
      .join("");

    document.getElementById("fc-stats-period").textContent = totalReviews ? `${totalReviews} avaliações` : "sem avaliações ainda";

    const chart = document.getElementById("fc-stats-chart");
    chart.innerHTML = DATA.subjects
      .map((s) => {
        const cards = all.filter((c) => getSubjId(c) === s.id);
        const entries = log.filter((e) => {
          const card = all.find((c) => c.id === e.id);
          return card && getSubjId(card) === s.id;
        });
        const ok = entries.filter((e) => e.ok).length;
        const pct = entries.length ? Math.round((ok / entries.length) * 100) : 0;
        const dom = cards.filter((c) => state.fcStatus[c.id] === "dominado").length;
        return `<div class="fc-stat-row"><span class="fc-stat-name">${esc(s.short)}</span><div class="bar-track" role="progressbar" aria-label="Taxa de acerto em ${esc(s.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="bar-fill" style="width:${pct}%"></div></div><span class="fc-stat-meta">${entries.length ? pct + "%" : "—"} · ${dom}/${cards.length}</span></div>`;
      })
      .join("");

    const srBox = document.getElementById("fc-stats-sr");
    const inXDays = (n) => {
      const target = fcAddDays(n);
      return all.filter((c) => state.fcSR[c.id] && state.fcSR[c.id].due === target).length;
    };
    srBox.innerHTML = `<div class="fc-stat-list">
      <div class="fc-stat-item"><span>Vencidos ou novos</span><strong>${due}</strong></div>
      <div class="fc-stat-item"><span>Vencem amanhã</span><strong>${inXDays(1)}</strong></div>
      <div class="fc-stat-item"><span>Vencem em 3 dias</span><strong>${inXDays(3)}</strong></div>
      <div class="fc-stat-item"><span>Vencem em 7 dias</span><strong>${inXDays(7)}</strong></div>
    </div>`;

    const recent = [...log].slice(-8).reverse();
    const recentBox = document.getElementById("fc-stats-recent");
    if (!recent.length) {
      recentBox.innerHTML = `<p class="fc-empty">Nenhuma avaliação ainda. Abra Flashcards, vire um cartão e avalie com “Acertei” ou “Errei”.</p>`;
    } else {
      recentBox.innerHTML = `<div class="fc-stat-list">${recent
        .map((e) => {
          const card = all.find((c) => c.id === e.id);
          const subj = card ? getSubject(getSubjId(card)) : null;
          const badge = e.ok ? `<span class="badge badge-teal">Acertou</span>` : `<span class="badge badge-red">Errou</span>`;
          return `<div class="fc-stat-item"><span>${esc(card ? card.q : e.id)}<br><small>${subj ? esc(subj.short) + " · " : ""}${formatDateBR(e.day)}</small></span>${badge}</div>`;
        })
        .join("")}</div>`;
    }
  }

  function renderDashboard() {
    const m = updateGlobalStats();
    const maxH = Math.max(...DATA.subjects.map((s) => s.hours));
    const chartEl = document.getElementById("subject-bar-chart");

    chartEl.innerHTML = DATA.subjects
      .map((s) => {
        const w = Math.round((s.hours / maxH) * 100);
        const done = m.subjectDoneHours[s.id] || 0;
        return `
          <div class="bar-row" data-open-subject="${esc(s.id)}">
            <div class="bar-label">${esc(s.short)} <span>(${s.questions}q)</span></div>
            <div class="bar-track">
              <div class="bar-fill" style="width:${w}%;background:${esc(s.color)};"></div>
            </div>
            <div class="bar-val">${done}/${s.hours}h</div>
          </div>`;
      })
      .join("");

    chartEl.querySelectorAll("[data-open-subject]").forEach((row) => {
      row.setAttribute("tabindex", "0");
      row.setAttribute("role", "button");
      row.setAttribute("aria-label", `Abrir guia da disciplina ${row.querySelector(".bar-label")?.textContent.trim() || ""}`);
      const openSubject = () => {
        activeSubjectId = row.dataset.openSubject;
        switchView("disciplinas");
      };
      row.addEventListener("click", openSubject);
      row.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openSubject(); }
      });
    });

    const todayIso = new Date().toISOString().slice(0, 10);
    const msEl = document.getElementById("milestones-list");
    msEl.innerHTML = (DATA.milestones || [])
      .map((ms) => {
        const cls = [ms.exam ? "exam" : "", ms.date < todayIso ? "done" : ""].filter(Boolean).join(" ");
        return `
          <div class="milestone-item ${cls}">
            <span class="milestone-date">${esc(formatDateBR(ms.date))}</span>
            <div class="milestone-info">
              <strong>${esc(ms.title)}</strong>
              <span>${esc(ms.desc)}</span>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderTimer() {
    const phasesEl = document.getElementById("timer-phases");
    phasesEl.innerHTML = TIMER_PHASES.map(
      (p, i) => `
      <button class="timer-phase-btn ${i === activeTimerPhase ? "active" : ""}" data-tphase="${i}" type="button" aria-pressed="${i === activeTimerPhase}">
        <strong>${esc(p.label)}</strong>
        ${p.minutes} min
      </button>`
    ).join("");

    phasesEl.querySelectorAll("[data-tphase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pauseTimer("Pronto");
        activeTimerPhase = Number(btn.dataset.tphase);
        timerSeconds = TIMER_PHASES[activeTimerPhase].minutes * 60;
        renderTimer();
      });
    });

    const mm = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
    const ss = String(timerSeconds % 60).padStart(2, "0");
    document.getElementById("timer-display").textContent = `${mm}:${ss}`;
    document.getElementById("timer-desc").textContent = TIMER_PHASES[activeTimerPhase].desc;
    document.getElementById("timer-toggle").textContent = timerInterval ? "Pausar" : "Iniciar";
  }

  function startTimer() {
    if (timerInterval) return;
    document.getElementById("timer-status").textContent = "Em foco";
    document.getElementById("timer-toggle").textContent = "Pausar";
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds -= 1;
        const mm = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
        const ss = String(timerSeconds % 60).padStart(2, "0");
        document.getElementById("timer-display").textContent = `${mm}:${ss}`;
      } else {
        pauseTimer("Concluído");
        toast(`${TIMER_PHASES[activeTimerPhase].label} concluído!`);
      }
    }, 1000);
  }

  function pauseTimer(label) {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    document.getElementById("timer-status").textContent = label || "Pausado";
    document.getElementById("timer-toggle").textContent = "Iniciar";
  }

  function renderSubjects() {
    const m = updateGlobalStats();
    const listEl = document.getElementById("subject-list");

    listEl.innerHTML = DATA.subjects
      .map((s) => {
        const done = s.topics.filter((t) => state.topicStatus[t.id] === "dominado").length;
        const badgeCls = s.priority.startsWith("P1")
          ? "badge-red"
          : s.priority.startsWith("P2")
          ? "badge-amber"
          : s.priority.startsWith("P3")
          ? "badge-purple"
          : "badge-neutral";
        return `
          <button class="subject-tab ${s.id === activeSubjectId ? "active" : ""}" data-sid="${esc(s.id)}" type="button" aria-current="${s.id === activeSubjectId ? "true" : "false"}">
            <div class="subject-tab-top">
              <span>${esc(s.short)}</span>
              <span class="badge ${badgeCls}">${esc(s.priority.split("—")[0].trim())}</span>
            </div>
            <div class="subject-tab-meta">
              <span>${s.hours}h • ${s.questions}q</span>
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
            <span class="badge badge-primary">${esc(subj.priority)}</span>
            <span class="badge badge-teal">${doneHours}h / ${subj.hours}h feitas</span>
            <span class="badge badge-neutral">${subj.questions} questões • ${subj.sessions} sessões</span>
          </div>
        </div>
        <button class="btn btn-sm" id="jump-subj-videos" type="button">Ver videoaulas</button>
      </div>
      <div class="strategy-callout"><strong>Estratégia 80/20:</strong> ${esc(subj.strategy)}</div>
      <div class="mnemonic-callout"><strong>Mnemônico:</strong> ${esc(subj.mnemonic)}</div>
      <div class="trap-callout"><strong>Pegadinha frequente:</strong> ${esc(subj.trap)}</div>
      ${subj.topics
        .map((t) => {
          const st = state.topicStatus[t.id] || "pendente";
          const levelBadge = t.level === "Essencial" ? "badge-red" : "badge-amber";
          return `
            <div class="topic-card status-${esc(st)}">
              <div class="topic-head">
                <div class="topic-title">
                  <span>${esc(t.title)}</span>
                  <span class="badge ${levelBadge}">${esc(t.level || "Alta")}</span>
                </div>
                <div class="topic-controls">
                  <select class="select-control" data-topic-status="${esc(t.id)}" aria-label="Status de domínio do tópico ${esc(t.title)}">
                    <option value="pendente" ${st === "pendente" ? "selected" : ""}>Não iniciado</option>
                    <option value="estudando" ${st === "estudando" ? "selected" : ""}>Estudando</option>
                    <option value="revisar" ${st === "revisar" ? "selected" : ""}>Revisar</option>
                    <option value="dominado" ${st === "dominado" ? "selected" : ""}>Dominado</option>
                  </select>
                </div>
              </div>
              <div class="topic-body">${t.body}</div>
              <div class="topic-trap"><strong>Atenção:</strong> ${esc(t.trap)}</div>
              <div class="topic-gran"><strong>Ação prática:</strong> ${esc(t.gran)}</div>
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
        if (sel.value === "pendente") delete state.topicStatus[id];
        else state.topicStatus[id] = sel.value;
        saveState();
        renderSubjects();
        toast("Status do tópico atualizado.");
      });
    });
  }

  function renderSchedule() {
    updateGlobalStats();

    const phaseCardsEl = document.getElementById("phase-cards");
    phaseCardsEl.innerHTML = (DATA.phases || [])
      .map((ph) => {
        const items = DATA.schedule.filter((s) => s.phase === ph.id);
        const done = items.filter((s) => !!state.sessionDone[s.id]).length;
        const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
        return `
          <div class="phase-card">
            <div class="phase-period">${esc(ph.period)}</div>
            <h4>${esc(ph.title)}</h4>
            <p>${esc(ph.desc)}</p>
            <div class="progress-track light"><div class="progress-fill" style="width:${pct}%;"></div></div>
            <div class="kpi-meta" style="margin-top:6px;">${done}/${items.length} sessões (${pct}%)</div>
          </div>`;
      })
      .join("");

    const filtersEl = document.getElementById("schedule-filters");
    const filterOpts = [{ id: "all", label: "Todas" }, ...(DATA.phases || []).map((p) => ({ id: String(p.id), label: `Fase ${p.id}` }))];
    filtersEl.innerHTML = filterOpts
      .map(
        (f) =>
          `<button class="pill-btn ${schedulePhaseFilter === f.id ? "active" : ""}" data-pfilter="${esc(f.id)}" type="button" aria-pressed="${schedulePhaseFilter === f.id}">${esc(f.label)}</button>`
      )
      .join("");
    filtersEl.querySelectorAll("[data-pfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        schedulePhaseFilter = btn.dataset.pfilter;
        renderSchedule();
      });
    });

    const pendingOnly = document.getElementById("schedule-pending-only").checked;
    const rows = DATA.schedule.filter((s) => {
      if (schedulePhaseFilter !== "all" && String(s.phase) !== schedulePhaseFilter) return false;
      if (scheduleSubjectFilter !== "all" && s.subjectId !== scheduleSubjectFilter) return false;
      if (pendingOnly && state.sessionDone[s.id]) return false;
      return true;
    });

    const tbody = document.getElementById("schedule-tbody");
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" style="color:var(--text-muted);">Nenhuma sessão para este filtro.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows
      .map((s) => {
        const subj = getSubject(s.subjectId);
        const done = !!state.sessionDone[s.id];
        const st = state.sessionStats[s.id] || { q: "", a: "" };
        const qVal = Number(st.q) || 0;
        const aVal = Number(st.a) || 0;
        const pctText = qVal > 0 ? `${Math.round((aVal / qVal) * 100)}%` : "—";
        return `
          <tr>
            <td>
              <label class="sess-check ${done ? "checked" : ""}">
                <input type="checkbox" data-sess="${esc(s.id)}" ${done ? "checked" : ""} aria-label="Marcar sessão ${esc(s.focus)} como concluída">
              </label>
            </td>
            <td><strong>S${String(s.week).padStart(2, "0")}</strong></td>
            <td><span class="badge badge-neutral">${esc(s.slot)}</span> ${esc(s.date)}</td>
            <td><span class="badge badge-primary">${esc(subj.short)}</span></td>
            <td style="${done ? "text-decoration:line-through;color:var(--text-muted);" : ""}">${esc(s.focus)}</td>
            <td><input class="mini-input" type="number" min="0" data-sq="${esc(s.id)}" value="${esc(st.q)}" placeholder="0" aria-label="Questões feitas na sessão ${esc(s.focus)}"></td>
            <td><input class="mini-input" type="number" min="0" data-sa="${esc(s.id)}" value="${esc(st.a)}" placeholder="0" aria-label="Acertos na sessão ${esc(s.focus)}"></td>
            <td data-spct="${esc(s.id)}">${pctText}</td>
          </tr>`;
      })
      .join("");

    tbody.querySelectorAll("[data-sess]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.dataset.sess;
        if (cb.checked) state.sessionDone[id] = true;
        else delete state.sessionDone[id];
        saveState();
        renderSchedule();
      });
    });

    const handleStatInput = (id, field, val) => {
      state.sessionStats[id] = { ...(state.sessionStats[id] || {}), [field]: val };
      saveState();
      const st = state.sessionStats[id];
      const qVal = Number(st.q) || 0;
      const aVal = Number(st.a) || 0;
      const cell = tbody.querySelector(`[data-spct="${id}"]`);
      if (cell) cell.textContent = qVal > 0 ? `${Math.round((aVal / qVal) * 100)}%` : "—";
      updateGlobalStats();
    };

    tbody.querySelectorAll("[data-sq]").forEach((inp) => {
      inp.addEventListener("input", () => handleStatInput(inp.dataset.sq, "q", inp.value));
    });
    tbody.querySelectorAll("[data-sa]").forEach((inp) => {
      inp.addEventListener("input", () => handleStatInput(inp.dataset.sa, "a", inp.value));
    });
  }

  function renderVideos() {
    updateGlobalStats();
    const filtersEl = document.getElementById("video-filters");
    const opts = [{ id: "all", short: "Todas" }, ...DATA.subjects];
    filtersEl.innerHTML = opts
      .map(
        (s) =>
          `<button class="pill-btn ${videoSubjectFilter === s.id ? "active" : ""}" data-vfilter="${esc(s.id)}" type="button" aria-pressed="${videoSubjectFilter === s.id}">${esc(s.short)}</button>`
      )
      .join("");
    filtersEl.querySelectorAll("[data-vfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        videoSubjectFilter = btn.dataset.vfilter;
        renderVideos();
      });
    });

    const hideWatched = document.getElementById("video-hide-watched").checked;
    const videos = getAllVideos().filter((v) => {
      if (videoSubjectFilter !== "all" && getSubjId(v) !== videoSubjectFilter) return false;
      if (hideWatched && state.watchedVideos[v.id]) return false;
      return true;
    });

    const grid = document.getElementById("video-grid");
    if (videos.length === 0) {
      grid.innerHTML = `<div class="info-note">Nenhuma videoaula neste filtro.</div>`;
      return;
    }

    grid.innerHTML = videos
      .map((v) => {
        const subj = getSubject(getSubjId(v));
        const watched = !!state.watchedVideos[v.id];
        const hasEmbed = !!v.ytId;
        const thumbHtml = hasEmbed
          ? `<img src="https://i.ytimg.com/vi/${esc(v.ytId)}/hqdefault.jpg" alt="" aria-hidden="true" loading="lazy">`
          : `<div style="color:#cbd5e1;font-weight:700;padding:18px;text-align:center;">${esc(subj.name)}</div>`;
        const delBtn = v.custom
          ? `<button class="btn btn-sm btn-danger" data-del-vid="${esc(v.id)}" type="button" aria-label="Excluir vídeo ${esc(v.title)}">Excluir</button>`
          : "";
        return `
          <article class="video-card ${watched ? "watched" : ""}">
            <div class="video-thumb" data-play-vid="${esc(v.id)}" role="button" tabindex="0" aria-label="${hasEmbed ? "Assistir" : "Buscar"} vídeo: ${esc(v.title)}">
              ${thumbHtml}
              <div class="video-play-overlay">
                <span class="play-circle">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
                </span>
              </div>
              <span class="video-dur">${esc(v.dur || "Aula")}</span>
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
                  <input type="checkbox" data-watch-vid="${esc(v.id)}" ${watched ? "checked" : ""} aria-label="Marcar vídeo ${esc(v.title)} como assistido">
                  Assistido
                </label>
                <div style="display:flex;gap:6px;">
                  ${delBtn}
                  <button class="btn btn-sm btn-primary" data-play-vid="${esc(v.id)}" type="button" aria-label="${hasEmbed ? "Assistir" : "Buscar no YouTube"}: ${esc(v.title)}">${hasEmbed ? "Assistir" : "Buscar"}</button>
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
      el.addEventListener("keydown", (ev) => {
        if ((ev.key === "Enter" || ev.key === " ") && el.classList.contains("video-thumb")) {
          ev.preventDefault();
          el.click();
        }
      });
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
        <iframe src="https://www.youtube.com/embed/${esc(video.ytId)}?rel=0" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <span class="kpi-meta">${esc(video.channel || "YouTube")}</span>
        <a class="btn btn-sm" href="https://www.youtube.com/watch?v=${esc(video.ytId)}" target="_blank" rel="noopener noreferrer">Abrir no YouTube</a>
      </div>`;
    const modalEl = document.getElementById("video-modal");
    modalEl.classList.add("open");
    modalEl.removeAttribute("aria-hidden");
    document.getElementById("modal-close").focus();
  }

  function closeVideoModal() {
    const modalEl = document.getElementById("video-modal");
    if (!modalEl.classList.contains("open")) return;
    modalEl.classList.remove("open");
    modalEl.setAttribute("aria-hidden", "true");
    document.getElementById("modal-body").innerHTML = "";
    document.querySelector(".video-thumb")?.focus();
  }

  function getFilteredDeck() {
    const reviewOnly = document.getElementById("fc-review-only").checked;
    const srMode = document.getElementById("fc-sr-mode")?.checked;
    let deck = getAllFlashcards().filter((c) => {
      if (fcSubjectFilter !== "all" && getSubjId(c) !== fcSubjectFilter) return false;
      if (reviewOnly && state.fcStatus[c.id] !== "revisar") return false;
      if (srMode && !fcIsDue(c.id)) return false;
      return true;
    });
    if (srMode) {
      deck = [...deck].sort((a, b) => {
        const da = state.fcSR[a.id]?.due || "";
        const db = state.fcSR[b.id]?.due || "";
        return da < db ? -1 : da > db ? 1 : 0;
      });
    }
    if (fcDeckOrder) {
      const map = new Map(deck.map((c) => [c.id, c]));
      const ordered = fcDeckOrder.map((id) => map.get(id)).filter(Boolean);
      const extras = deck.filter((c) => !fcDeckOrder.includes(c.id));
      deck = [...ordered, ...extras];
    }
    return deck;
  }

  function renderFlashcard() {
    updateGlobalStats();
    const deck = getFilteredDeck();
    const cardEl = document.getElementById("flashcard");
    const delBtn = document.getElementById("fc-delete-custom");
    cardEl.classList.remove("flipped");
    cardEl.setAttribute("aria-pressed", "false");
    cardEl.querySelector(".flashcard-back").setAttribute("aria-hidden", "true");
    cardEl.querySelector(".flashcard-face:not(.flashcard-back)").removeAttribute("aria-hidden");

    if (deck.length === 0) {
      document.getElementById("fc-counter").textContent = "0 / 0";
      document.getElementById("fc-front-badge").textContent = "Vazio";
      document.getElementById("fc-back-badge").textContent = "Vazio";
      document.getElementById("fc-question").textContent = "Nenhum flashcard para o filtro atual.";
      document.getElementById("fc-answer").textContent = "—";
      delBtn.hidden = true;
      const srOn = document.getElementById("fc-sr-mode")?.checked;
      document.getElementById("fc-status").textContent = srOn
        ? "Nada vencido para hoje. Volte amanhã ou desmarque a revisão espaçada."
        : "Nenhum card neste filtro. Troque a disciplina ou desmarque “Apenas marcados para revisar”.";
      const prog = document.getElementById("fc-progress");
      prog.setAttribute("aria-valuenow", "0");
      document.getElementById("fc-progress-fill").style.width = "0%";
      renderFcSummary();
      renderFcGrid(deck);
      return;
    }

    if (fcIndex >= deck.length) fcIndex = 0;
    if (fcIndex < 0) fcIndex = deck.length - 1;
    const card = deck[fcIndex];
    const subj = getSubject(getSubjId(card));
    const st = state.fcStatus[card.id];
    const stLabel = st === "revisar" ? " • Revisar" : st === "dominado" ? " • Dominado" : "";

    document.getElementById("fc-counter").textContent = `${fcIndex + 1} / ${deck.length}`;
    document.getElementById("fc-front-badge").textContent = subj.short + stLabel;
    document.getElementById("fc-back-badge").textContent = subj.short;
    document.getElementById("fc-question").textContent = card.q;
    document.getElementById("fc-answer").textContent = card.a;
    delBtn.hidden = !card.custom;

    const pct = Math.round(((fcIndex + 1) / deck.length) * 100);
    document.getElementById("fc-progress").setAttribute("aria-valuenow", String(pct));
    document.getElementById("fc-progress-fill").style.width = pct + "%";
    const done = deck.filter((c) => state.fcStatus[c.id] === "dominado").length;
    const review = deck.filter((c) => state.fcStatus[c.id] === "revisar").length;
    const srOn2 = document.getElementById("fc-sr-mode")?.checked;
    const srText = srOn2 ? ` · revisão: ${fcDueLabel(card.id)}` : "";
    document.getElementById("fc-status").textContent =
      `${subj.name} · card ${fcIndex + 1} de ${deck.length} · ${done} dominados · ${review} para revisar${srText}`;

    renderFcSummary();
    renderFcGrid(deck);
  }

  function renderFcSummary() {
    const wrap = document.getElementById("fc-summary");
    if (!wrap) return;
    const all = getAllFlashcards();
    const chips = [`<button type="button" class="fc-chip ${fcSubjectFilter === "all" ? "active" : ""}" data-fc-subj="all" aria-pressed="${fcSubjectFilter === "all"}">Todas <span class="fc-chip-count">${all.length}</span></button>`];
    DATA.subjects.forEach((s) => {
      const cards = all.filter((c) => getSubjId(c) === s.id);
      const review = cards.filter((c) => state.fcStatus[c.id] === "revisar").length;
      const active = fcSubjectFilter === s.id ? " active" : "";
      chips.push(
        `<button type="button" class="fc-chip${active}" data-fc-subj="${esc(s.id)}" aria-pressed="${fcSubjectFilter === s.id}" aria-label="Estudar flashcards de ${esc(s.name)}">${esc(s.short)} <span class="fc-chip-count">${cards.length}</span>${review ? `<span class="fc-chip-review">${review} revisar</span>` : ""}</button>`
      );
    });
    wrap.innerHTML = chips.join("");
    wrap.querySelectorAll("[data-fc-subj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        fcSubjectFilter = btn.dataset.fcSubj;
        const sel = document.getElementById("fc-subject-filter");
        if (sel) sel.value = fcSubjectFilter;
        fcIndex = 0;
        renderFlashcard();
      });
    });
  }

  function renderFcGrid(deck) {
    const grid = document.getElementById("fc-grid");
    if (!grid) return;
    document.getElementById("fc-list-count").textContent = `${deck.length} ${deck.length === 1 ? "card" : "cards"}`;
    if (!deck.length) {
      grid.innerHTML = `<p style="color:var(--text-muted);font-size:13.5px;">Nenhum card neste filtro.</p>`;
      return;
    }
    grid.innerHTML = deck
      .map((c, i) => {
        const subj = getSubject(getSubjId(c));
        const st = state.fcStatus[c.id];
        const badge =
          st === "dominado"
            ? `<span class="badge badge-teal">Dominado</span>`
            : st === "revisar"
              ? `<span class="badge badge-red">Revisar</span>`
              : `<span class="badge badge-neutral">Novo</span>`;
        const dueBadge = fcIsDue(c.id) ? `<span class="badge badge-teal">Revisar hoje</span>` : "";
        const editBtn = c.custom
          ? `<button type="button" class="fc-mini-btn" data-fc-edit="${esc(c.id)}" aria-label="Editar flashcard: ${esc(c.q)}">Editar</button>`
          : `<span class="badge badge-neutral">Exemplo</span>`;
        const delBtn = c.custom
          ? `<button type="button" class="fc-mini-btn danger" data-fc-delete="${esc(c.id)}" aria-label="Excluir flashcard: ${esc(c.q)}">Excluir</button>`
          : "";
        return `<div class="fc-mini ${i === fcIndex ? "current" : ""} ${fcIsDue(c.id) ? "due" : ""}" role="group" aria-label="Flashcard de ${esc(subj.name)}"><button type="button" class="fc-mini-main" data-fc-jump="${i}" aria-label="Estudar: ${esc(c.q)}" style="all:unset;cursor:pointer;display:flex;flex-direction:column;gap:8px;flex:1;width:100%;"><span class="fc-mini-q">${esc(c.q)}</span><span class="fc-mini-meta"><span class="badge badge-primary">${esc(subj.short)}</span>${badge}${dueBadge}</span></button><span class="fc-mini-actions">${editBtn}${delBtn}</span></div>`;
      })
      .join("");
    grid.querySelectorAll("[data-fc-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        fcIndex = Number(btn.dataset.fcJump);
        renderFlashcard();
        document.getElementById("flashcard").focus();
      });
    });
    grid.querySelectorAll("[data-fc-edit]").forEach((btn) => {
      btn.addEventListener("click", () => startEditFlashcard(btn.dataset.fcEdit));
    });
    grid.querySelectorAll("[data-fc-delete]").forEach((btn) => {
      btn.addEventListener("click", () => deleteFlashcardById(btn.dataset.fcDelete));
    });
  }

  function startEditFlashcard(id) {
    const card = getAllFlashcards().find((c) => c.id === id);
    if (!card) return;
    document.getElementById("fc-edit-id").value = id;
    document.getElementById("fc-new-subj").value = getSubjId(card);
    document.getElementById("fc-new-q").value = card.q;
    document.getElementById("fc-new-a").value = card.a;
    document.getElementById("fc-form-title").textContent = "Editar Flashcard";
    document.getElementById("fc-form-submit").textContent = "Salvar alterações";
    document.getElementById("fc-edit-cancel").hidden = false;
    document.getElementById("fc-new-q").focus();
    document.getElementById("fc-form").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function resetFcForm() {
    document.getElementById("fc-edit-id").value = "";
    document.getElementById("fc-form").reset();
    document.getElementById("fc-form-title").textContent = "Criar Novo Flashcard";
    document.getElementById("fc-form-submit").textContent = "Adicionar flashcard";
    document.getElementById("fc-edit-cancel").hidden = true;
  }

  function deleteFlashcardById(id) {
    const card = getAllFlashcards().find((c) => c.id === id);
    if (!card || !card.custom) return;
    if (!window.confirm(`Excluir o flashcard "${card.q}"?`)) return;
    state.customFlashcards = state.customFlashcards.filter((x) => x.id !== id);
    delete state.fcStatus[id];
    delete state.fcSR[id];
    saveState();
    if (document.getElementById("fc-edit-id").value === id) resetFcForm();
    renderFlashcard();
    toast("Flashcard excluído.");
  }

  function updateDiscursivaCalc() {
    const nc = parseFloat(document.getElementById("disc-nc").value);
    const ne = parseInt(document.getElementById("disc-ne").value, 10);
    const tl = Math.max(1, parseInt(document.getElementById("disc-tl").value, 10));
    const k = parseFloat(document.getElementById("disc-k").value);
    const cut = parseFloat(document.getElementById("disc-cut").value);

    document.getElementById("disc-nc-val").textContent = nc.toFixed(1).replace(".", ",");
    document.getElementById("disc-ne-val").textContent = String(ne);
    document.getElementById("disc-tl-val").textContent = String(tl);
    document.getElementById("disc-k-val").textContent = String(k).replace(".", ",");
    document.getElementById("disc-cut-val").textContent = cut.toFixed(1).replace(".", ",");

    const discount = (k * ne) / tl;
    const maxScore = DATA.meta.essayMaxScore || 20;
    const score = Math.max(0, Math.min(maxScore, nc - discount));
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
    const maxLines = DATA.meta.essayMaxLines || 15;
    const txt = document.getElementById("disc-draft").value;
    const lines = txt.length === 0 ? 0 : txt.split("\n").length;
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    const linesBadge = document.getElementById("disc-lines");
    linesBadge.textContent = `${lines} / ${maxLines} linhas`;
    linesBadge.className = lines > maxLines ? "badge badge-red" : "badge badge-primary";
    if (lines > maxLines) linesBadge.setAttribute("aria-live", "polite");
    else linesBadge.removeAttribute("aria-live");
    document.getElementById("disc-words").textContent = `${words} palavras`;
    document.getElementById("disc-chars").textContent = `${txt.length} caracteres`;
  }

  function renderRevisao() {
    updateGlobalStats();

    const revTopicsEl = document.getElementById("review-topics-list");
    const revTopics = getAllTopics().filter((t) => state.topicStatus[t.id] === "revisar");
    if (revTopics.length === 0) {
      revTopicsEl.innerHTML = `<div class="info-note" style="margin:0;">Nenhum tópico marcado como "Revisar" no Guia 80/20.</div>`;
    } else {
      revTopicsEl.innerHTML = revTopics
        .map(
          (t) => `
          <div class="review-item">
            <div>
              <strong style="display:block;font-size:13px;">${esc(t.title)}</strong>
              <span class="badge badge-amber">${esc(t.subjectName)}</span>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn btn-sm" data-open-topic-subj="${esc(t.subjectId)}" type="button" aria-label="Abrir tópico ${esc(t.title)} no guia da disciplina">Abrir</button>
              <button class="btn btn-sm btn-teal" data-done-topic="${esc(t.id)}" type="button" aria-label="Marcar tópico ${esc(t.title)} como dominado">Dominar</button>
            </div>
          </div>`
        )
        .join("");

      revTopicsEl.querySelectorAll("[data-open-topic-subj]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeSubjectId = btn.dataset.openTopicSubj;
          switchView("disciplinas");
        });
      });
      revTopicsEl.querySelectorAll("[data-done-topic]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.topicStatus[btn.dataset.doneTopic] = "dominado";
          saveState();
          renderRevisao();
          toast("Tópico marcado como dominado.");
        });
      });
    }

    const revFcEl = document.getElementById("review-fc-list");
    const revCards = getAllFlashcards().filter((c) => state.fcStatus[c.id] === "revisar");
    if (revCards.length === 0) {
      revFcEl.innerHTML = `<div class="info-note" style="margin:0;">Nenhum flashcard pendente de revisão.</div>`;
    } else {
      revFcEl.innerHTML = revCards
        .map(
          (c) => `
          <div class="review-item">
            <div>
              <strong style="display:block;font-size:13px;">${esc(c.q)}</strong>
              <span class="badge badge-amber">${esc(getSubject(getSubjId(c)).short)}</span>
            </div>
            <button class="btn btn-sm" data-open-fc="${esc(c.id)}" type="button" aria-label="Praticar flashcard: ${esc(c.q)}">Praticar</button>
          </div>`
        )
        .join("");

      revFcEl.querySelectorAll("[data-open-fc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          fcSubjectFilter = "all";
          document.getElementById("fc-subject-filter").value = "all";
          document.getElementById("fc-review-only").checked = true;
          const deck = getFilteredDeck();
          const idx = deck.findIndex((x) => x.id === btn.dataset.openFc);
          fcIndex = idx >= 0 ? idx : 0;
          switchView("flashcards");
        });
      });
    }

    const simBody = document.getElementById("sim-tbody");
    const simChart = document.getElementById("sim-chart");
    if (state.simulados.length === 0) {
      simBody.innerHTML = `<tr><td colspan="7" style="color:var(--text-muted);">Nenhum simulado registrado ainda.</td></tr>`;
      simChart.innerHTML = `<div class="info-note" style="margin:0;">Registre seu primeiro simulado para acompanhar a curva de acertos.</div>`;
    } else {
      simBody.innerHTML = state.simulados
        .map((s) => {
          const pct = Math.round((Number(s.hits) / Math.max(1, Number(s.total))) * 100);
          const badge = pct >= 75 ? "badge-green" : pct >= 50 ? "badge-amber" : "badge-red";
          return `
            <tr>
              <td>${esc(formatDateBR(s.date))}</td>
              <td><strong>${esc(s.name)}</strong></td>
              <td>${esc(s.hits)} / ${esc(s.total)}</td>
              <td><span class="badge ${badge}">${pct}%</span></td>
              <td>${esc(s.time || "—")}</td>
              <td>${esc(s.notes || "—")}</td>
              <td><button class="btn btn-sm btn-danger" data-del-sim="${esc(s.id)}" type="button" aria-label="Excluir simulado ${esc(s.name)}">Excluir</button></td>
            </tr>`;
        })
        .join("");

      simChart.innerHTML = state.simulados
        .slice(0, 8)
        .map((s) => {
          const pct = Math.round((Number(s.hits) / Math.max(1, Number(s.total))) * 100);
          const color = pct >= 75 ? "var(--green)" : pct >= 50 ? "var(--amber)" : "var(--red)";
          return `
            <div class="bar-row" style="cursor:default;">
              <div class="bar-label">${esc(s.name)}</div>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${color};"></div></div>
              <div class="bar-val">${pct}%</div>
            </div>`;
        })
        .join("");

      simBody.querySelectorAll("[data-del-sim]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.simulados = state.simulados.filter((x) => x.id !== btn.dataset.delSim);
          saveState();
          renderRevisao();
          toast("Simulado removido.");
        });
      });
    }

    const q = document.getElementById("err-search").value.trim().toLowerCase();
    const errBody = document.getElementById("err-tbody");
    const filteredErrs = state.errors.filter((e) => {
      if (!q) return true;
      const subj = getSubject(getSubjId(e)).name.toLowerCase();
      return subj.includes(q) || e.topic.toLowerCase().includes(q) || e.note.toLowerCase().includes(q);
    });

    if (filteredErrs.length === 0) {
      errBody.innerHTML = `<tr><td colspan="4" style="color:var(--text-muted);">Nenhum erro registrado.</td></tr>`;
    } else {
      errBody.innerHTML = filteredErrs
        .map((e) => {
          const subj = getSubject(getSubjId(e));
          return `
            <tr>
              <td><span class="badge badge-primary">${esc(subj.short)}</span></td>
              <td><strong>${esc(e.topic)}</strong></td>
              <td>${esc(e.note)}</td>
              <td><button class="btn btn-sm btn-danger" data-del-err="${esc(e.id)}" type="button" aria-label="Excluir erro do tópico ${esc(e.topic)}">Excluir</button></td>
            </tr>`;
        })
        .join("");

      errBody.querySelectorAll("[data-del-err]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.errors = state.errors.filter((x) => x.id !== btn.dataset.delErr);
          saveState();
          renderRevisao();
          toast("Erro removido.");
        });
      });
    }
  }

  function populateSelects() {
    const subjOptions = DATA.subjects
      .map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
      .join("");
    ["v-subject", "fc-new-subj", "err-subject"].forEach((id) => {
      document.getElementById(id).innerHTML = subjOptions;
    });
    const allOpt = `<option value="all">Todas as disciplinas</option>` + subjOptions;
    document.getElementById("fc-subject-filter").innerHTML = allOpt;
    document.getElementById("schedule-subject-filter").innerHTML = allOpt;
  }

  function initEvents() {
    document.querySelectorAll("#sidebar-nav .nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebar-overlay");
    document.getElementById("menu-btn").addEventListener("click", () => {
      const isOpen = sidebar.classList.toggle("open");
      overlay.classList.toggle("open", isOpen);
      document.getElementById("menu-btn").setAttribute("aria-expanded", String(isOpen));
      document.getElementById("menu-btn").setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    });
    overlay.addEventListener("click", () => {
      sidebar.classList.remove("open");
      overlay.classList.remove("open");
      document.getElementById("menu-btn").setAttribute("aria-expanded", "false");
      document.getElementById("menu-btn").setAttribute("aria-label", "Abrir menu");
    });

    document.getElementById("theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
    });

    document.getElementById("export-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "backup-plataforma-pcto.json";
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
          state = normalizeState(JSON.parse(reader.result));
          saveState();
          applyTheme();
          document.getElementById("disc-draft").value = state.discDraft;
          updateDraftCounts();
          switchView(activeView);
          toast("Backup importado.");
        } catch {
          toast("Arquivo JSON inválido.");
        }
      };
      reader.readAsText(file);
      ev.target.value = "";
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
      if (!confirm("Apagar todo o progresso salvo neste navegador?")) return;
      state = cloneDefaults();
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
            (t) => t.title.toLowerCase().includes(q) || t.body.toLowerCase().includes(q)
          )
      );
      if (foundSubj) {
        activeSubjectId = foundSubj.id;
        switchView("disciplinas");
        toast(`Exibindo ${foundSubj.short}`);
        return;
      }

      const foundVid = getAllVideos().find((v) => v.title.toLowerCase().includes(q));
      if (foundVid) {
        videoSubjectFilter = getSubjId(foundVid);
        switchView("videos");
        toast(`Filtrando vídeos de ${getSubject(videoSubjectFilter).short}`);
        return;
      }

      const foundFc = getAllFlashcards().find(
        (c) => c.q.toLowerCase().includes(q) || c.a.toLowerCase().includes(q)
      );
      if (foundFc) {
        fcSubjectFilter = getSubjId(foundFc);
        document.getElementById("fc-subject-filter").value = fcSubjectFilter;
        document.getElementById("fc-review-only").checked = false;
        const deck = getFilteredDeck();
        const idx = deck.findIndex((c) => c.id === foundFc.id);
        fcIndex = idx >= 0 ? idx : 0;
        switchView("flashcards");
        return;
      }

      const foundErr = state.errors.find(
        (e) => e.topic.toLowerCase().includes(q) || e.note.toLowerCase().includes(q)
      );
      if (foundErr) {
        document.getElementById("err-search").value = q;
        switchView("revisao");
        return;
      }

      toast("Nenhum item encontrado para a busca.");
    });

    document.getElementById("timer-toggle").addEventListener("click", () => {
      if (timerInterval) pauseTimer("Pausado");
      else startTimer();
    });
    document.getElementById("timer-reset").addEventListener("click", () => {
      pauseTimer("Pronto");
      timerSeconds = TIMER_PHASES[activeTimerPhase].minutes * 60;
      renderTimer();
    });
    document.getElementById("timer-next").addEventListener("click", () => {
      pauseTimer("Pronto");
      activeTimerPhase = (activeTimerPhase + 1) % TIMER_PHASES.length;
      timerSeconds = TIMER_PHASES[activeTimerPhase].minutes * 60;
      renderTimer();
    });

    document.getElementById("schedule-subject-filter").addEventListener("change", (ev) => {
      scheduleSubjectFilter = ev.target.value;
      renderSchedule();
    });
    document.getElementById("schedule-pending-only").addEventListener("change", renderSchedule);

    document.getElementById("video-hide-watched").addEventListener("change", renderVideos);
    document.getElementById("video-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const url = document.getElementById("v-url").value.trim();
      const ytId = extractYouTubeId(url);
      if (!ytId) {
        toast("Cole uma URL válida do YouTube (watch?v=..., youtu.be/... ou shorts/...).");
        return;
      }
      state.customVideos.unshift({
        id: "cv-" + Date.now(),
        subjectId: document.getElementById("v-subject").value,
        title: document.getElementById("v-title").value.trim(),
        channel: document.getElementById("v-channel").value.trim() || "YouTube",
        dur: document.getElementById("v-dur").value.trim() || "Vídeo",
        ytId,
        custom: true
      });
      saveState();
      ev.target.reset();
      renderVideos();
      toast("Vídeo salvo no player.");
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
    document.getElementById("fc-sr-mode").addEventListener("change", () => {
      fcIndex = 0;
      renderFlashcard();
    });
    document.getElementById("fc-review-only").addEventListener("change", () => {
      fcIndex = 0;
      renderFlashcard();
    });
    const flipFlashcard = () => {
      const card = document.getElementById("flashcard");
      const flipped = card.classList.toggle("flipped");
      card.setAttribute("aria-pressed", String(flipped));
      const back = card.querySelector(".flashcard-back");
      const front = card.querySelector(".flashcard-face:not(.flashcard-back)");
      if (flipped) {
        back.removeAttribute("aria-hidden");
        front.setAttribute("aria-hidden", "true");
      } else {
        back.setAttribute("aria-hidden", "true");
        front.removeAttribute("aria-hidden");
      }
    };
    document.getElementById("flashcard").addEventListener("click", flipFlashcard);
    document.getElementById("flashcard").addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); flipFlashcard(); }
    });
    document.getElementById("fc-flip-btn").addEventListener("click", flipFlashcard);
    document.getElementById("fc-prev").addEventListener("click", () => {
      fcIndex -= 1;
      renderFlashcard();
    });
    document.getElementById("fc-next").addEventListener("click", () => {
      fcIndex += 1;
      renderFlashcard();
    });
    document.getElementById("fc-shuffle").addEventListener("click", () => {
      const ids = getFilteredDeck().map((c) => c.id);
      for (let i = ids.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      fcDeckOrder = ids;
      fcIndex = 0;
      renderFlashcard();
      toast("Baralho embaralhado.");
    });
    // Atalhos de teclado da tela de flashcards (fora de campos de texto/select)
    document.addEventListener("keydown", (ev) => {
      const fcView = document.getElementById("view-flashcards");
      if (!fcView || !fcView.classList.contains("active")) return;
      const tag = (ev.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "select" || tag === "textarea") return;
      if (ev.key === " " && ev.target.id !== "flashcard") {
        ev.preventDefault();
        flipFlashcard();
      } else if (ev.key === "1") {
        document.getElementById("fc-mark-done").click();
      } else if (ev.key === "2") {
        document.getElementById("fc-mark-review").click();
      } else if (ev.key === "ArrowRight") {
        document.getElementById("fc-next").click();
      } else if (ev.key === "ArrowLeft") {
        document.getElementById("fc-prev").click();
      }
    });
    document.getElementById("fc-mark-review").addEventListener("click", () => {
      const deck = getFilteredDeck();
      if (!deck[fcIndex]) return;
      const cardId = deck[fcIndex].id;
      state.fcStatus[cardId] = "revisar";
      fcGradeCard(cardId, false);
      saveState();
      fcIndex += 1;
      renderFlashcard();
      toast("Marcado para revisão.");
    });
    document.getElementById("fc-mark-done").addEventListener("click", () => {
      const deck = getFilteredDeck();
      if (!deck[fcIndex]) return;
      const cardId = deck[fcIndex].id;
      state.fcStatus[cardId] = "dominado";
      fcGradeCard(cardId, true);
      saveState();
      fcIndex += 1;
      renderFlashcard();
      toast("Flashcard dominado.");
    });
    document.getElementById("fc-delete-custom").addEventListener("click", () => {
      const deck = getFilteredDeck();
      const card = deck[fcIndex];
      if (!card || !card.custom) return;
      deleteFlashcardById(card.id);
    });
    document.getElementById("fc-edit-cancel").addEventListener("click", () => {
      resetFcForm();
    });
    document.getElementById("fc-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const editId = document.getElementById("fc-edit-id").value;
      const subjectId = document.getElementById("fc-new-subj").value;
      const q = document.getElementById("fc-new-q").value.trim();
      const a = document.getElementById("fc-new-a").value.trim();
      if (editId) {
        const idx = state.customFlashcards.findIndex((x) => x.id === editId);
        if (idx >= 0) {
          state.customFlashcards[idx] = { ...state.customFlashcards[idx], subjectId, q, a };
          saveState();
          resetFcForm();
          fcSubjectFilter = "all";
          document.getElementById("fc-subject-filter").value = "all";
          const deckNow = getFilteredDeck();
          const pos = deckNow.findIndex((c) => c.id === editId);
          fcIndex = pos >= 0 ? pos : 0;
          renderFlashcard();
          toast("Flashcard atualizado.");
          return;
        }
        toast("Card de exemplo não pode ser editado. Crie um card próprio para editar.");
        resetFcForm();
        return;
      }
      state.customFlashcards.push({
        id: "cfc-" + Date.now(),
        subjectId,
        q,
        a,
        custom: true
      });
      saveState();
      resetFcForm();
      fcIndex = Math.max(0, getFilteredDeck().length - 1);
      renderFlashcard();
      toast("Flashcard criado.");
    });

    ["disc-nc", "disc-ne", "disc-tl", "disc-k", "disc-cut"].forEach((id) => {
      document.getElementById(id).addEventListener("input", updateDiscursivaCalc);
    });

    const draftEl = document.getElementById("disc-draft");
    draftEl.value = state.discDraft;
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
      const total = Math.max(1, Number(document.getElementById("sim-total").value) || 80);
      const hits = Math.min(total, Math.max(0, Number(document.getElementById("sim-hits").value) || 0));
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
      renderRevisao();
      toast("Simulado registrado.");
    });

    document.getElementById("err-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      state.errors.unshift({
        id: "err-" + Date.now(),
        subjectId: document.getElementById("err-subject").value,
        topic: document.getElementById("err-topic").value.trim(),
        note: document.getElementById("err-note").value.trim()
      });
      saveState();
      ev.target.reset();
      renderRevisao();
      toast("Erro adicionado ao caderno.");
    });
    document.getElementById("err-search").addEventListener("input", renderRevisao);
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
