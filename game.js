// ---------- Settings: the 3 modes ----------
const MODES = {
  easy:   { label: "Easy",   rounds: 15, seconds: 0 },
  medium: { label: "Medium", rounds: 20, seconds: 120 },
    hard:   { label: "Hard",   rounds: 30, seconds: 120, similar: true }
};

// ---------- Small helpers ----------
const $ = id => document.getElementById(id);

// Fair random shuffle (Fisher-Yates)
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Save and load from the browser's storage
function load(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : JSON.parse(v);
  } catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}

const bestKey = (topic, type, level) => `best:${topic.id}:${type.id}:${level}`;

// ---------- Sounds (made with code) ----------
let audioCtx;
let soundOn = load("soundOn", true);

function tone(freq, start, length, wave = "sine") {
  if (!soundOn) return;
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  const t = audioCtx.currentTime + start;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = wave;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + length);
}

const sounds = {
  correct: () => { tone(660, 0, 0.15); tone(880, 0.12, 0.25); },
  wrong:   () => tone(160, 0, 0.4, "sawtooth"),
  tick:    () => tone(1000, 0, 0.06, "square"),
  end:     () => { tone(880, 0, 0.15); tone(660, 0.15, 0.15); tone(440, 0.3, 0.3); }
};

function updateSoundButton() {
  $("sound").textContent = soundOn ? "🔊" : "🔇";
}
$("sound").onclick = () => {
  soundOn = !soundOn;
  save("soundOn", soundOn);
  updateSoundButton();
  sounds.correct();   // plays only when sound was just turned on
};

// ---------- Screens ----------
let game = null;   // everything about the game being played

function showScreen(name) {
  ["home", "play", "end"].forEach(id => {
    $(id).classList.toggle("hide", id !== name);
  });
}

// Menu: builds a card for every topic type, with a button per level
function renderHome() {
  const home = $("home");
  home.innerHTML = '<p class="muted">Pick a game and a difficulty.</p>';

  TOPICS.forEach(topic => {
    topic.types.forEach(type => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `<h3>${type.title}</h3><p class="muted">${type.hint}</p>`;

      const row = document.createElement("div");
      row.className = "levels";

      Object.keys(MODES).forEach(level => {
        const mode = MODES[level];
        const best = load(bestKey(topic, type, level), 0);
        const extra = mode.seconds ? ` · ${mode.seconds}s` : "";
        const btn = document.createElement("button");
        btn.className = "level-" + level;
        btn.innerHTML = `${mode.label}<small>${mode.rounds} Qs${extra}</small><small>Best ${best}</small>`;
        btn.onclick = () => startGame(topic, type, level);
        row.appendChild(btn);
      });

      card.appendChild(row);
      home.appendChild(card);
    });
  });

  showScreen("home");
}

// Picks 3 wrong options. In Hard, look-alike flags come first.
function pickWrong(topic, mode, pool, correct) {
  let wrong = [];

  if (mode.similar && topic.similar) {
    const ids = new Set();
    topic.similar.forEach(group => {
      if (group.includes(correct.id)) {
        group.forEach(id => { if (id !== correct.id) ids.add(id); });
      }
    });
    wrong = shuffle(topic.items.filter(item => ids.has(item.id))).slice(0, 3);
  }

  if (wrong.length < 3) {
    const used = wrong.map(item => item.id);
    const rest = pool.filter(item => item.id !== correct.id && !used.includes(item.id));
    wrong = wrong.concat(shuffle(rest).slice(0, 3 - wrong.length));
  }
  return wrong;
}

// ---------- Playing ----------
function startGame(topic, type, level) {
  const mode = MODES[level];
  const pool = topic.items.filter(item => item.level === level);

  // Pick the questions, each with 3 wrong options from the same level
  const questions = shuffle(pool).slice(0, mode.rounds).map(correct => {
        const wrong = pickWrong(topic, mode, pool, correct);
    return { correct: correct, options: shuffle([correct, ...wrong]) };
  });

  // Start downloading all the images now so the game feels fast
  if (topic.imageURL) {
    questions.forEach(q => q.options.forEach(item => { new Image().src = topic.imageURL(item); }));
  }

  game = {
    topic, type, level, mode, questions,
    index: 0, score: 0, locked: false, over: false,
    wrong: [], timeLeft: mode.seconds, timerId: null, startedAt: Date.now()
  };

  $("options").className = type.layout === "grid" ? "grid" : "";
  if (mode.seconds) startTimer();
  showScreen("play");
  showQuestion();
}

function startTimer() {
  game.timerId = setInterval(() => {
    game.timeLeft--;
    drawTimer();
    if (game.timeLeft > 0 && game.timeLeft <= 10) sounds.tick();
    if (game.timeLeft <= 0) endGame();
  }, 1000);
}

function drawTimer() {
  if (!game.mode.seconds) { $("timer").textContent = ""; return; }
  const m = Math.floor(game.timeLeft / 60);
  const s = String(game.timeLeft % 60).padStart(2, "0");
  $("timer").textContent = `⏱ ${m}:${s}`;
}

function showQuestion() {
  const q = game.questions[game.index];
  game.locked = false;

  $("count").textContent = `Question ${game.index + 1} of ${game.questions.length}`;
  $("score").textContent = `Score ${game.score}`;
  $("fill").style.width = (game.index / game.questions.length * 100) + "%";
  drawTimer();
  $("next").classList.add("hide");

  $("prompt").innerHTML = game.type.promptHTML(q.correct);

  const box = $("options");
  box.innerHTML = "";
  q.options.forEach(item => {
    const btn = document.createElement("button");
    btn.dataset.id = item.id;
    btn.innerHTML = game.type.optionHTML(item);
    btn.onclick = () => answer(btn, item);
    box.appendChild(btn);
  });
}

function answer(btn, item) {
  if (game.locked) return;          // ignore extra taps
  game.locked = true;

  const q = game.questions[game.index];
  const isRight = item.id === q.correct.id;

  // Highlight the correct option in green
  document.querySelectorAll("#options button").forEach(b => {
    if (b.dataset.id === q.correct.id) b.classList.add("ok");
  });

  if (isRight) {
    game.score++;
    sounds.correct();
  } else {
    btn.classList.add("bad");
    game.wrong.push(q.correct);
    sounds.wrong();
  }

  $("score").textContent = `Score ${game.score}`;
  $("fill").style.width = ((game.index + 1) / game.questions.length * 100) + "%";

  if (game.mode.seconds) {
    // Timed mode: move on automatically so no time is wasted
    const thisGame = game;
    setTimeout(() => { if (game === thisGame) nextQuestion(); }, 700);
  } else {
    // Untimed modes: wait for the Next button
    $("next").textContent = game.index === game.questions.length - 1 ? "See result" : "Next";
    $("next").classList.remove("hide");
  }
}

function nextQuestion() {
  if (game.over) return;
  game.index++;
  if (game.index >= game.questions.length) endGame();
  else showQuestion();
}
$("next").onclick = nextQuestion;

// ---------- Ending ----------
function endGame() {
  if (game.over) return;
  game.over = true;
  clearInterval(game.timerId);

  const key = bestKey(game.topic, game.type, game.level);
  const isBest = game.score > load(key, 0);
  if (isBest) save(key, game.score);

  sounds.end();
  $("final").textContent = `${game.score} / ${game.questions.length}`;
  $("note").textContent = isBest ? "New best score!" : "";
  const used = Math.round((Date.now() - game.startedAt) / 1000);
  $("timeUsed").textContent = "Time used: " + Math.floor(used / 60) + ":" + String(used % 60).padStart(2, "0");
  $("reviewTitle").textContent = game.wrong.length ? "Review your mistakes" : "No mistakes. Perfect!";

  const review = $("review");
  review.innerHTML = "";
  game.wrong.forEach(item => {
    const row = document.createElement("div");
    row.className = "review-row";
    row.innerHTML = game.topic.reviewHTML(item);
    review.appendChild(row);
  });

  showScreen("end");
}
$("again").onclick = renderHome;

// ---------- Start ----------
updateSoundButton();
renderHome();
