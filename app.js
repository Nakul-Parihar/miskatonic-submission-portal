/* Miskatonic Cursed Submission Portal — core logic & instability engine */
(function () {
  const TOTAL_MS = 120_000; // 02:00.00 simulated deadline

  const MOCK_FILES = {
    thesis: { name: "thesis_FINAL_v9_REAL.pdf", size: 2483120, weightKg: 2.6, kind: "pdf", haunted: false },
    archive: { name: "definitely_works_no_bugs.zip", size: 8914048, weightKg: 3.1, kind: "zip", haunted: true },
    diagram: { name: "proof_of_effort_3am.png", size: 614220, weightKg: 1.4, kind: "img", haunted: false },
    notes: { name: "apology_to_prof_redacted.txt", size: 14822, weightKg: 0.9, kind: "txt", haunted: true },
  };

  const PROCTOR_LINES = {
    0: [
      '"Hurry up. The database gets... cranky after midnight."',
      '"I can see your cursor hesitating. Interesting."',
      '"Remember: formatting errors invoke the rubric beast."',
    ],
    1: [
      '"Clock is slipping. Did you check if your ZIP is cursed?"',
      '"Why are the form borders breathing? Ignore it."',
      '"Autosave ran. It saved a blank page. Just kidding."',
    ],
    2: [
      '"Tick. Tock. The compiler smells fear and caffeine."',
      '"DO NOT BLINK. The submit button is feeling shy."',
      '"Only a tiny bit of packet rot left. Keep clicking!"',
    ],
    3: [
      '"PRESS SUBMIT RIGHT NOW. IT IS WAKING UP!!"',
      '"00:00 IS NOT A DEADLINE, IT IS A HUNGER."',
      '"THE ARCHIVE JAWS ARE OPENING—HURRY!!"',
    ],
  };

  const TOAST_MESSAGES = [
    ["NOTICE: Session clock drifted 4.2 centuries.", false],
    ["AUTOSAVE: Saved your sighs to /dev/null.", false],
    ["PROF. REDACTED is staring at your draft...", true],
    ["WARNING: Margin pixels are migrating left.", false],
    ["LMS_NODE: Crypt-04 requests a sacrifice (or .PDF).", true],
    ["SPELLCHECK: Found 404 regrets in your notes.", false],
    ["IT HELP: Have you tried exorcising your browser?", false],
  ];

  const PLEDGE_MUTATIONS = [
    "I solemnly swear this work is my own and was not copied from an ancient tome, cursed forum, or parallel timeline.",
    "I confirm that any demon summoned during debugging was properly credited in Appendix Z.",
    "I waive my right to complain when the grading script awards me 42/100 out of spite.",
    "I certify these bytes were forged under harsh fluorescent lighting with minimal sleep.",
  ];

  const CALCULUS_PROBLEMS = [
    {
      prompt: "Evaluate:  ∫₀^π  (x · sin(x)) / (1 + cos²(x)) dx",
      hint: "Hint: Use symmetry x → π - x. Exact form (e.g. pi^2/4)",
      answers: ["pi^2/4", "(pi^2)/4", "pi*pi/4", "0.25pi^2", "2.467"],
    },
    {
      prompt: "Compute:  lim_{x → 0}  (sin(x) − x + x³/6) / x⁵",
      hint: "Hint: Expand sin(x) Maclaurin series. Exact fraction (e.g. 1/120)",
      answers: ["1/120", "0.00833"],
    },
    {
      prompt: "Evaluate:  ∫₀^∞  x³ · e^(−x) dx",
      hint: "Hint: Gamma function Γ(4). Enter exact integer",
      answers: ["6"],
    },
    {
      prompt: "If f(x) = x^(x²) for x > 0, find f'(1)",
      hint: "Hint: Use logarithmic differentiation. Enter exact integer",
      answers: ["1"],
    },
    {
      prompt: "Evaluate:  ∫₁^e  (ln(x))² dx",
      hint: "Hint: Integration by parts twice. Exact form (e.g. e-2)",
      answers: ["e-2"],
    },
  ];

  const PHANTOM_CLOCKS = ["00:00.00", "??:??.??", "66:66.66", "NO:PE.00", "ER:RR.04"];

  const WHISPER_PROMPTS = [
    "SYSTEM CHECK: Are you absolutely certain you are still enrolled in this reality?",
    "PROCTOR ALERT: Your cursor hesitated for 0.4s. Are you cheating with a calculator?",
    "IT NOTICE: Mandatory sanity ping. Confirm you have not been replaced by a bot.",
    "WARNING: You are breathing too loudly near the microphone. Apologize?",
  ];

  const PHASE_META = [
    { badge: "NOMINAL?", mood: "BORED", whisper: "clock synced to basement quartz crystal" },
    { badge: "UNSTABLE", mood: "RESTLESS", whisper: "minor temporal drift detected" },
    { badge: "HAUNTED", mood: "HUNGRY", whisper: "database teeth are chattering" },
    { badge: "MELTDOWN", mood: "FERAL", whisper: "SUBMIT BEFORE IT SEES YOU" },
  ];

  const state = {
    remainingMs: TOTAL_MS,
    status: "active", // active | transmitting | submitted | locked
    instability: "unhinged", // mild | cursed | unhinged
    phase: 0,
    files: [],
    lastFrame: performance.now(),
    tick: 0,
    lastSec: 120,
    pointer: { x: window.innerWidth / 2, y: window.innerHeight / 2, normX: 0, normY: 0 },
    dropHovered: false,
    blinkTimer: 0,
    blinkAmount: 0,
    dodgeCount: 0,
    modalShown: false,
    phantomUntil: 0,
    pledgeIndex: 0,
    oathSlipCount: 0,
    sfxManuallyToggled: false,
    activeCalcProblem: null,
    lockStartedAt: 0,
    slapTriggered: false,
    radiwalaBid: 22,
    radiwalaLastTick: 0,
    radiwalaCooldownUntil: 0,
    receipt: null,
  };

  const audio = new window.CursedAudio();

  // DOM refs
  const body = document.body;
  const el = {
    tearBand: document.getElementById("tear-band"),
    nodeName: document.getElementById("node-name"),
    syncStatus: document.getElementById("sync-status"),
    btnSfx: document.getElementById("btn-sfx"),
    btnWarp: document.getElementById("btn-warp"),
    btnReset: document.getElementById("btn-reset"),
    fakeClose: document.getElementById("fake-close"),
    titlebarText: document.getElementById("titlebar-text"),
    mainTitle: document.getElementById("main-title"),
    crestTag: document.getElementById("crest-tag"),
    countdownBox: document.getElementById("countdown-box"),
    countdownDisplay: document.getElementById("countdown-display"),
    phaseBadge: document.getElementById("phase-badge"),
    countdownWhisper: document.getElementById("countdown-whisper"),
    timerBarFill: document.getElementById("timer-bar-fill"),
    form: document.getElementById("submission-form"),
    studentName: document.getElementById("student-name"),
    studentId: document.getElementById("student-id"),
    notes: document.getElementById("submission-notes"),
    dropzone: document.getElementById("dropzone"),
    fileInput: document.getElementById("file-input"),
    fileList: document.getElementById("file-list"),
    emptySlot: document.getElementById("empty-slot"),
    fileCount: document.getElementById("file-count"),
    totalWeight: document.getElementById("total-weight"),
    totalSize: document.getElementById("total-size"),
    pledgeCheck: document.getElementById("pledge-check"),
    pledgeText: document.getElementById("pledge-text"),
    validationMsg: document.getElementById("validation-msg"),
    submitBtn: document.getElementById("submit-btn"),
    submitBtnText: document.getElementById("submit-btn-text"),
    submitHint: document.getElementById("submit-hint"),
    transmittingPanel: document.getElementById("transmitting-panel"),
    txHeading: document.getElementById("tx-heading"),
    txBarFill: document.getElementById("tx-bar-fill"),
    txLog: document.getElementById("tx-log"),
    receiptPanel: document.getElementById("receipt-panel"),
    receiptDetails: document.getElementById("receipt-details"),
    receiptFileList: document.getElementById("receipt-file-list"),
    btnDownloadReceipt: document.getElementById("btn-download-receipt"),
    btnResubmit: document.getElementById("btn-resubmit"),
    lockedPanel: document.getElementById("locked-panel"),
    lockedLog: document.getElementById("locked-log"),
    eyeFrame: document.getElementById("eye-frame"),
    profEruptionCanvas: document.getElementById("prof-eruption-canvas"),
    slapBanner: document.getElementById("slap-banner"),
    btnExtension: document.getElementById("btn-extension"),
    btnRetryZero: document.getElementById("btn-retry-zero"),
    btnRadiwalaSell: document.getElementById("btn-radiwala-sell"),
    handprintCanvas: document.getElementById("handprint-canvas"),
    radiwalaBid: document.getElementById("radiwala-bid"),
    radiwalaDelta: document.getElementById("radiwala-delta"),
    proctorMsg: document.getElementById("proctor-msg"),
    entropyVal: document.getElementById("entropy-val"),
    meterSanity: document.getElementById("meter-sanity"),
    meterRot: document.getElementById("meter-rot"),
    serverMood: document.getElementById("server-mood"),
    consoleLog: document.getElementById("console-log"),
    chkId: document.getElementById("chk-id"),
    chkFile: document.getElementById("chk-file"),
    chkPledge: document.getElementById("chk-pledge"),
    checkProgress: document.getElementById("check-progress"),
    cursorCoords: document.getElementById("cursor-coords"),
    toastStack: document.getElementById("toast-stack"),
    curseModal: document.getElementById("curse-modal"),
    curseModalMsg: document.getElementById("curse-modal-msg"),
    curseModalOk: document.getElementById("curse-modal-ok"),
    curseModalAlt: document.getElementById("curse-modal-alt"),
    curseModalX: document.getElementById("curse-modal-x"),
    calcModal: document.getElementById("calc-modal"),
    calcModalX: document.getElementById("calc-modal-x"),
    calcProblemText: document.getElementById("calc-problem-text"),
    calcFormatHint: document.getElementById("calc-format-hint"),
    calcForm: document.getElementById("calc-form"),
    calcAnswer: document.getElementById("calc-answer"),
    calcError: document.getElementById("calc-error"),
    calcCancelBtn: document.getElementById("calc-cancel-btn"),
    // canvases
    fxCanvas: document.getElementById("fx-canvas"),
    sealMini: document.getElementById("seal-mini"),
    crestCanvas: document.getElementById("crest-canvas"),
    hourglassCanvas: document.getElementById("hourglass-canvas"),
    dropIconCanvas: document.getElementById("drop-icon-canvas"),
    eyeCanvas: document.getElementById("eye-canvas"),
    txCanvas: document.getElementById("tx-canvas"),
    stampCanvas: document.getElementById("stamp-canvas"),
    voidStampCanvas: document.getElementById("void-stamp-canvas"),
    modalSkullCanvas: document.getElementById("modal-skull-canvas"),
  };

  const fx = new window.PixelArt.FXOverlay(el.fxCanvas);
  const wobbleItems = Array.from(document.querySelectorAll(".wobble-item"));

  function instabilityMul() {
    if (state.instability === "mild") return 0.7;
    if (state.instability === "unhinged") return 3.2; // Brutal mode
    return 1.85; // Normal (CURSED) now inherits old UNHINGED intensity
  }

  function formatTime(ms) {
    const clamped = Math.max(0, ms);
    const totalSec = Math.floor(clamped / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    const centi = Math.floor((clamped % 1000) / 10);
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(centi).padStart(2, "0")}`;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function detectKind(filename) {
    const ext = (filename.split(".").pop() || "").toLowerCase();
    if (ext === "pdf") return "pdf";
    if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return "zip";
    if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) return "img";
    if (["txt", "md", "doc", "docx", "csv"].includes(ext)) return "txt";
    return "bin";
  }

  function randomHex(len = 8) {
    let out = "";
    const chars = "0123456789ABCDEF";
    for (let i = 0; i < len; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function logConsole(text) {
    const div = document.createElement("div");
    div.textContent = `> ${text}`;
    el.consoleLog.appendChild(div);
    while (el.consoleLog.children.length > 6) {
      el.consoleLog.removeChild(el.consoleLog.firstChild);
    }
  }

  function showToast(msg, danger = false) {
    const item = document.createElement("div");
    item.className = `toast-item${danger ? " danger" : ""}`;
    item.textContent = msg;
    el.toastStack.appendChild(item);
    while (el.toastStack.children.length > 3) {
      el.toastStack.removeChild(el.toastStack.firstChild);
    }
    setTimeout(() => item.remove(), 3400);
  }

  function computePhase() {
    if (state.status === "locked") return 3;
    if (state.status === "submitted") return 0;
    const sec = state.remainingMs / 1000;
    const boost = state.instability === "unhinged" ? 2 : state.instability === "cursed" ? 1 : 0;
    let p = 0;
    if (sec <= 15) p = 3;
    else if (sec <= 45) p = 2;
    else if (sec <= 75) p = 1;
    return Math.min(3, p + (boost && sec <= 112 ? 1 : 0));
  }

  function totalWeightKg() {
    return state.files.reduce((sum, f) => sum + (f.weightKg || 1.2), 0);
  }

  function updateChecklist() {
    const hasId = el.studentName.value.trim().length > 0 && el.studentId.value.trim().length > 0;
    const weight = totalWeightKg();
    const hasEnoughWeight = state.files.length > 0 && weight >= 6.0;
    const hasPledge = el.pledgeCheck.checked;

    el.chkId.classList.toggle("done", hasId);
    el.chkId.textContent = `${hasId ? "[x]" : "[ ]"} Identity entered`;

    el.chkFile.classList.toggle("done", hasEnoughWeight);
    el.chkFile.textContent = `${hasEnoughWeight ? "[x]" : "[ ]"} Weight >= 6.0 kg (${weight.toFixed(1)} kg)`;

    el.chkPledge.classList.toggle("done", hasPledge);
    el.chkPledge.textContent = `${hasPledge ? "[x]" : "[ ]"} Blood oath accepted`;

    const doneCount = [hasId, hasEnoughWeight, hasPledge].filter(Boolean).length;
    el.checkProgress.textContent = `${doneCount}/3`;

    if (doneCount === 3) {
      el.submitHint.textContent = "status: READY — press before it moves";
    } else {
      el.submitHint.textContent = `status: ${3 - doneCount} requirement(s) missing`;
    }
  }

  function refreshFileStats() {
    el.fileCount.textContent = String(state.files.length);
    const total = state.files.reduce((sum, f) => sum + f.size, 0);
    const weight = totalWeightKg();
    el.totalSize.textContent = formatBytes(total);
    el.totalWeight.textContent = `${weight.toFixed(1)} / 6.0 KG`;
    el.totalWeight.classList.toggle("ok", weight >= 6.0);
    el.emptySlot.classList.toggle("hidden", state.files.length > 0);
    updateChecklist();
  }

  function addFileEntry(meta) {
    if (state.status !== "active") return;
    const id = `f_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
    const computedKg =
      typeof meta.weightKg === "number"
        ? meta.weightKg
        : Number(Math.max(0.8, Math.min(4.2, (meta.size || 500000) / 1400000 + 0.9)).toFixed(1));
    const file = {
      id,
      name: meta.name,
      size: meta.size || 4200,
      weightKg: computedKg,
      kind: meta.kind || detectKind(meta.name),
      haunted: meta.haunted ?? Math.random() < 0.3,
      hash: randomHex(8),
      progress: 0,
      scanText: "SCANNING...",
      stuttered: false,
    };
    state.files.push(file);
    audio.attach();
    logConsole(`attached ${file.name.slice(0, 18)}`);

    const li = document.createElement("li");
    li.className = `file-row${file.haunted ? " haunted" : ""}`;
    li.dataset.fileId = file.id;

    const icon = document.createElement("canvas");
    icon.width = 16;
    icon.height = 16;
    icon.className = "pixel-canvas file-icon-canvas";
    window.PixelArt.drawFileIcon(icon, file.kind, file.haunted);

    const info = document.createElement("div");
    info.className = "file-info";

    const nameDiv = document.createElement("div");
    nameDiv.className = "file-name";
    nameDiv.textContent = file.name;

    const metaDiv = document.createElement("div");
    metaDiv.className = "file-meta";
    const sizeSpan = document.createElement("span");
    sizeSpan.textContent = `${formatBytes(file.size)} · ${file.weightKg.toFixed(1)} kg`;
    const hashSpan = document.createElement("span");
    hashSpan.textContent = `0x${file.hash}`;
    const scanSpan = document.createElement("span");
    scanSpan.className = "scan-tag";
    scanSpan.textContent = file.scanText;
    metaDiv.append(sizeSpan, hashSpan, scanSpan);

    const bar = document.createElement("div");
    bar.className = "upload-mini-bar";
    const fill = document.createElement("div");
    fill.className = "upload-mini-fill";
    bar.appendChild(fill);

    info.append(nameDiv, metaDiv, bar);

    const rm = document.createElement("button");
    rm.type = "button";
    rm.className = "rm-btn";
    rm.textContent = "X";
    rm.title = `Remove ${file.name}`;
    rm.addEventListener("click", () => {
      state.files = state.files.filter((item) => item.id !== file.id);
      li.remove();
      audio.remove();
      logConsole(`expelled ${file.name.slice(0, 18)}`);
      refreshFileStats();
    });

    li.append(icon, info, rm);
    el.fileList.appendChild(li);
    refreshFileStats();

    // Stuttering cursed upload bar simulation
    const timer = setInterval(() => {
      if (!document.body.contains(li)) {
        clearInterval(timer);
        return;
      }
      if (!file.stuttered && file.progress >= 62) {
        file.stuttered = true;
        file.progress = 44;
        fill.classList.add("glitch");
        scanSpan.className = "scan-tag warn";
        scanSpan.textContent = "BYTE HAUNTED — RETRYING";
      } else {
        file.progress += 12 + Math.random() * 16;
      }

      if (file.progress >= 100) {
        clearInterval(timer);
        const fakePct = file.haunted ? 101 : 100;
        fill.style.width = "100%";
        fill.classList.remove("glitch");
        if (file.haunted) {
          scanSpan.className = "scan-tag warn";
          scanSpan.textContent = `${fakePct}% // MILDLY CURSED`;
        } else {
          scanSpan.className = "scan-tag";
          scanSpan.textContent = `${fakePct}% // OK-ISH`;
        }
      } else {
        fill.style.width = `${Math.min(99, Math.round(file.progress))}%`;
      }
    }, 115);

    el.validationMsg.textContent = "";
  }

  function triggerShake() {
    body.classList.remove("screen-shake");
    void body.offsetWidth;
    body.classList.add("screen-shake");
    setTimeout(() => body.classList.remove("screen-shake"), 340);
  }

  function triggerTear() {
    const top = 12 + Math.random() * 76;
    el.tearBand.style.top = `${top}%`;
    el.tearBand.style.height = `${8 + Math.random() * 22}px`;
    el.tearBand.classList.add("active");
    setTimeout(() => el.tearBand.classList.remove("active"), 110);
  }

  function triggerTitleGlitch() {
    el.mainTitle.classList.add("glitch-burst");
    setTimeout(() => el.mainTitle.classList.remove("glitch-burst"), 160);
  }

  function setPhase(newPhase) {
    if (newPhase === state.phase) return;
    state.phase = newPhase;
    body.dataset.phase = String(newPhase);

    const meta = PHASE_META[newPhase] || PHASE_META[0];
    el.phaseBadge.textContent = meta.badge;
    el.serverMood.textContent = meta.mood;
    el.countdownWhisper.textContent = meta.whisper;
    el.syncStatus.textContent = newPhase >= 2 ? "SEVERED" : newPhase === 1 ? "DRIFTING" : "SUSPICIOUS";

    const lines = PROCTOR_LINES[newPhase] || PROCTOR_LINES[0];
    el.proctorMsg.textContent = lines[Math.floor(Math.random() * lines.length)];

    window.PixelArt.drawMiniSeal(el.sealMini, newPhase);
    window.PixelArt.drawSkullIcon(el.modalSkullCanvas, newPhase);

    if (newPhase >= 2) {
      triggerShake();
      triggerTear();
      audio.glitch();
      logConsole(`WARNING: decay phase -> ${newPhase}`);
      showToast(`ALERT: Portal entered ${meta.badge} state!`, true);
    }

    if (newPhase === 2 && !state.modalShown && state.status === "active") {
      state.modalShown = true;
      setTimeout(() => {
        if (state.status === "active") openCurseModal();
      }, 1200);
    }
  }

  function openCurseModal() {
    window.PixelArt.drawSkullIcon(el.modalSkullCanvas, state.phase);
    el.curseModalMsg.textContent = WHISPER_PROMPTS[Math.floor(Math.random() * WHISPER_PROMPTS.length)];
    el.curseModal.classList.remove("hidden");
    audio.glitch();
  }

  function closeCurseModal() {
    el.curseModal.classList.add("hidden");
    audio.click();
  }

  function updateVitals() {
    const ratio = state.remainingMs / TOTAL_MS;
    const sanity = Math.max(4, Math.round(ratio * 100));
    const rot = Math.min(99, Math.round((1 - ratio) * 92 + state.phase * 6));
    el.entropyVal.textContent = `${rot}%`;
    el.meterSanity.style.width = `${sanity}%`;
    el.meterRot.style.width = `${rot}%`;
  }

  function handleZeroState() {
    if (state.status !== "active") return;
    state.status = "locked";
    state.remainingMs = 0;
    state.lockStartedAt = performance.now();
    state.slapTriggered = false;
    body.dataset.status = "locked";
    body.dataset.phase = "3";

    audio.stamp();
    audio.error();
    triggerShake();

    el.eyeFrame.classList.add("erupting");
    el.slapBanner.classList.add("hidden");
    el.form.classList.add("hidden");
    el.transmittingPanel.classList.add("hidden");
    el.receiptPanel.classList.add("hidden");
    el.calcModal.classList.add("hidden");
    el.curseModal.classList.add("hidden");
    el.lockedPanel.classList.remove("hidden");

    window.PixelArt.drawStamp(el.voidStampCanvas, "VOID // LATE", "#ff2147", 9912);
    window.PixelArt.drawProfessorEruption(el.profEruptionCanvas, 220, state.tick);
    el.lockedLog.innerHTML = [
      `&gt; DEADLINE_HIT: 00:00.00 UTC (Haunted)`,
      `&gt; STUDENT: ${escapeHtml(el.studentName.value || "UNKNOWN")} (${escapeHtml(el.studentId.value || "NONE")})`,
      `&gt; ATTACHED_BEFORE_LOCK: ${state.files.length} file(s)`,
      `&gt; ACTION: Door bricked shut with digital mortar.`,
    ].join("<br />");

    el.countdownDisplay.classList.remove("phantom");
    el.countdownDisplay.textContent = "00:00.00";
    el.phaseBadge.textContent = "SEALED // VOID";
    el.serverMood.textContent = "FULL";
    el.countdownWhisper.textContent = "no more offerings accepted tonight";
    el.timerBarFill.style.width = "0%";
    updateVitals();
    el.proctorMsg.textContent = '"Too slow. The deadline daemon thanks you for the silence."';
    logConsole("PORTAL SEALED — 00:00.00");
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function runSubmissionSequence() {
    state.status = "transmitting";
    body.dataset.status = "transmitting";
    el.form.classList.add("hidden");
    el.transmittingPanel.classList.remove("hidden");
    el.txLog.innerHTML = "";
    el.txBarFill.style.width = "0%";
    audio.click();

    const savedMs = state.remainingMs;
    const steps = [
      { pct: 18, msg: "Packing files into haunted tarball..." },
      { pct: 41, msg: "Negotiating peace treaty with LMS daemon..." },
      { pct: 36, msg: "WAIT—packet tripped over loose cable. Retrying..." },
      { pct: 68, msg: "Verifying blood oath signature (SHA-666)..." },
      { pct: 89, msg: "Bribing timestamp server with extra coffee..." },
      { pct: 100, msg: "STAMPING PERMANENT ARCHIVE RECEIPT!" },
    ];

    let idx = 0;
    const runStep = () => {
      if (state.status !== "transmitting") return;
      const step = steps[idx];
      el.txBarFill.style.width = `${step.pct}%`;
      const line = document.createElement("div");
      line.textContent = `> [${step.pct}%] ${step.msg}`;
      el.txLog.appendChild(line);
      if (step.pct === 36) audio.glitch();
      else audio.click();

      idx++;
      if (idx < steps.length) {
        setTimeout(runStep, 430);
      } else {
        setTimeout(() => showReceipt(savedMs), 360);
      }
    };
    runStep();
  }

  function showReceipt(savedMs) {
    state.status = "submitted";
    body.dataset.status = "submitted";
    body.dataset.phase = "0";
    audio.stamp();
    triggerShake();

    const hash = `MSK-${randomHex(4)}-${randomHex(4)}`;
    const timestamp = new Date().toLocaleTimeString();
    const studentName = el.studentName.value.trim() || "Unknown Student";
    const studentId = (el.studentId.value.trim() || "M-00000-X").toUpperCase();
    const timeLeft = formatTime(savedMs);

    state.receipt = {
      hash,
      timestamp,
      studentName,
      studentId,
      timeLeft,
      notes: el.notes.value.trim(),
      files: state.files.map((f) => ({ name: f.name, size: formatBytes(f.size), hash: f.hash, haunted: f.haunted })),
    };

    el.transmittingPanel.classList.add("hidden");
    el.receiptPanel.classList.remove("hidden");
    window.PixelArt.drawStamp(el.stampCanvas, "ACCEPTED?", "#107d2f", 4047);

    el.receiptDetails.innerHTML = `
      <div><span>RECEIPT HASH</span><strong>${escapeHtml(hash)}</strong></div>
      <div><span>TIME TO SPARE</span><strong>${escapeHtml(timeLeft)}</strong></div>
      <div><span>STUDENT</span><strong>${escapeHtml(studentName)}</strong></div>
      <div><span>STUDENT ID</span><strong>${escapeHtml(studentId)}</strong></div>
      <div><span>ARCHIVED AT</span><strong>${escapeHtml(timestamp)} (maybe)</strong></div>
      <div><span>CURSE RATING</span><strong>${state.files.some((f) => f.haunted) ? "MILDLY HAUNTED" : "SUSPICIOUSLY CLEAN"}</strong></div>
    `;

    el.receiptFileList.innerHTML = "";
    state.receipt.files.forEach((f) => {
      const li = document.createElement("li");
      li.textContent = `[0x${f.hash}] ${f.name} — ${f.size}${f.haunted ? " (haunted)" : ""}`;
      el.receiptFileList.appendChild(li);
    });

    el.countdownWhisper.textContent = "submission locked safely inside the crypt";
    el.phaseBadge.textContent = "SAFE... FOR NOW";
    el.proctorMsg.textContent = '"Fine. I accepted it. Sleep well before the exam."';
    showToast(`RECEIPT ${hash} issued!`, false);
    logConsole(`SUCCESS: ${hash}`);
  }

  function downloadReceipt() {
    if (!state.receipt) return;
    const r = state.receipt;
    const lines = [
      "============================================",
      " MISKATONIC UNIVERSITY // CS-404 RECEIPT",
      "============================================",
      `RECEIPT HASH : ${r.hash}`,
      `STUDENT      : ${r.studentName} (${r.studentId})`,
      `TIME LEFT    : ${r.timeLeft}`,
      `LOCAL TIME   : ${r.timestamp}`,
      "",
      "ATTACHED ARTIFACTS:",
      ...r.files.map((f) => ` - ${f.name} (${f.size}) [0x${f.hash}]`),
      "",
      `NOTES: ${r.notes || "(none)"}`,
      "",
      "STATUS: ACCEPTED? (Do not lose this scroll.)",
    ].join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt_${r.hash}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    audio.attach();
  }

  function resetPortal(keepFiles = false) {
    state.remainingMs = TOTAL_MS;
    state.status = "active";
    state.phase = 0;
    state.dodgeCount = 0;
    state.oathSlipCount = 0;
    state.modalShown = false;
    state.phantomUntil = 0;
    state.lastSec = 120;

    body.dataset.status = "active";
    body.dataset.phase = "0";
    el.submitBtn.style.transform = "";
    el.validationMsg.textContent = "";

    el.form.classList.remove("hidden");
    el.transmittingPanel.classList.add("hidden");
    el.receiptPanel.classList.add("hidden");
    el.lockedPanel.classList.add("hidden");
    el.curseModal.classList.add("hidden");
    el.calcModal.classList.add("hidden");
    el.eyeFrame.classList.remove("erupting");
    el.slapBanner.classList.add("hidden");
    state.slapTriggered = false;
    state.activeCalcProblem = null;
    el.submitBtnText.textContent = "SUBMIT ASSIGNMENT";

    if (!keepFiles) {
      state.files = [];
      Array.from(el.fileList.querySelectorAll(".file-row")).forEach((row) => row.remove());
      el.pledgeCheck.checked = false;
      refreshFileStats();
    }

    el.phaseBadge.textContent = PHASE_META[0].badge;
    el.serverMood.textContent = PHASE_META[0].mood;
    el.countdownWhisper.textContent = PHASE_META[0].whisper;
    el.proctorMsg.textContent = PROCTOR_LINES[0][0];
    el.crestTag.textContent = "EST. 1692?";
    el.nodeName.textContent = "CRYPT-04";
    el.syncStatus.textContent = "DRIFTING";
    state.pledgeIndex = 0;
    el.pledgeText.textContent = PLEDGE_MUTATIONS[0];
    window.PixelArt.drawMiniSeal(el.sealMini, 0);
    document.documentElement.style.setProperty("--jitter-x", "0px");
    document.documentElement.style.setProperty("--jitter-y", "0px");
    document.documentElement.style.setProperty("--tilt", "0deg");
    wobbleItems.forEach((w) => (w.style.transform = ""));
    updateVitals();
    logConsole("portal ritual reset.");
    audio.click();
  }

  // Event bindings
  function armAudioOnce() {
    if (state.sfxManuallyToggled || audio.enabled) return;
    audio.setEnabled(true);
    el.btnSfx.textContent = "SFX: ON";
    el.btnSfx.setAttribute("aria-pressed", "true");
    logConsole("audio armed on interaction");
  }
  window.addEventListener("pointerdown", armAudioOnce, { once: true });
  window.addEventListener("keydown", armAudioOnce, { once: true });

  el.btnSfx.addEventListener("click", () => {
    state.sfxManuallyToggled = true;
    const next = !audio.enabled;
    audio.setEnabled(next);
    el.btnSfx.textContent = next ? "SFX: ON" : "SFX: OFF";
    el.btnSfx.setAttribute("aria-pressed", String(next));
    logConsole(`audio ${next ? "summoned" : "banished"}`);
  });

  document.querySelectorAll("[data-set-instability]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-set-instability]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.instability = btn.dataset.setInstability;
      body.dataset.instability = state.instability;
      audio.click();
      triggerTear();
      logConsole(`decay level -> ${state.instability.toUpperCase()}`);
      setPhase(computePhase());
    });
  });

  el.btnWarp.addEventListener("click", () => {
    if (state.status !== "active") return;
    state.remainingMs = Math.max(0, state.remainingMs - 30_000);
    triggerTear();
    triggerShake();
    audio.glitch();
    logConsole("time warp: -30.00s!");
    showToast("CLOCK WARPED: -30 seconds vanished.", true);
    if (state.remainingMs <= 0) handleZeroState();
  });

  el.btnReset.addEventListener("click", () => resetPortal(false));
  el.btnResubmit.addEventListener("click", () => resetPortal(false));
  el.btnRetryZero.addEventListener("click", () => resetPortal(false));
  el.btnDownloadReceipt.addEventListener("click", downloadReceipt);

  function sellNotesToRadiwala(reopenLocked) {
    const hasNotes = el.notes.value.trim().length > 0;
    const bonus = hasNotes ? 4 : 0;
    const boughtSec = state.radiwalaBid + bonus;

    if (reopenLocked) {
      state.remainingMs = boughtSec * 1000;
      state.status = "active";
      body.dataset.status = "active";
      el.lockedPanel.classList.add("hidden");
      el.eyeFrame.classList.remove("erupting");
      el.slapBanner.classList.add("hidden");
      el.handprintCanvas.classList.add("hidden");
      state.slapTriggered = false;
      el.form.classList.remove("hidden");
    } else {
      state.remainingMs = Math.min(TOTAL_MS * 1.5, state.remainingMs + boughtSec * 1000);
      state.radiwalaCooldownUntil = performance.now() + 6000;
      el.btnRadiwalaSell.disabled = true;
    }

    state.dodgeCount = 0;
    state.oathSlipCount = 0;
    el.submitBtn.style.transform = "";
    if (hasNotes) {
      el.notes.value = "[SOLD TO RADIWALA FOR EXTRA SECONDS]";
    }
    setPhase(computePhase());
    audio.attach();
    showToast(
      `RADIWALA DEAL: Sold notes for +${boughtSec}s${bonus ? " (incl. +4s paper bonus)" : ""}!`,
      false
    );
    logConsole(`sold notes to Radiwala (+${boughtSec}s)`);
  }

  el.btnExtension.addEventListener("click", () => sellNotesToRadiwala(true));
  el.btnRadiwalaSell.addEventListener("click", () => {
    if (state.status !== "active" || performance.now() < state.radiwalaCooldownUntil) return;
    sellNotesToRadiwala(false);
  });

  el.fakeClose.addEventListener("click", () => {
    triggerShake();
    audio.error();
    state.remainingMs = Math.max(0, state.remainingMs - 3000);
    showToast("You cannot close a deadline. (-3s PENALTY)", true);
    el.proctorMsg.textContent = '"Nice try. -3 seconds for attempting escape."';
    if (state.remainingMs <= 0) handleZeroState();
  });

  // File attach via click, drop, and mock buttons
  el.dropzone.addEventListener("click", () => el.fileInput.click());
  el.dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      el.fileInput.click();
    }
  });
  el.dropzone.addEventListener("dragenter", (e) => {
    e.preventDefault();
    state.dropHovered = true;
    el.dropzone.classList.add("drag-over");
  });
  el.dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    state.dropHovered = true;
    el.dropzone.classList.add("drag-over");
  });
  el.dropzone.addEventListener("dragleave", () => {
    state.dropHovered = false;
    el.dropzone.classList.remove("drag-over");
  });
  el.dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    state.dropHovered = false;
    el.dropzone.classList.remove("drag-over");
    const files = Array.from(e.dataTransfer?.files || []);
    files.forEach((f) => addFileEntry({ name: f.name, size: f.size, kind: detectKind(f.name) }));
  });
  el.dropzone.addEventListener("mouseenter", () => { state.dropHovered = true; });
  el.dropzone.addEventListener("mouseleave", () => { state.dropHovered = false; });

  el.fileInput.addEventListener("change", () => {
    const files = Array.from(el.fileInput.files || []);
    files.forEach((f) => addFileEntry({ name: f.name, size: f.size, kind: detectKind(f.name) }));
    el.fileInput.value = "";
  });

  document.querySelectorAll("[data-mock]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.mock;
      if (MOCK_FILES[key]) addFileEntry(MOCK_FILES[key]);
    });
  });

  function sabotageInput(inputEl) {
    updateChecklist();
    if (state.status !== "active" || state.phase < 1) return;
    const isBrutal = state.instability === "unhinged";
    const chance = isBrutal ? 0.42 : 0.22 + state.phase * 0.08;
    if (Math.random() < chance && inputEl.value.length > 1) {
      const chars = ["?", "!", "#", "4", "0", "~", "@", "%"];
      const idx = inputEl.value.length - 1;
      const c = inputEl.value[idx];
      if (isBrutal && Math.random() < 0.28) {
        // Brutal mode randomly deletes a character
        inputEl.value = inputEl.value.slice(0, idx);
      } else if (Math.random() < 0.55) {
        inputEl.value = inputEl.value.slice(0, idx) + chars[Math.floor(Math.random() * chars.length)];
      } else {
        inputEl.value = inputEl.value.slice(0, idx) + (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());
      }
      audio.glitch();
    }
  }

  el.studentName.addEventListener("input", () => sabotageInput(el.studentName));
  el.studentId.addEventListener("input", () => sabotageInput(el.studentId));
  el.notes.addEventListener("input", () => sabotageInput(el.notes));

  el.pledgeCheck.addEventListener("change", () => {
    const requiredSlips = state.instability === "unhinged" ? 2 : state.phase >= 1 ? 1 : 0;
    if (el.pledgeCheck.checked && state.oathSlipCount < requiredSlips) {
      state.oathSlipCount++;
      el.pledgeCheck.checked = false;
      audio.dodge();
      showToast(
        state.instability === "unhinged"
          ? `BRUTAL OATH SLIP (${state.oathSlipCount}/2)!`
          : "SLIPPERY CHECKBOX! Click it again.",
        true
      );
      updateChecklist();
      return;
    }
    audio.click();
    updateChecklist();
    if (el.pledgeCheck.checked) {
      el.pledgeText.textContent = PLEDGE_MUTATIONS[(++state.pledgeIndex) % PLEDGE_MUTATIONS.length];
    }
  });

  // Runaway submit button: 3 dodges when >= 45s (normal), 6 brutal dodges in UNHINGED
  el.submitBtn.addEventListener("mouseenter", () => {
    if (state.status !== "active") return;
    const isBrutal = state.instability === "unhinged";
    const tooMuchTime = state.remainingMs >= 45_000;
    const maxDodges = isBrutal ? 6 : tooMuchTime ? 3 : state.phase >= 2 ? 2 : 0;
    if (state.dodgeCount < maxDodges) {
      state.dodgeCount++;
      const offsets = [
        [96, -20, -6],
        [-38, -34, 8],
        [124, 18, -11],
        [-64, 14, 14],
        [45, -42, -16],
        [140, -8, 180],
      ];
      const [ox, oy, rot] = offsets[(state.dodgeCount - 1) % offsets.length];
      const scale = isBrutal ? 0.78 : 0.9;
      el.submitBtn.style.transform = `translate(${ox}px, ${oy}px) rotate(${rot}deg) scale(${scale})`;
      el.submitBtnText.textContent = isBrutal
        ? `CATCH ME! (${state.dodgeCount}/${maxDodges})`
        : tooMuchTime
          ? `TOO EARLY! (${state.dodgeCount}/3)`
          : `NOT YET! (${state.dodgeCount}/${maxDodges})`;
      audio.dodge();
      showToast(
        isBrutal
          ? `UNHINGED DODGE (${state.dodgeCount}/${maxDodges})!`
          : tooMuchTime
            ? `Too much time left — Submit fled (${state.dodgeCount}/3)!`
            : `Submit panicked (${state.dodgeCount}/${maxDodges})!`,
        isBrutal
      );
      logConsole(`submit dodged (${state.dodgeCount}/${maxDodges})`);
      if (state.dodgeCount === maxDodges) {
        setTimeout(() => {
          if (state.status === "active") {
            el.submitBtn.style.transform = "";
            el.submitBtnText.textContent = "SUBMIT ASSIGNMENT";
          }
        }, 650);
      }
    } else if (el.submitBtn.style.transform) {
      el.submitBtn.style.transform = "";
      el.submitBtnText.textContent = "SUBMIT ASSIGNMENT";
    }
  });

  function normalizeCalcAnswer(raw) {
    return raw
      .trim()
      .toLowerCase()
      .replace(/π/g, "pi")
      .replace(/\s+/g, "");
  }

  function openCalcGate() {
    const prob = CALCULUS_PROBLEMS[Math.floor(Math.random() * CALCULUS_PROBLEMS.length)];
    state.activeCalcProblem = prob;
    el.calcProblemText.textContent = prob.prompt;
    el.calcFormatHint.textContent = prob.hint;
    el.calcAnswer.value = "";
    el.calcError.textContent = "";
    el.calcModal.classList.remove("hidden");
    audio.glitch();
    logConsole("calculus gate triggered (>=45s)");
    setTimeout(() => el.calcAnswer.focus(), 40);
  }

  function closeCalcGate() {
    el.calcModal.classList.add("hidden");
    el.eyeFrame.classList.remove("erupting");
    el.slapBanner.classList.add("hidden");
    state.slapTriggered = false;
    state.activeCalcProblem = null;
    audio.click();
  }

  el.form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.status !== "active") return;

    const missing = [];
    const weight = totalWeightKg();
    if (!el.studentName.value.trim() || !el.studentId.value.trim()) missing.push("student name & ID");
    if (state.files.length === 0) missing.push("at least 1 attached file");
    else if (weight < 6.0) missing.push(`more weight (${weight.toFixed(1)}/6.0 KG)`);
    if (!el.pledgeCheck.checked) missing.push("the blood oath checkbox");

    if (missing.length > 0) {
      el.validationMsg.textContent = `DENIED: Missing ${missing.join(", ")}. (-3s PENALTY!)`;
      state.remainingMs = Math.max(0, state.remainingMs - 3000);
      triggerShake();
      audio.error();
      el.proctorMsg.textContent = `"Trying to submit nothing? -3s penalty."`;
      logConsole(`submit rejected (-3s): missing ${missing.length}`);
      if (state.remainingMs <= 0) handleZeroState();
      return;
    }

    el.validationMsg.textContent = "";
    el.submitBtn.style.transform = "";
    el.submitBtnText.textContent = "SUBMIT ASSIGNMENT";

    const calcThreshold = state.instability === "unhinged" ? 25_000 : 45_000;
    if (state.remainingMs >= calcThreshold) {
      openCalcGate();
      return;
    }

    runSubmissionSequence();
  });

  el.calcForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.activeCalcProblem || state.status !== "active") return;
    const guess = normalizeCalcAnswer(el.calcAnswer.value);
    if (!guess) {
      el.calcError.textContent = "Enter an answer first.";
      audio.error();
      return;
    }
    if (state.activeCalcProblem.answers.includes(guess)) {
      closeCalcGate();
      showToast("CALCULUS PASSED! Submitting now...", false);
      logConsole("calculus gate solved");
      runSubmissionSequence();
    } else {
      state.remainingMs = Math.max(0, state.remainingMs - 5000);
      el.calcError.textContent = "INCORRECT! -5.00s PENALTY. The grader laughs.";
      triggerShake();
      audio.error();
      logConsole("calculus failed (-5s penalty)");
      if (state.remainingMs <= 0) handleZeroState();
    }
  });

  el.calcCancelBtn.addEventListener("click", closeCalcGate);
  el.calcModalX.addEventListener("click", closeCalcGate);

  el.curseModalOk.addEventListener("click", closeCurseModal);
  el.curseModalAlt.addEventListener("click", () => {
    closeCurseModal();
    triggerTear();
    state.remainingMs = Math.max(0, state.remainingMs - 3000);
    showToast("Ambivalence logged. (-3s PENALTY)", true);
    if (state.remainingMs <= 0) handleZeroState();
  });
  el.curseModalX.addEventListener("click", closeCurseModal);

  // Pointer & resize tracking
  window.addEventListener("pointermove", (e) => {
    state.pointer.x = e.clientX;
    state.pointer.y = e.clientY;
    state.pointer.normX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    state.pointer.normY = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    el.cursorCoords.textContent = `${String(Math.round(e.clientX)).padStart(3, "0")},${String(Math.round(e.clientY)).padStart(3, "0")}`;
    fx.setPointer(e.clientX, e.clientY);
  });

  window.addEventListener("resize", () => fx.resize());

  function updateRadiwalaMarket(now) {
    if (el.btnRadiwalaSell) {
      el.btnRadiwalaSell.disabled = state.status !== "active" || now < state.radiwalaCooldownUntil;
    }
    if (now - state.radiwalaLastTick < 1700) return;
    state.radiwalaLastTick = now;
    const prev = state.radiwalaBid;
    const swing = Math.floor((Math.random() - 0.46) * 14);
    const next = Math.max(8, Math.min(36, prev + (swing === 0 ? 3 : swing)));
    const diff = next - prev;
    state.radiwalaBid = next;

    el.radiwalaBid.textContent = `+${next}s`;
    el.radiwalaDelta.className = `quote-delta ${diff >= 0 ? "up" : "down"}`;
    el.radiwalaDelta.textContent = `${diff >= 0 ? "▲ +" : "▼ "}${diff}s`;
    el.btnExtension.textContent = `SELL NOTES FOR TIME (+${next}s)`;
  }

  // Main animation & instability loop
  function frame(now) {
    const dt = Math.min(100, now - state.lastFrame);
    state.lastFrame = now;
    state.tick++;
    updateRadiwalaMarket(now);

    // Countdown tick (UNHINGED ticks 1.45x faster!)
    if (state.status === "active") {
      const timeSpeed = state.instability === "unhinged" ? 1.45 : 1.0;
      state.remainingMs -= dt * timeSpeed;
      if (state.remainingMs <= 0) {
        handleZeroState();
      } else {
        const curSec = Math.ceil(state.remainingMs / 1000);
        if (curSec !== state.lastSec) {
          state.lastSec = curSec;
          if (state.phase >= 1) audio.tick(state.phase);
          updateVitals();
        }
        setPhase(computePhase());
      }
    }

    const mult = instabilityMul();

    // Display countdown (with rare phantom glitch)
    if (state.status === "active") {
      if (now < state.phantomUntil) {
        el.countdownDisplay.classList.add("phantom");
      } else {
        el.countdownDisplay.classList.remove("phantom");
        el.countdownDisplay.textContent = formatTime(state.remainingMs);
      }
      el.timerBarFill.style.width = `${Math.max(0, (state.remainingMs / TOTAL_MS) * 100)}%`;
    }

    // Subtle whole-window & panel instability
    if (state.status !== "submitted") {
      const jitterAmp = (state.phase === 0 ? 0.6 : state.phase === 1 ? 1.5 : state.phase === 2 ? 2.8 : 4.6) * mult;
      if (state.tick % Math.max(2, 10 - state.phase * 2) === 0) {
        const jx = (Math.random() - 0.5) * jitterAmp;
        const jy = (Math.random() - 0.5) * jitterAmp;
        const tilt = (Math.random() - 0.5) * (state.phase * 0.42) * mult;
        document.documentElement.style.setProperty("--jitter-x", `${jx.toFixed(1)}px`);
        document.documentElement.style.setProperty("--jitter-y", `${jy.toFixed(1)}px`);
        document.documentElement.style.setProperty("--tilt", `${tilt.toFixed(2)}deg`);
      }

      // Independent panel wobble
      if (state.tick % 28 === 0 && (state.phase >= 1 || state.instability === "unhinged")) {
        const pick = wobbleItems[Math.floor(Math.random() * wobbleItems.length)];
        const deg = ((Math.random() - 0.5) * (0.9 + state.phase * 0.9) * mult).toFixed(2);
        const tx = Math.round((Math.random() - 0.5) * (2 + state.phase * 2) * mult);
        pick.style.transform = `translateX(${tx}px) rotate(${deg}deg)`;
        if (Math.random() < 0.35) {
          setTimeout(() => (pick.style.transform = ""), 600);
        }
      }
    }

    // Random cursed micro-events
    if (state.status === "active" && state.tick % 45 === 0) {
      const r = Math.random();
      if (r < 0.16 * (state.phase + 0.5) * mult) {
        triggerTitleGlitch();
      }
      if (r > 0.72 && state.phase >= 1 && Math.random() < 0.32 * mult) {
        triggerTear();
      }
      if (state.phase >= 1 && Math.random() < 0.08 * state.phase * mult) {
        el.countdownDisplay.textContent = PHANTOM_CLOCKS[Math.floor(Math.random() * PHANTOM_CLOCKS.length)];
        state.phantomUntil = now + 180;
        audio.glitch();
      }
      if (state.phase >= 2 && Math.random() < 0.045 * mult) {
        body.classList.add("screen-invert");
        setTimeout(() => body.classList.remove("screen-invert"), 90);
      }
      if (Math.random() < 0.1 * mult) {
        const [msg, danger] = TOAST_MESSAGES[Math.floor(Math.random() * TOAST_MESSAGES.length)];
        showToast(msg, danger);
      }
      if (state.phase >= 2 && Math.random() < 0.25) {
        const nodes = ["CRYPT-04", "BASEMENT-13", "NULL-666", "ATTIC-09"];
        el.nodeName.textContent = nodes[Math.floor(Math.random() * nodes.length)];
        el.crestTag.textContent = Math.random() > 0.5 ? "EST. 1692?" : "RUN.";
      }
      // Annoying random oath uncheck or popup in phase >= 2 (brutal in UNHINGED)
      const uncheckChance = state.instability === "unhinged" ? 0.34 : 0.16;
      if (state.phase >= 2 && el.pledgeCheck.checked && Math.random() < uncheckChance) {
        el.pledgeCheck.checked = false;
        updateChecklist();
        audio.glitch();
        showToast("OATH EXPIRED — SWEAR AGAIN!", true);
        logConsole("blood oath evaporated!");
      }
      // Brutal UNHINGED file gremlin eats an attached file if >= 2 attached
      if (state.instability === "unhinged" && state.files.length >= 2 && Math.random() < 0.14) {
        const victim = state.files.pop();
        const row = el.fileList.querySelector(`[data-file-id="${victim.id}"]`);
        if (row) row.remove();
        refreshFileStats();
        audio.error();
        showToast(`GREMLIN ATE ${victim.name}!`, true);
        logConsole(`GREMLIN ATE ${victim.name.slice(0, 14)}`);
      }
      if (
        state.phase >= 1 &&
        el.curseModal.classList.contains("hidden") &&
        el.calcModal.classList.contains("hidden") &&
        Math.random() < 0.06 * mult
      ) {
        openCurseModal();
      }
    }

    // Blink logic for Proctor Eye
    state.blinkTimer--;
    if (state.blinkTimer <= 0) {
      state.blinkAmount = 1;
      state.blinkTimer = 95 + Math.floor(Math.random() * 140);
    } else if (state.blinkAmount > 0) {
      state.blinkAmount = Math.max(0, state.blinkAmount - 0.18);
    }

    // Draw pixel canvases
    window.PixelArt.drawUniversityCrest(el.crestCanvas, state.phase, state.tick);
    window.PixelArt.drawHourglass(el.hourglassCanvas, state.remainingMs / TOTAL_MS, state.phase, state.tick);
    window.PixelArt.drawDropIcon(el.dropIconCanvas, state.phase, state.dropHovered, state.tick);
    window.PixelArt.drawProctorEye(
      el.eyeCanvas,
      state.pointer.normX,
      state.pointer.normY,
      state.phase,
      state.blinkAmount,
      state.tick
    );

    if (state.status === "transmitting") {
      const pct = parseFloat(el.txBarFill.style.width) || 0;
      window.PixelArt.drawTxScene(el.txCanvas, pct, state.tick);
    }

    if (state.status === "locked") {
      const elapsed = now - state.lockStartedAt;
      window.PixelArt.drawProfessorEruption(el.profEruptionCanvas, elapsed, state.tick);
      if (!state.slapTriggered && elapsed >= 1200) {
        state.slapTriggered = true;
        el.slapBanner.classList.remove("hidden");
        audio.slap();
        triggerShake();
        body.classList.add("slap-flash");
        setTimeout(() => {
          body.classList.remove("slap-flash");
          body.classList.add("slap-blackout");
          window.PixelArt.drawHandprint(el.handprintCanvas);
          el.handprintCanvas.classList.remove("hidden", "fading");
          setTimeout(() => {
            body.classList.remove("slap-blackout");
            setTimeout(() => el.handprintCanvas.classList.add("fading"), 200);
            setTimeout(() => el.handprintCanvas.classList.add("hidden"), 2400);
          }, 950);
        }, 90);
        showToast("PROFF IS ANGRY — PROFESSOR SLAPPED U!", true);
      }
    }

    fx.render(state.phase, mult, state.tick);

    requestAnimationFrame(frame);
  }

  // Initial static draws & boot
  window.PixelArt.drawMiniSeal(el.sealMini, 0);
  window.PixelArt.drawSkullIcon(el.modalSkullCanvas, 0);
  updateChecklist();
  updateVitals();
  requestAnimationFrame(frame);
})();
