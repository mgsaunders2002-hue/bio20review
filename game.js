/* ============================================
   BIO 20 FIELD REVIEW CATALOG — game logic
   Alberta Biology 20 curriculum
   ============================================ */

// ---------- Question bank ----------
// unit: a (Energy & Matter Exchange in the Biosphere)
//       b (Ecosystems & Population Change)
//       c (Photosynthesis & Cellular Respiration)
//       d (Human Systems: digestive, respiratory, muscular, circulatory/immunity, excretory)

const UNITS = {
  a: { name: "Energy & Matter", full: "Energy and Matter Exchange in the Biosphere", color: "var(--unit-a)", dim: "var(--unit-a-dim)" },
  b: { name: "Ecosystems & Pop.", full: "Ecosystems and Population Change", color: "var(--unit-b)", dim: "var(--unit-b-dim)" },
  c: { name: "Photo. & Resp.", full: "Photosynthesis and Cellular Respiration", color: "var(--unit-c)", dim: "var(--unit-c-dim)" },
  d: { name: "Human Systems", full: "Human Systems", color: "var(--unit-d)", dim: "var(--unit-d-dim)" },
};

const UNIT_ORDER = ["a", "b", "c", "d"];
const POINT_ROWS = [100, 200, 300, 400, 500, 600];

const QUESTIONS = {
  a: {
    100: { q: "What is the ultimate source of energy for nearly all ecosystems on Earth?", a: "The sun — solar energy." },
    200: { q: "Name the two laws of thermodynamics that govern energy flow through ecosystems.", a: "First law: energy is conserved, not created or destroyed. Second law: every energy transformation loses usable energy as heat (entropy increases)." },
    300: { q: "In an energy pyramid, roughly what percentage of energy transfers from one trophic level to the next?", a: "About 10% (the \"10% rule\") — the rest is lost mostly as heat." },
    400: { q: "Name the four main biogeochemical cycles studied in this unit.", a: "The carbon cycle, nitrogen cycle, water (hydrologic) cycle, and phosphorus cycle." },
    500: { q: "What process do decomposers and detritivores perform that returns nutrients to an ecosystem?", a: "Decomposition — breaking down dead organic matter and waste, releasing nutrients back into the soil/environment for producers to reuse." },
    600: { q: "Explain why an energy pyramid can never be inverted, even though a biomass or numbers pyramid sometimes can.", a: "Energy is lost as heat at every trophic transfer (2nd law of thermodynamics) and can't be recycled the way matter can, so each level always has less usable energy than the one it feeds on — the energy pyramid must always narrow going up." },
  },
  b: {
    100: { q: "What term describes the maximum population size an environment can sustainably support?", a: "Carrying capacity (K)." },
    200: { q: "Give one density-dependent and one density-independent limiting factor.", a: "Density-dependent: e.g. disease, competition, predation. Density-independent: e.g. natural disaster, extreme weather, fire." },
    300: { q: "What is the difference between primary and secondary succession?", a: "Primary succession begins on bare rock/surface with no existing soil (e.g. after a glacier retreats or lava cools). Secondary succession begins where soil already exists after a disturbance (e.g. after a forest fire)." },
    400: { q: "Distinguish between an r-selected species and a K-selected species.", a: "r-selected species produce many offspring with little parental care and mature quickly (e.g. insects). K-selected species produce few offspring with high parental investment and mature slowly, living near carrying capacity (e.g. elephants)." },
    500: { q: "Which type of symbiotic relationship benefits one organism while harming the other?", a: "Parasitism." },
    600: { q: "Describe what happens on a population graph when a population overshoots carrying capacity, and why.", a: "The population exceeds K, resources become scarce, the death rate rises above the birth rate, and the population crashes back toward (or below) carrying capacity — sometimes oscillating around K afterward." },
  },
  c: {
    100: { q: "What are the two main stages of photosynthesis?", a: "The light-dependent reactions and the Calvin cycle (light-independent reactions)." },
    200: { q: "In which organelle does photosynthesis occur, and what pigment captures light energy?", a: "The chloroplast; chlorophyll." },
    300: { q: "Write the general word equation for cellular respiration.", a: "Glucose + oxygen → carbon dioxide + water + ATP (energy)." },
    400: { q: "Name the three main stages of cellular respiration, in order.", a: "Glycolysis → the Krebs (citric acid) cycle → the electron transport chain." },
    500: { q: "What happens during fermentation, and why does it occur?", a: "Fermentation is an anaerobic process that regenerates NAD+ so glycolysis can keep running without oxygen. It produces lactic acid in muscle cells, or ethanol and CO2 in yeast — and yields far less ATP than aerobic respiration." },
    600: { q: "Explain how photosynthesis and cellular respiration are complementary processes.", a: "Photosynthesis uses CO2, water, and light energy to build glucose and release O2. Cellular respiration uses glucose and O2 to release CO2, water, and ATP. The products of one process are the reactants of the other, cycling both matter and energy between producers and consumers." },
  },
  d: {
    100: { q: "Name the organ where most chemical digestion and nutrient absorption occurs.", a: "The small intestine." },
    200: { q: "What structures in the lungs are the site of gas exchange?", a: "Alveoli." },
    300: { q: "What type of muscle tissue makes up the heart, and what is one key property of it?", a: "Cardiac muscle — it is involuntary, striated, and myogenic (can contract on its own without a nerve signal)." },
    400: { q: "Name the blood component responsible for oxygen transport, and the protein inside it that binds oxygen.", a: "Red blood cells (erythrocytes); hemoglobin." },
    500: { q: "What is the functional unit of the kidney, and what is its main job?", a: "The nephron — it filters blood and forms urine, regulating water/electrolyte balance and removing wastes like urea." },
    600: { q: "Describe the general steps of the immune response when a pathogen is detected.", a: "Nonspecific (innate) defenses respond first — e.g. inflammation and phagocytes engulfing pathogens. If that isn't enough, the specific (adaptive) response activates: lymphocytes (B-cells producing antibodies, T-cells attacking infected cells) target the pathogen, and memory cells form for a faster response next time." },
  },
};

const AVATARS = ["🦋","🐸","🦠","🧬","🌿","🦴","🫀","🐝","🍄","🦉","🐢","🦎"];
const STEAL_FRACTION = 0.5; // half the cell's value on a successful steal
const STREAK_BONUS = 20;    // flat bonus once a team hits a 2+ streak
const TIMER_SECONDS = 25;

// ---------- State ----------
let state = {
  teams: [],          // {id, name, avatar, score, streak}
  activeTeamIndex: 0,
  board: {},           // "a-100" -> { used: bool, discovery: bool }
  discoveryCells: [],  // ["a-300", "c-500"] chosen at game start
  currentCell: null,   // {unit, points, key}
  timerHandle: null,
  timerLeft: TIMER_SECONDS,
  usedCount: 0,
};

// ---------- DOM refs ----------
const setupScreen = document.getElementById("setup-screen");
const gameScreen = document.getElementById("game-screen");
const winScreen = document.getElementById("win-screen");
const teamCountRow = document.getElementById("team-count-row");
const teamSetupGrid = document.getElementById("team-setup-grid");
const startGameBtn = document.getElementById("start-game-btn");
const turnBanner = document.getElementById("turn-banner");
const scoreboardEl = document.getElementById("scoreboard");
const boardEl = document.getElementById("board");
const modalRoot = document.getElementById("modal-root");
const winStandings = document.getElementById("final-standings");
const winWinnerName = document.getElementById("winner-name");
const playAgainBtn = document.getElementById("play-again-btn");
const newGameBtn = document.getElementById("new-game-btn");

let selectedTeamCount = 2;

// ============================================
// SETUP SCREEN
// ============================================
function renderTeamCountRow() {
  teamCountRow.innerHTML = "";
  [1, 2, 3, 4].forEach((n) => {
    const btn = document.createElement("button");
    btn.textContent = n === 1 ? "Solo" : `${n} Teams`;
    btn.className = n === selectedTeamCount ? "active" : "";
    btn.addEventListener("click", () => {
      selectedTeamCount = n;
      renderTeamCountRow();
      renderTeamSetupGrid();
    });
    teamCountRow.appendChild(btn);
  });
}

let draftTeams = [];

function renderTeamSetupGrid() {
  // resize draftTeams to match selectedTeamCount, preserving existing entries
  while (draftTeams.length < selectedTeamCount) {
    draftTeams.push({ name: "", avatar: null });
  }
  draftTeams = draftTeams.slice(0, selectedTeamCount);

  teamSetupGrid.innerHTML = "";
  draftTeams.forEach((team, idx) => {
    const card = document.createElement("div");
    card.className = "team-setup-card" + (team.name && team.avatar ? " filled" : "");

    const label = document.createElement("label");
    label.textContent = selectedTeamCount === 1 ? "Your name" : `Team ${idx + 1} name`;
    card.appendChild(label);

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 18;
    input.placeholder = selectedTeamCount === 1 ? "e.g. Me" : `Team ${idx + 1}`;
    input.value = team.name;
    input.addEventListener("input", (e) => {
      draftTeams[idx].name = e.target.value;
      validateStart();
    });
    card.appendChild(input);

    const avLabel = document.createElement("label");
    avLabel.textContent = "Pick an avatar";
    card.appendChild(avLabel);

    const grid = document.createElement("div");
    grid.className = "avatar-grid";
    grid.style.marginTop = "6px";
    AVATARS.forEach((av) => {
      const takenByOther = draftTeams.some((t, i) => i !== idx && t.avatar === av);
      const b = document.createElement("button");
      b.className = "avatar-btn" + (team.avatar === av ? " selected" : "") + (takenByOther ? " taken" : "");
      b.type = "button";
      b.textContent = av;
      b.disabled = takenByOther;
      b.addEventListener("click", () => {
        draftTeams[idx].avatar = av;
        renderTeamSetupGrid();
        validateStart();
      });
      grid.appendChild(b);
    });
    card.appendChild(grid);

    teamSetupGrid.appendChild(card);
  });
}

function validateStart() {
  const ready = draftTeams.every((t) => t.name.trim().length > 0 && t.avatar);
  startGameBtn.disabled = !ready;
}

startGameBtn.addEventListener("click", () => {
  state.teams = draftTeams.map((t, i) => ({
    id: i,
    name: t.name.trim(),
    avatar: t.avatar,
    score: 0,
    streak: 0,
  }));
  initBoard();
  setupScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  renderGameScreen();
});

// ============================================
// BOARD SETUP
// ============================================
function initBoard() {
  state.board = {};
  state.usedCount = 0;
  state.activeTeamIndex = 0;

  const allKeys = [];
  UNIT_ORDER.forEach((u) => {
    POINT_ROWS.forEach((p) => {
      const key = `${u}-${p}`;
      state.board[key] = { used: false, discovery: false };
      allKeys.push(key);
    });
  });

  // pick 2 discovery cells from point values >= 300, from two different units if possible
  const eligible = allKeys.filter((k) => parseInt(k.split("-")[1], 10) >= 300);
  shuffleArray(eligible);
  const discoveries = [];
  for (const key of eligible) {
    const unit = key.split("-")[0];
    if (discoveries.length === 0 || discoveries.every((k) => k.split("-")[0] !== unit)) {
      discoveries.push(key);
    }
    if (discoveries.length === 2) break;
  }
  if (discoveries.length < 2) {
    // fallback: just take first 2 unique
    discoveries.length = 0;
    shuffleArray(eligible);
    discoveries.push(eligible[0], eligible[1]);
  }
  discoveries.forEach((key) => (state.board[key].discovery = true));
  state.discoveryCells = discoveries;
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// ============================================
// GAME SCREEN RENDER
// ============================================
function renderGameScreen() {
  renderTurnBanner();
  renderScoreboard();
  renderBoard();
}

function renderTurnBanner() {
  const team = state.teams[state.activeTeamIndex];
  turnBanner.innerHTML = `
    <span class="avatar-lg">${team.avatar}</span>
    <div>
      <span class="label">Now picking</span>
      <div class="name">${escapeHtml(team.name)}</div>
    </div>
  `;
}

function renderScoreboard() {
  scoreboardEl.innerHTML = "";
  state.teams.forEach((team, idx) => {
    const card = document.createElement("div");
    card.className = "score-card" + (idx === state.activeTeamIndex ? " active-turn" : "");
    card.innerHTML = `
      <div class="row1">
        <span class="avatar">${team.avatar}</span>
        <span class="team-name">${escapeHtml(team.name)}</span>
      </div>
      <div class="score${team.score < 0 ? " negative" : ""}">${team.score}</div>
      <div class="streak">${team.streak >= 2 ? "🔥 " + team.streak + " streak" : ""}</div>
    `;
    scoreboardEl.appendChild(card);
  });
}

function renderBoard() {
  boardEl.innerHTML = "";

  UNIT_ORDER.forEach((u) => {
    const header = document.createElement("div");
    header.className = "unit-header";
    header.style.background = UNITS[u].dim;
    header.style.color = UNITS[u].color;
    header.innerHTML = `<span class="code">UNIT ${u.toUpperCase()}</span>${UNITS[u].name}`;
    boardEl.appendChild(header);
  });

  POINT_ROWS.forEach((p) => {
    UNIT_ORDER.forEach((u) => {
      const key = `${u}-${p}`;
      const cellState = state.board[key];
      const btn = document.createElement("button");
      btn.className = "cell" + (cellState.used ? " used" : "");
      if (cellState.used) {
        btn.innerHTML = cellState.wonBy ? `<span class="used-avatar">${cellState.wonBy}</span>` : "—";
        btn.disabled = true;
      } else {
        btn.textContent = p;
        btn.addEventListener("click", () => openCard(u, p));
      }
      boardEl.appendChild(btn);
    });
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ============================================
// CARD MODAL
// ============================================
function openCard(unit, points) {
  const key = `${unit}-${points}`;
  const cell = state.board[key];
  state.currentCell = { unit, points, key };
  const team = state.teams[state.activeTeamIndex];

  if (cell.discovery) {
    renderWagerCard(unit, points, team);
  } else {
    renderQuestionCard(unit, points, team, null);
  }
}

function renderWagerCard(unit, points, team) {
  const maxWager = Math.max(team.score, 100);
  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <div class="card">
        <button class="close-x" id="close-x">✕</button>
        <div class="wager-box">
          <div class="discovery-title">🔬 SPECIMEN DISCOVERY!</div>
          <p><strong>${escapeHtml(team.name)}</strong>, you've uncovered a bonus specimen. Wager any amount up to <strong>${maxWager}</strong> points (minimum 100). Get it right, you gain the wager. Get it wrong, you lose it.</p>
          <input type="number" id="wager-input" min="100" max="${maxWager}" step="10" value="${Math.min(200, maxWager)}" />
          <div class="actions">
            <button class="btn" id="confirm-wager">Lock In Wager</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.getElementById("close-x").addEventListener("click", closeModal);
  document.getElementById("confirm-wager").addEventListener("click", () => {
    let val = parseInt(document.getElementById("wager-input").value, 10);
    if (isNaN(val) || val < 100) val = 100;
    if (val > maxWager) val = maxWager;
    renderQuestionCard(unit, points, team, val);
  });
}

function renderQuestionCard(unit, points, team, wager) {
  const key = `${unit}-${points}`;
  const item = QUESTIONS[unit][points];
  const isDiscovery = wager !== null;
  const displayPoints = isDiscovery ? wager : points;

  modalRoot.innerHTML = `
    <div class="modal-backdrop">
      <div class="card">
        <button class="close-x" id="close-x">✕</button>
        <div class="card-top">
          <span class="specimen-code" style="background:${UNITS[unit].color}">SPECIMEN ${unit.toUpperCase()}-${points}</span>
          <span class="points-tag">${isDiscovery ? "🔬 " : ""}${displayPoints} pts</span>
        </div>
        <div class="timer-track"><div class="timer-fill" id="timer-fill"></div></div>
        <div class="question-text">${escapeHtml(item.q)}</div>
        <div class="answer-box" id="answer-box">
          <span class="lbl">Answer</span>${escapeHtml(item.a)}
        </div>
        <div class="actions" id="pre-actions">
          <button class="btn secondary" id="reveal-answer-btn">Reveal Answer</button>
        </div>
        <div id="judge-area"></div>
        <div id="steal-area"></div>
        <div class="stamp" id="stamp"></div>
      </div>
    </div>
  `;

  document.getElementById("close-x").addEventListener("click", closeModal);
  startCardTimer();

  document.getElementById("reveal-answer-btn").addEventListener("click", () => {
    document.getElementById("answer-box").classList.add("shown");
    stopCardTimer();
    document.getElementById("pre-actions").innerHTML = "";
    renderJudgeRow(unit, points, team, isDiscovery, displayPoints);
    playClick();
  });
}

function renderJudgeRow(unit, points, team, isDiscovery, displayPoints) {
  const judgeArea = document.getElementById("judge-area");
  judgeArea.innerHTML = `
    <div class="judge-row">
      <button class="judge-correct">✔ ${escapeHtml(team.name)} got it right</button>
      <button class="judge-wrong">✘ ${escapeHtml(team.name)} got it wrong</button>
    </div>
  `;
  judgeArea.querySelector(".judge-correct").addEventListener("click", () => {
    handleCorrect(team, unit, points, isDiscovery, displayPoints);
  });
  judgeArea.querySelector(".judge-wrong").addEventListener("click", () => {
    handleWrong(team, unit, points, isDiscovery, displayPoints);
  });
}

// ---------- Timer ----------
function startCardTimer() {
  state.timerLeft = TIMER_SECONDS;
  const fill = document.getElementById("timer-fill");
  if (!fill) return;
  fill.style.width = "100%";
  state.timerHandle = setInterval(() => {
    state.timerLeft -= 1;
    const pct = Math.max(0, (state.timerLeft / TIMER_SECONDS) * 100);
    const f = document.getElementById("timer-fill");
    if (f) {
      f.style.width = pct + "%";
      f.style.background = pct < 25 ? "var(--danger)" : pct < 60 ? "var(--gold)" : "var(--unit-b)";
    }
    if (state.timerLeft <= 0) stopCardTimer();
  }, 1000);
}
function stopCardTimer() {
  if (state.timerHandle) clearInterval(state.timerHandle);
  state.timerHandle = null;
}

// ---------- Correct / Wrong resolution ----------
function handleCorrect(team, unit, points, isDiscovery, displayPoints) {
  team.streak += 1;
  let gained = displayPoints;
  if (team.streak >= 2) gained += STREAK_BONUS;
  team.score += gained;

  showStamp("correct", "CORRECT");
  playCorrect();
  burstConfetti();

  markCellUsed(unit, points, team.avatar);
  renderScoreboard();

  setTimeout(() => {
    advanceTurn();
    closeModal();
  }, 1200);
}

function handleWrong(team, unit, points, isDiscovery, displayPoints) {
  team.streak = 0;
  showStamp("wrong", "MISSED");
  playWrong();

  if (isDiscovery) {
    team.score -= displayPoints;
    renderScoreboard();
    markCellUsed(unit, points, team.avatar);
    setTimeout(() => {
      advanceTurn();
      closeModal();
    }, 1200);
  } else {
    renderScoreboard();
    setTimeout(() => {
      renderStealPhase(unit, points, team);
    }, 700);
  }
}

function renderStealPhase(unit, points, missedTeam) {
  const stealArea = document.getElementById("steal-area");
  const judgeArea = document.getElementById("judge-area");
  if (!stealArea) return; // modal already closed
  judgeArea.innerHTML = "";

  const others = state.teams.filter((t) => t.id !== missedTeam.id);
  const stealPts = Math.round((points * STEAL_FRACTION) / 10) * 10;

  let buttonsHtml = others
    .map((t) => `<button data-team-id="${t.id}">${t.avatar} ${escapeHtml(t.name)} steals</button>`)
    .join("");

  stealArea.innerHTML = `
    <div class="steal-banner">⚡ Steal available — worth ${stealPts} pts</div>
    <div class="steal-teams">${buttonsHtml}</div>
    <button class="btn secondary" id="no-steal-btn" style="width:100%">No one steals — move on</button>
  `;

  others.forEach((t) => {
    stealArea.querySelector(`[data-team-id="${t.id}"]`).addEventListener("click", () => {
      renderStealJudge(t, stealPts, unit, points, missedTeam);
    });
  });
  document.getElementById("no-steal-btn").addEventListener("click", () => {
    markCellUsed(unit, points, null);
    advanceTurn();
    closeModal();
  });
}

function renderStealJudge(stealTeam, stealPts, unit, points, missedTeam) {
  const stealArea = document.getElementById("steal-area");
  stealArea.innerHTML = `
    <div class="steal-banner">${stealTeam.avatar} ${escapeHtml(stealTeam.name)} is attempting the steal for ${stealPts} pts</div>
    <div class="judge-row">
      <button class="judge-correct">✔ Correct — award steal</button>
      <button class="judge-wrong">✘ Incorrect — no steal</button>
    </div>
  `;
  stealArea.querySelector(".judge-correct").addEventListener("click", () => {
    stealTeam.streak += 1;
    stealTeam.score += stealPts;
    showStamp("correct", "STOLEN!");
    playSteal();
    burstConfetti();
    renderScoreboard();
    markCellUsed(unit, points, stealTeam.avatar);
    setTimeout(() => {
      advanceTurn();
      closeModal();
    }, 1200);
  });
  stealArea.querySelector(".judge-wrong").addEventListener("click", () => {
    playWrong();
    markCellUsed(unit, points, null);
    setTimeout(() => {
      advanceTurn();
      closeModal();
    }, 500);
  });
}

function showStamp(kind, text) {
  const stamp = document.getElementById("stamp");
  if (!stamp) return;
  stamp.textContent = text;
  stamp.className = `stamp show ${kind}`;
}

function markCellUsed(unit, points, wonByAvatar) {
  const key = `${unit}-${points}`;
  state.board[key].used = true;
  state.board[key].wonBy = wonByAvatar;
  state.usedCount += 1;
  renderBoard();
}

function advanceTurn() {
  state.activeTeamIndex = (state.activeTeamIndex + 1) % state.teams.length;
  renderTurnBanner();
  renderScoreboard();
  if (state.usedCount >= UNIT_ORDER.length * POINT_ROWS.length) {
    setTimeout(showWinScreen, 400);
  }
}

function closeModal() {
  stopCardTimer();
  modalRoot.innerHTML = "";
}

// ============================================
// WIN SCREEN
// ============================================
function showWinScreen() {
  gameScreen.classList.add("hidden");
  winScreen.classList.remove("hidden");

  const sorted = [...state.teams].sort((a, b) => b.score - a.score);
  const winner = sorted[0];
  winWinnerName.textContent = `${winner.avatar} ${winner.name}`;

  winStandings.innerHTML = sorted
    .map(
      (t, i) => `
      <div class="final-row">
        <span class="rank">#${i + 1}</span>
        <span class="avatar">${t.avatar}</span>
        <span class="name">${escapeHtml(t.name)}</span>
        <span class="score">${t.score}</span>
      </div>`
    )
    .join("");

  burstConfetti(60);
}

playAgainBtn.addEventListener("click", () => {
  state.teams.forEach((t) => {
    t.score = 0;
    t.streak = 0;
  });
  initBoard();
  winScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  renderGameScreen();
});

newGameBtn.addEventListener("click", () => {
  winScreen.classList.add("hidden");
  setupScreen.classList.remove("hidden");
  draftTeams = [];
  selectedTeamCount = 2;
  renderTeamCountRow();
  renderTeamSetupGrid();
  validateStart();
});

// ============================================
// SOUND (WebAudio, no external files)
// ============================================
let audioCtx = null;
function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function tone(freq, start, duration, type = "sine", gain = 0.15) {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.value = gain;
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  g.gain.setValueAtTime(gain, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  osc.stop(ctx.currentTime + start + duration);
}
function playCorrect() {
  tone(523.25, 0, 0.12, "triangle");
  tone(659.25, 0.1, 0.12, "triangle");
  tone(783.99, 0.2, 0.22, "triangle");
}
function playWrong() {
  tone(220, 0, 0.18, "sawtooth", 0.12);
  tone(160, 0.15, 0.28, "sawtooth", 0.12);
}
function playSteal() {
  tone(392, 0, 0.1, "square", 0.1);
  tone(587.33, 0.08, 0.1, "square", 0.1);
  tone(880, 0.16, 0.22, "square", 0.12);
}
function playClick() {
  tone(700, 0, 0.05, "square", 0.06);
}

// ============================================
// CONFETTI
// ============================================
const CONFETTI_COLORS = ["#C9922B", "#5B9C5E", "#22B8A0", "#D14B5A", "#F2C14E"];
function burstConfetti(count = 26) {
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    piece.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
    piece.style.opacity = 0.85 + "";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 3200);
  }
}

// ============================================
// INIT
// ============================================
renderTeamCountRow();
renderTeamSetupGrid();
validateStart();
