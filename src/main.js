import './style.css';

// ==================== CONFIG & DATA ====================
const TOTAL_QUESTIONS = 10;

const MODES = {
  add: { key: 'add', symbol: '+', name: 'บวกแสนสนุก', desc: 'นับรวมกันให้ได้เท่าไหร่เอ่ย', speechOp: 'บวก' },
  sub: { key: 'sub', symbol: '−', name: 'ลบหรรษา', desc: 'หักออกแล้วเหลือเท่าไหร่นะ', speechOp: 'ลบ' },
  mul: { key: 'mul', symbol: '×', name: 'คูณคูณคูณ', desc: 'มีกี่กลุ่ม กลุ่มละเท่าไหร่', speechOp: 'คูณ' },
  div: { key: 'div', symbol: '÷', name: 'หารแบ่งปัน', desc: 'แบ่งเท่า ๆ กัน ได้คนละกี่ชิ้น', speechOp: 'หารด้วย' },
  mix: { key: 'mix', symbol: '🌈', name: 'รวมมิตรแสนสนุก', desc: 'ตะลุยด่าน บวก ลบ คูณ หาร!' },
};

const COUNT_ITEMS = [
  { emoji: '🍎', name: 'แอปเปิ้ล' },
  { emoji: '🍓', name: 'สตรอว์เบอร์รี' },
  { emoji: '🍊', name: 'ส้ม' },
  { emoji: '⭐', name: 'ดาว' },
  { emoji: '🧁', name: 'คัพเค้ก' },
  { emoji: '🎈', name: 'ลูกโป่ง' },
  { emoji: '🍩', name: 'โดนัท' },
  { emoji: '🐻', name: 'น้องหมี' },
  { emoji: '🐟', name: 'น้องปลา' },
  { emoji: '🌸', name: 'ดอกไม้' },
  { emoji: '🍭', name: 'อมยิ้ม' },
  { emoji: '🐥', name: 'ลูกเจี๊ยบ' },
];

const PRAISE_MSGS = [
  'เก่งมากเลย! 🌟',
  'ยอดเยี่ยมไปเลย! 🎉',
  'สุดยอดเลยคนเก่ง! 🥳',
  'ถูกต้องนะค้าบ! 🎊',
  'ว้าว ฉลาดจังเลย! ✨',
  'เย้ ๆ เก่งที่สุด! 🌈',
];

const RETRY_MSGS = [
  'ลองใหม่อีกนิดนะ! 💪',
  'เกือบถูกแล้ว ลองนับดูอีกทีนะ! 😊',
  'ไม่เป็นไร ลองกดอีกตัวนะคนเก่ง! 🧸',
];

const MASCOTS = ['🐻', '🐰', '🐼', '🦊', '🦁', '🐸', '🐨', '🐯'];

// ==================== AUDIO ENGINE (Web Audio API) ====================
let audioCtx = null;
let soundEnabled = true;

function getAudioCtx() {
  if (!soundEnabled) return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.14, type = 'sine', volume = 0.18, startOffset = 0) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playPop() {
  playTone(520, 0.08, 'triangle', 0.14, 0);
}

function playCountNote(countIndex) {
  // Friendly pentatonic scale ascending for counting
  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
  const freq = scale[(countIndex - 1) % scale.length];
  playTone(freq, 0.16, 'sine', 0.16, 0);
}

function playCorrect() {
  playTone(523.25, 0.14, 'triangle', 0.2, 0);
  playTone(659.25, 0.14, 'triangle', 0.2, 0.09);
  playTone(783.99, 0.18, 'triangle', 0.22, 0.18);
  playTone(1046.5, 0.32, 'sine', 0.22, 0.28);
}

function playOops() {
  playTone(280, 0.15, 'sine', 0.16, 0);
  playTone(220, 0.22, 'sine', 0.16, 0.1);
}

function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  const times = [0, 0.12, 0.24, 0.36, 0.56, 0.68];
  const durs = [0.12, 0.12, 0.12, 0.18, 0.12, 0.45];
  notes.forEach((n, i) => playTone(n, durs[i], 'triangle', 0.2, times[i]));
}

function speakQuestion(q) {
  if (!soundEnabled || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const opWord = MODES[q.op].speechOp;
    const text = `${q.a} ${opWord} ${q.b} เท่ากับเท่าไหร่เอ่ย`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'th-TH';
    utter.rate = 0.9;
    utter.pitch = 1.1;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore if speech synthesis is unavailable
  }
}

// ==================== CONFETTI ENGINE ====================
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiParticles = [];
let confettiRaf = null;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function launchConfetti(count = 65) {
  const colors = ['#ff6b9d', '#ffd93d', '#2ed573', '#38bdf8', '#a78bfa', '#ff9f43', '#ff5d5d'];
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight * 0.35;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 10;
    confettiParticles.push({
      x: cx + (Math.random() - 0.5) * 160,
      y: cy + (Math.random() - 0.5) * 60,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 5,
      size: 7 + Math.random() * 9,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      gravity: 0.28 + Math.random() * 0.14,
      life: 1,
      shape: Math.random() > 0.45 ? 'rect' : 'circle',
    });
  }
  if (!confettiRaf) stepConfetti();
}

function stepConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles = confettiParticles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.rot += p.vRot;
    p.life -= 0.012;
    if (p.life <= 0 || p.y > confettiCanvas.height + 30) return false;

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rot * Math.PI) / 180);
    confettiCtx.globalAlpha = Math.max(0, p.life);
    confettiCtx.fillStyle = p.color;
    if (p.shape === 'rect') {
      confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
    } else {
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      confettiCtx.fill();
    }
    confettiCtx.restore();
    return true;
  });
  if (confettiParticles.length > 0) {
    confettiRaf = requestAnimationFrame(stepConfetti);
  } else {
    confettiRaf = null;
  }
}

// ==================== MATH QUESTION GENERATOR ====================
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateQuestion(modeKey, difficulty) {
  const ops = modeKey === 'mix' ? ['add', 'sub', 'mul', 'div'] : [modeKey];
  const op = pickRandom(ops);
  const isEasy = difficulty === 'easy';
  let a = 1;
  let b = 1;
  let answer = 2;

  if (op === 'add') {
    if (isEasy) {
      a = randInt(1, 5);
      b = randInt(1, 5);
    } else {
      a = randInt(2, 9);
      b = randInt(2, 9);
    }
    answer = a + b;
  } else if (op === 'sub') {
    if (isEasy) {
      a = randInt(2, 6);
      b = randInt(1, a - 1);
    } else {
      a = randInt(5, 12);
      b = randInt(1, a - 1);
    }
    answer = a - b;
  } else if (op === 'mul') {
    if (isEasy) {
      a = randInt(1, 3);
      b = randInt(2, 3);
    } else {
      a = randInt(2, 4);
      b = randInt(2, 4);
    }
    answer = a * b;
  } else {
    // Exact integer division
    if (isEasy) {
      b = randInt(2, 3);
      answer = randInt(1, 3);
    } else {
      b = randInt(2, 4);
      answer = randInt(2, 4);
    }
    a = b * answer;
  }

  // Generate 4 unique, kid-friendly choices
  const choiceSet = new Set([answer]);
  const offsets = shuffle([-3, -2, -1, 1, 2, 3, 4]);
  for (const off of offsets) {
    if (choiceSet.size >= 4) break;
    const candidate = answer + off;
    if (candidate >= 0 && candidate <= 25) {
      choiceSet.add(candidate);
    }
  }
  while (choiceSet.size < 4) {
    choiceSet.add(randInt(1, Math.max(8, answer + 5)));
  }

  return {
    op,
    a,
    b,
    answer,
    choices: shuffle([...choiceSet]),
    item: pickRandom(COUNT_ITEMS),
    mascot: pickRandom(MASCOTS),
  };
}

// ==================== GAME STATE ====================
const state = {
  screen: 'home', // 'home' | 'playing' | 'result'
  mode: 'add',
  difficulty: 'easy',
  qIndex: 0,
  score: 0,
  firstTryCorrect: 0,
  streak: 0,
  bestStreak: 0,
  currentQ: null,
  solved: false,
  hadWrongThisQ: false,
  wrongSet: new Set(),
  countedMap: new Map(), // itemKey -> count number
  countCursor: 0,
  feedback: { type: 'neutral', text: 'ลองแตะรูปภาพเพื่อนับทีละอันได้นะ!' },
  mascotIndex: 0,
};

const appEl = document.getElementById('app');

// ==================== ACTIONS ====================
function startMode(modeKey) {
  playPop();
  state.mode = modeKey;
  state.screen = 'playing';
  state.qIndex = 0;
  state.score = 0;
  state.firstTryCorrect = 0;
  state.streak = 0;
  state.bestStreak = 0;
  loadQuestion();
}

function loadQuestion() {
  state.currentQ = generateQuestion(state.mode, state.difficulty);
  state.solved = false;
  state.hadWrongThisQ = false;
  state.wrongSet = new Set();
  state.countedMap = new Map();
  state.countCursor = 0;
  state.feedback = {
    type: 'neutral',
    text: getNeutralHint(state.currentQ),
  };
  render();
}

function getNeutralHint(q) {
  if (q.op === 'add') return `นับ ${q.item.name} รวมกันทั้งสองกองเลย!`;
  if (q.op === 'sub') return `หักออก ${q.b} อัน เหลือ ${q.item.name} กี่อันเอ่ย?`;
  if (q.op === 'mul') return `${q.a} ตะกร้า ตะกร้าละ ${q.b} อัน นับรวมกันเลย!`;
  return `แบ่ง ${q.item.name} ${q.a} อัน ใส่ ${q.b} จาน ได้จานละกี่อันนะ?`;
}

function handleTapItem(itemKey) {
  if (state.countedMap.has(itemKey)) {
    playPop();
    return;
  }
  state.countCursor += 1;
  state.countedMap.set(itemKey, state.countCursor);
  playCountNote(state.countCursor);

  const btn = appEl.querySelector(`[data-item-key="${itemKey}"]`);
  if (btn) {
    btn.classList.add('counted');
    const existing = btn.querySelector('.count-badge');
    if (!existing) {
      const badge = document.createElement('span');
      badge.className = 'count-badge';
      badge.textContent = String(state.countCursor);
      btn.appendChild(badge);
    }
  }
}

function handleChoice(value) {
  if (state.solved || state.wrongSet.has(value)) return;
  const q = state.currentQ;

  if (value === q.answer) {
    state.solved = true;
    state.score += 1;
    if (!state.hadWrongThisQ) {
      state.firstTryCorrect += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    } else {
      state.streak = 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    }
    state.feedback = {
      type: 'good',
      text: pickRandom(PRAISE_MSGS),
    };
    playCorrect();
    launchConfetti(55);
    render();
  } else {
    state.hadWrongThisQ = true;
    state.wrongSet.add(value);
    state.streak = 0;
    state.feedback = {
      type: 'oops',
      text: pickRandom(RETRY_MSGS),
    };
    playOops();
    render();
  }
}

function nextQuestion() {
  playPop();
  if (state.qIndex + 1 >= TOTAL_QUESTIONS) {
    state.screen = 'result';
    playFanfare();
    launchConfetti(120);
    setTimeout(() => launchConfetti(80), 450);
    render();
  } else {
    state.qIndex += 1;
    loadQuestion();
  }
}

function goHome() {
  playPop();
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  state.screen = 'home';
  render();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  if (soundEnabled) playPop();
  render();
}

function setDifficulty(diff) {
  playPop();
  state.difficulty = diff;
  render();
}

// ==================== VISUAL COUNTING RENDERERS ====================
function renderItemBtn(emoji, key, idx, removed = false) {
  const countedNum = state.countedMap.get(key);
  const delay = Math.min(idx * 0.03, 0.45);
  return `
    <button
      type="button"
      class="count-item ${countedNum ? 'counted' : ''} ${removed ? 'removed' : ''}"
      data-item-key="${key}"
      style="animation-delay: ${delay}s"
      aria-label="นับ ${idx + 1}"
    >
      ${emoji}
      ${countedNum ? `<span class="count-badge">${countedNum}</span>` : ''}
    </button>
  `;
}

function renderVisualStage(q) {
  const emoji = q.item.emoji;
  let content = '';

  if (q.op === 'add') {
    const groupA = Array.from({ length: q.a }, (_, i) => renderItemBtn(emoji, `a-${i}`, i)).join('');
    const groupB = Array.from({ length: q.b }, (_, i) => renderItemBtn(emoji, `b-${i}`, q.a + i)).join('');
    content = `
      <div class="visual-row">
        <div class="visual-group">${groupA}</div>
        <span class="visual-sign">+</span>
        <div class="visual-group group-b">${groupB}</div>
      </div>
    `;
  } else if (q.op === 'sub') {
    const keepCount = q.a - q.b;
    const items = Array.from({ length: q.a }, (_, i) =>
      renderItemBtn(emoji, `s-${i}`, i, i >= keepCount),
    ).join('');
    content = `
      <div class="visual-row">
        <div class="visual-group">${items}</div>
      </div>
    `;
  } else if (q.op === 'mul') {
    const baskets = Array.from({ length: q.a }, (_, g) => {
      const items = Array.from({ length: q.b }, (_, i) =>
        renderItemBtn(emoji, `m-${g}-${i}`, g * q.b + i),
      ).join('');
      return `
        <div class="visual-group basket">
          <span class="basket-label">กลุ่มที่ ${g + 1}</span>
          <div class="basket-items">${items}</div>
        </div>
      `;
    }).join('');
    content = `<div class="visual-row">${baskets}</div>`;
  } else {
    // division: show `b` plates each containing `answer` items
    const baskets = Array.from({ length: q.b }, (_, g) => {
      const items = Array.from({ length: q.answer }, (_, i) =>
        renderItemBtn(emoji, `d-${g}-${i}`, g * q.answer + i),
      ).join('');
      return `
        <div class="visual-group basket div-basket">
          <span class="basket-label">จานที่ ${g + 1}</span>
          <div class="basket-items">${items}</div>
        </div>
      `;
    }).join('');
    content = `<div class="visual-row">${baskets}</div>`;
  }

  return `
    <div class="visual-stage">
      <div class="visual-tip">👆 แตะที่${q.item.name} เพื่อนับทีละอันได้เลย!</div>
      ${content}
    </div>
  `;
}

// ==================== SCREEN RENDERERS ====================
function renderHome() {
  const mascot = MASCOTS[state.mascotIndex % MASCOTS.length];
  appEl.innerHTML = `
    <div class="screen">
      <div class="top-bar" style="justify-content: flex-end;">
        <button class="icon-btn" id="btn-sound" aria-label="เปิดปิดเสียง">
          <span class="emoji">${soundEnabled ? '🔊' : '🔇'}</span>
          <span>${soundEnabled ? 'เสียงเปิด' : 'เสียงปิด'}</span>
        </button>
      </div>

      <div class="home-hero">
        <div class="mascot-badge" id="btn-mascot" title="แตะเปลี่ยนเพื่อน!">${mascot}</div>
        <h1 class="game-title">สวนสนุกตัวเลข</h1>
        <p class="game-subtitle">เกมคณิตศาสตร์อนุบาลแสนสนุก • บวก ลบ คูณ หาร</p>
      </div>

      <div class="difficulty-bar" role="group" aria-label="เลือกระดับความง่าย">
        <span class="diff-label">ระดับ:</span>
        <button class="diff-btn ${state.difficulty === 'easy' ? 'active' : ''}" data-diff="easy">
          🌱 ง่าย (อนุบาล 1-2)
        </button>
        <button class="diff-btn ${state.difficulty === 'medium' ? 'active' : ''}" data-diff="medium">
          🚀 สนุกท้าทาย (อนุบาล 3)
        </button>
      </div>

      <div class="mode-grid">
        <button class="mode-card add" data-mode="add">
          <div class="mode-icon">+</div>
          <div class="mode-info">
            <div class="mode-name">${MODES.add.name}</div>
            <div class="mode-desc">${MODES.add.desc}</div>
          </div>
        </button>

        <button class="mode-card sub" data-mode="sub">
          <div class="mode-icon">−</div>
          <div class="mode-info">
            <div class="mode-name">${MODES.sub.name}</div>
            <div class="mode-desc">${MODES.sub.desc}</div>
          </div>
        </button>

        <button class="mode-card mul" data-mode="mul">
          <div class="mode-icon">×</div>
          <div class="mode-info">
            <div class="mode-name">${MODES.mul.name}</div>
            <div class="mode-desc">${MODES.mul.desc}</div>
          </div>
        </button>

        <button class="mode-card div" data-mode="div">
          <div class="mode-icon">÷</div>
          <div class="mode-info">
            <div class="mode-name">${MODES.div.name}</div>
            <div class="mode-desc">${MODES.div.desc}</div>
          </div>
        </button>

        <button class="mode-card mix" data-mode="mix">
          <div class="mode-icon">🌈</div>
          <div class="mode-info">
            <div class="mode-name">${MODES.mix.name}</div>
            <div class="mode-desc">${MODES.mix.desc}</div>
          </div>
        </button>
      </div>
    </div>
  `;

  appEl.querySelector('#btn-sound').addEventListener('click', toggleSound);
  appEl.querySelector('#btn-mascot').addEventListener('click', () => {
    state.mascotIndex += 1;
    playCountNote(state.mascotIndex);
    render();
  });
  appEl.querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => setDifficulty(btn.dataset.diff));
  });
  appEl.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => startMode(btn.dataset.mode));
  });
}

function renderGame() {
  const q = state.currentQ;
  const opMeta = MODES[q.op];
  const progressDots = Array.from({ length: TOTAL_QUESTIONS }, (_, i) => {
    if (i < state.qIndex || (i === state.qIndex && state.solved)) {
      return '<span class="progress-dot done">✓</span>';
    }
    if (i === state.qIndex) return '<span class="progress-dot current">★</span>';
    return '<span class="progress-dot"></span>';
  }).join('');

  const canSpeak = 'speechSynthesis' in window;

  appEl.innerHTML = `
    <div class="screen">
      <div class="top-bar">
        <button class="icon-btn" id="btn-home">
          <span class="emoji">🏠</span>
          <span>หน้าแรก</span>
        </button>

        <div class="hud-pills">
          <span class="pill question-pill">ข้อ ${state.qIndex + 1}/${TOTAL_QUESTIONS}</span>
          <span class="pill score-pill">⭐ ${state.score}</span>
          ${state.streak >= 2 ? `<span class="pill streak-pill">🔥 x${state.streak}</span>` : ''}
        </div>

        <div class="top-actions">
          ${
            canSpeak
              ? `<button class="icon-btn" id="btn-speak" title="ฟังโจทย์" aria-label="ฟังโจทย์"><span class="emoji">🗣️</span></button>`
              : ''
          }
          <button class="icon-btn" id="btn-sound" aria-label="เปิดปิดเสียง">
            <span class="emoji">${soundEnabled ? '🔊' : '🔇'}</span>
          </button>
        </div>
      </div>

      <div class="progress-track" aria-label="ความคืบหน้า">
        ${progressDots}
      </div>

      <div class="game-card op-${q.op}">
        <div class="op-header">
          <span class="op-badge ${q.op}">${opMeta.symbol} ${opMeta.name}</span>
          <span class="prompt-hint">${opMeta.desc}</span>
        </div>

        <div class="equation-row" aria-live="polite">
          <span class="eq-num">${q.a}</span>
          <span class="eq-op ${q.op}">${opMeta.symbol}</span>
          <span class="eq-num">${q.b}</span>
          <span class="eq-op">=</span>
          <span class="eq-answer ${state.solved ? 'solved' : ''}">${state.solved ? q.answer : '?'}</span>
        </div>

        ${renderVisualStage(q)}

        <div class="choices-grid">
          ${q.choices
            .map((val, idx) => {
              const isWrong = state.wrongSet.has(val);
              const isCorrect = state.solved && val === q.answer;
              const disabled = state.solved || isWrong ? 'disabled' : '';
              return `
                <button
                  type="button"
                  class="choice-btn c-${idx} ${isWrong ? 'wrong' : ''} ${isCorrect ? 'correct' : ''}"
                  data-choice="${val}"
                  ${disabled}
                >
                  ${val}
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="feedback-bar ${state.feedback.type}">
          <div class="feedback-left">
            <span class="feedback-mascot">${state.solved ? '🥳' : state.feedback.type === 'oops' ? '🤗' : q.mascot}</span>
            <span class="feedback-text">${state.feedback.text}</span>
          </div>
          ${
            state.solved
              ? `<button class="next-btn" id="btn-next">${state.qIndex + 1 >= TOTAL_QUESTIONS ? 'ดูรางวัล 🏆' : 'ข้อต่อไป ➜'}</button>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  appEl.querySelector('#btn-home').addEventListener('click', goHome);
  appEl.querySelector('#btn-sound').addEventListener('click', toggleSound);
  const speakBtn = appEl.querySelector('#btn-speak');
  if (speakBtn) speakBtn.addEventListener('click', () => speakQuestion(q));

  appEl.querySelectorAll('[data-item-key]').forEach((btn) => {
    btn.addEventListener('click', () => handleTapItem(btn.dataset.itemKey));
  });

  appEl.querySelectorAll('[data-choice]').forEach((btn) => {
    btn.addEventListener('click', () => handleChoice(Number(btn.dataset.choice)));
  });

  const nextBtn = appEl.querySelector('#btn-next');
  if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
}

function renderResult() {
  const stars = state.firstTryCorrect >= 8 ? 3 : state.firstTryCorrect >= 5 ? 2 : 1;
  const msg =
    stars === 3
      ? 'เก่งสุด ๆ ไปเลย! แชมป์ตัวเลขตัวน้อย!'
      : stars === 2
        ? 'เยี่ยมมากเลย! ฝึกอีกนิดได้ 3 ดาวแน่นอน!'
        : 'เก่งมากที่เล่นจนจบ! มาลองอีกรอบกันนะ!';

  appEl.innerHTML = `
    <div class="screen">
      <div class="result-card">
        <div class="trophy">🏆</div>
        <h2 class="result-title">เย้! จบด่านแล้ว!</h2>
        <div class="stars-row" aria-label="ได้ ${stars} ดาว">
          <span class="star-slot ${stars >= 1 ? '' : 'dim'}">⭐</span>
          <span class="star-slot ${stars >= 2 ? '' : 'dim'}">⭐</span>
          <span class="star-slot ${stars >= 3 ? '' : 'dim'}">⭐</span>
        </div>
        <p class="game-subtitle">${msg}</p>

        <div class="stats-row">
          <div class="stat-box yellow">
            <div class="stat-value">${state.firstTryCorrect}/${TOTAL_QUESTIONS}</div>
            <div class="stat-label">ถูกในครั้งแรก</div>
          </div>
          <div class="stat-box pink">
            <div class="stat-value">${state.bestStreak}</div>
            <div class="stat-label">ตอบถูกต่อเนื่อง</div>
          </div>
        </div>

        <div class="result-actions">
          <button class="big-btn primary" id="btn-replay">🔄 เล่นอีกรอบ</button>
          <button class="big-btn secondary" id="btn-home">🏠 เลือกด่านอื่น</button>
        </div>
      </div>
    </div>
  `;

  appEl.querySelector('#btn-replay').addEventListener('click', () => startMode(state.mode));
  appEl.querySelector('#btn-home').addEventListener('click', goHome);
}

function render() {
  if (state.screen === 'home') {
    renderHome();
  } else if (state.screen === 'playing') {
    renderGame();
  } else {
    renderResult();
  }
}

// ==================== KEYBOARD SUPPORT ====================
window.addEventListener('keydown', (e) => {
  if (state.screen !== 'playing' || !state.currentQ) return;
  if (['1', '2', '3', '4'].includes(e.key) && !state.solved) {
    const idx = Number(e.key) - 1;
    const val = state.currentQ.choices[idx];
    if (val !== undefined) handleChoice(val);
  } else if ((e.key === 'Enter' || e.key === ' ') && state.solved) {
    e.preventDefault();
    nextQuestion();
  }
});

// ==================== BOOT ====================
render();
