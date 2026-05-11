/* ═══════════════════════════════════════════════════
   STATE & DOM REFS
═══════════════════════════════════════════════════ */
const state = {
  qIndex: 0,
  scores: {},
  activeOpt: null,
  winnerKey: null,
  shareText: ""
};

const $ = id => document.getElementById(id);
const dom = {
  hero:        $('hero'),
  about:       $('aboutAura'),
  quiz:        $('quizSection'),
  results:     $('resultsSection'),
  startBtn:    $('startBtn'),
  nextBtn:     $('nextBtn'),
  qNum:        $('qNum'),
  progFill:    $('progressFill'),
  qText:       $('questionText'),
  opts:        $('optionsContainer'),
  // Result Display
  auraOrb:     $('auraOrb'),
  primName:    $('primaryName'),
  eBadge:      $('energyBadge'),
  tMeaning:    $('t-meaning'),
  tPros:       $('t-pros'),
  tCons:       $('t-cons'),
  tGrowth:     $('t-growth'),
  // Card Actions
  shareCardBtn:$('shareCardBtn'),
  shareCardWrap:$('shareCardWrap'),
  shareCanvas: $('shareCanvas'),
  downloadBtn: $('downloadBtn'),
  copyBtn:     $('copyBtn'),
  restartBtn:  $('restartBtn'),
  toast:       $('toast')
};

/* ═══════════════════════════════════════════════════
   QUIZ LOGIC
═══════════════════════════════════════════════════ */
dom.startBtn.onclick = () => {
  dom.hero.classList.add('hidden');
  dom.about.classList.add('hidden');
  dom.quiz.classList.remove('hidden');
  renderQuestion();
};

function renderQuestion() {
  const q = QUESTIONS[state.qIndex];
  dom.qNum.textContent = state.qIndex + 1;
  dom.progFill.style.width = `${(state.qIndex / QUESTIONS.length) * 100}%`;
  dom.qText.innerText = q.q;

  dom.opts.innerHTML = '';
  dom.nextBtn.disabled = true;

  q.opts.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    btn.innerHTML = `<span class="emoji">${opt.e}</span> <span>${opt.t}</span>`;
    btn.onclick = () => {
      if (state.activeOpt) state.activeOpt.classList.remove('active');
      btn.classList.add('active');
      state.activeOpt = btn;
      state.tempScores = opt.s;
      dom.nextBtn.disabled = false;
    };
    dom.opts.appendChild(btn);
  });
}

dom.nextBtn.onclick = () => {
  for (const [k, v] of Object.entries(state.tempScores)) {
    state.scores[k] = (state.scores[k] || 0) + v;
  }
  state.qIndex++;
  state.qIndex < QUESTIONS.length ? renderQuestion() : showResults();
};

/* ═══════════════════════════════════════════════════
   RESULTS & CARD GENERATION
═══════════════════════════════════════════════════ */
function showResults() {
  dom.quiz.classList.add('hidden');
  dom.results.classList.remove('hidden');

  const sorted = Object.entries(state.scores).sort((a, b) => b[1] - a[1]);
  state.winnerKey = sorted[0][0]; 
  const data = COLORS[state.winnerKey];

  // Update UI
  dom.primName.innerText = data.name;
  dom.auraOrb.style.background = data.hex;
  dom.auraOrb.style.boxShadow = `0 0 50px ${data.hex}`;
  dom.eBadge.innerText = `စွမ်းအင်: ${data.energy}`;
  dom.tMeaning.innerText = data.meaning;
  dom.tGrowth.innerText = data.growth;
  dom.tPros.innerHTML = data.pros.map(p => `<li>${p}</li>`).join('');
  dom.tCons.innerHTML = data.cons.map(c => `<li>${c}</li>`).join('');

  state.shareText = `ကျွန်ုပ်၏ Aura အရောင်မှာ ${data.name} ဖြစ်သည်။\n${data.meaning}`;
}

// 🎨 Card ဖန်တီးမယ် Button
dom.shareCardBtn.onclick = () => {
  generateShareCard();
  dom.shareCardWrap.classList.remove('hidden');
  dom.shareCardWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

// ⬇️ PNG Download Button
dom.downloadBtn.onclick = () => {
  const link = document.createElement('a');
  link.download = `aurafind-${state.winnerKey}.png`;
  link.href = dom.shareCanvas.toDataURL('image/png');
  link.click();
  toast("⬇️ ပုံကို သိမ်းဆည်းပြီးပါပြီ");
};

function generateShareCard() {
  const SIZE = 1080;
  const ctx = dom.shareCanvas.getContext('2d');
  dom.shareCanvas.width = SIZE;
  dom.shareCanvas.height = SIZE;

  const data = COLORS[state.winnerKey];

  // Background
  ctx.fillStyle = '#0a0712';
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Aura Glow
  const grad = ctx.createRadialGradient(SIZE/2, 400, 0, SIZE/2, 400, 450);
  grad.addColorStop(0, data.hex);
  grad.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SIZE, SIZE);
  ctx.globalAlpha = 1.0;

  // Text Styling
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  
  // Title
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('✦ AURAFIND RESULT ✦', SIZE/2, 100);

  // Name
  ctx.font = 'bold 90px sans-serif';
  ctx.fillText(data.name, SIZE/2, 600);

  // Meaning (Wrapped)
  ctx.font = '34px sans-serif';
  ctx.fillStyle = '#e8dff5';
  wrapText(ctx, data.meaning, SIZE/2, 720, 850, 55);

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = '28px sans-serif';
  ctx.fillText('aurafind.app • သင့်ရဲ့ Aura ကို ရှာဖွေပါ', SIZE/2, 1020);
}

// Helper: Text Wrapping
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split('');
  let line = '';
  for (let i = 0; i < words.length; i++) {
    let testLine = line + words[i];
    if (ctx.measureText(testLine).width > maxWidth) {
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

/* ═══════════════════════════════════════════════════
   ACTIONS & UTILS
═══════════════════════════════════════════════════ */
dom.copyBtn.onclick = () => {
  navigator.clipboard.writeText(state.shareText).then(() => toast("📋 Copy ကူးပြီးပါပြီ"));
};

dom.restartBtn.onclick = () => location.reload();

function toast(msg) {
  dom.toast.textContent = msg;
  dom.toast.classList.add('show');
  setTimeout(() => dom.toast.classList.remove('show'), 2000);
}