/**
 * MISLABELED — Interactive Story & Tactile Mechanics
 * Inspired by a real 16-year journey from age 17 to 33.
 */
(() => {
  const stage = document.getElementById('stage');
  const fogLayer = document.getElementById('fog-layer');
  const stampOverlay = document.getElementById('stamp-overlay');
  const stampMark = document.getElementById('stamp-mark');
  const stampTray = document.getElementById('stamp-tray');
  const progressFill = document.getElementById('progress-fill');
  const caseIdEl = document.getElementById('case-id');
  const soundToggle = document.getElementById('sound-toggle');
  const soundLabel = document.getElementById('sound-label');
  const restartMini = document.getElementById('restart-mini');
  const toastEl = document.getElementById('toast');

  const sound = window.soundEngine;

  let labels = [];
  let activeIntervals = [];
  let activeKeyHandler = null;
  let stats = {
    ritualCycles: 0,
    noiseCleared: 0,
    visualSeconds: 0,
    stickersPeeled: 0
  };

  /* ---------------- Utilities ---------------- */

  function clearTimers() {
    activeIntervals.forEach((id) => clearInterval(id));
    activeIntervals = [];
    if (activeKeyHandler) {
      window.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
    sound.stopNoise();
  }

  function addInterval(fn, ms) {
    const id = setInterval(fn, ms);
    activeIntervals.push(id);
    return id;
  }

  function setProgress(pct) {
    progressFill.style.width = `${pct}%`;
  }

  function setTheme(theme) {
    document.body.classList.toggle('theme-warm', theme === 'warm');
    document.body.classList.toggle('theme-dark', theme !== 'warm');
  }

  function setFog(level) {
    fogLayer.classList.remove('active-mild', 'active-heavy');
    if (level === 'mild') fogLayer.classList.add('active-mild');
    if (level === 'heavy') fogLayer.classList.add('active-heavy');
  }

  function addLabel(text) {
    if (labels.includes(text)) return;
    labels.push(text);
    renderTray();
  }

  function renderTray() {
    stampTray.innerHTML = '';
    labels.forEach((l) => {
      const span = document.createElement('span');
      span.className = 'tray-tag';
      span.textContent = l;
      stampTray.appendChild(span);
    });
  }

  function slamStamp(text, onDone) {
    stampMark.textContent = text;
    stampOverlay.classList.remove('visible');
    void stampOverlay.offsetWidth;
    stampOverlay.classList.add('visible');

    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');

    sound.playStamp();
    addLabel(text);

    setTimeout(() => {
      stampOverlay.classList.remove('visible');
      if (onDone) onDone();
    }, 1450);
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function render(html) {
    stage.innerHTML = html;
    stage.focus({ preventScroll: true });
  }

  /* ---------------- Global Controls ---------------- */

  soundToggle.addEventListener('click', () => {
    const on = sound.toggle();
    soundToggle.setAttribute('aria-pressed', String(on));
    soundLabel.textContent = on ? 'SOUND ON' : 'SOUND OFF';
    if (on) sound.playClick();
  });

  restartMini.addEventListener('click', () => {
    sound.playClick();
    resetGame();
  });

  function resetGame() {
    clearTimers();
    labels = [];
    stats = { ritualCycles: 0, noiseCleared: 0, visualSeconds: 0, stickersPeeled: 0 };
    renderTray();
    setTheme('dark');
    setFog('none');
    setProgress(0);
    caseIdEl.textContent = 'CASE FILE // 17—33';
    restartMini.classList.add('hidden');
    showTitle();
  }

  /* ---------------- Scene 0: Title Screen ---------------- */

  function showTitle() {
    render(`
      <section class="scene title-scene">
        <div class="folder-badge">AN INTERACTIVE STORY &nbsp;·&nbsp; AGES 17 TO 33</div>
        <h1 class="hero-title">MISLABELED</h1>
        <p class="hero-subtitle">
          Sixteen years of wrong stamps, loud streets, and thinking you were broken —
          until you stopped trying to learn the way everyone else did.
        </p>
        <div class="btn-row" style="justify-content:center;">
          <button id="btn-begin" class="btn btn-primary" type="button">OPEN CASE FILE →</button>
        </div>
        <div class="hero-meta">
          <span>~4 MINUTES</span>
          <span>·</span>
          <span>INTERACTIVE</span>
          <span>·</span>
          <span>BEST WITH SOUND</span>
        </div>
      </section>
    `);

    document.getElementById('btn-begin').addEventListener('click', () => {
      sound.ensureContext();
      sound.playClick();
      restartMini.classList.remove('hidden');
      showChapter1();
    });
  }

  /* ---------------- Scene 1: Age 17 — Dose + Scratch-off Fog ---------------- */

  function showChapter1() {
    clearTimers();
    setProgress(18);
    caseIdEl.textContent = 'FILE 01 // AGE 17';

    render(`
      <section class="scene">
        <article class="dossier">
          <div class="dossier-header">
            <span class="age-label">CHAPTER I &nbsp;·&nbsp; AGE 17</span>
            <span class="age-label">FIRST APPOINTMENT</span>
          </div>
          <h2 class="chapter-title">The First Fog</h2>
          <p class="prose">
            At seventeen, you only knew one thing: your mind didn't move like everyone else's.
            The psychologist listened for an hour and sent you to a neurologist.
          </p>
          <div class="quote-box teal">
            "It looks like childhood trauma. Start these antidepressants — give it time."
            <span class="quote-speaker">NEUROLOGIST · PRESCRIPTION #01</span>
          </div>

          <div class="pill-card" id="pill-card">
            <div class="pill-visual">
              <div class="capsule" id="capsule"></div>
              <div>
                <div class="pill-label">DAY <span id="pill-day">0</span> / 7</div>
                <div class="pill-status" id="pill-status">Unopened bottle on the desk.</div>
              </div>
            </div>
            <button id="btn-take-pill" class="btn btn-ghost" type="button">Take dose</button>
          </div>

          <div id="fog-wipe-wrap" class="hidden">
            <div class="fog-wipe-box" id="fog-wipe-box">
              <div class="fog-under-content">
                <p>You can't live inside this fog.</p>
                <button id="btn-stop-pill" class="btn btn-danger-soft" type="button">
                  Set the bottle aside →
                </button>
              </div>
              <canvas id="fog-canvas" class="fog-canvas" aria-label="Wipe away the fog"></canvas>
            </div>
            <div class="wipe-hint" id="wipe-hint">DRAG ACROSS THE GLASS TO WIPE THE FOG (0%)</div>
          </div>
        </article>
      </section>
    `);

    let day = 0;
    const statusLines = [
      'Unopened bottle on the desk.',
      'Heavy eyelids. Words feel slightly underwater.',
      'Hard to get out of bed. Thoughts move through wet cement.',
      'You sit on the edge of the bed staring at the wall.',
      'Everything sounds far away. You feel numb, not better.',
      'Your mind feels dimmed — like someone lowered the lights.',
      'Exhausted. You barely recognize your own focus.',
      'Day 7. Wipe through the fog to decide what comes next.'
    ];

    const btnTake = document.getElementById('btn-take-pill');
    const dayEl = document.getElementById('pill-day');
    const statusEl = document.getElementById('pill-status');
    const capsuleEl = document.getElementById('capsule');
    const wipeWrap = document.getElementById('fog-wipe-wrap');

    btnTake.addEventListener('click', () => {
      if (day >= 7) return;
      day += day === 0 ? 1 : 2;
      if (day > 7) day = 7;

      sound.playClick();
      dayEl.textContent = String(day);
      statusEl.textContent = statusLines[day];
      capsuleEl.style.opacity = String(Math.max(0.25, 1 - day * 0.1));
      capsuleEl.style.transform = `scale(${Math.max(0.82, 1 - day * 0.025)})`;

      if (day >= 2 && day < 5) setFog('mild');
      if (day >= 5) setFog('heavy');

      if (day >= 7) {
        btnTake.disabled = true;
        btnTake.textContent = 'Day 7 reached';
        wipeWrap.classList.remove('hidden');
        initFogCanvas();
      } else {
        btnTake.textContent = `Take next dose (Day ${Math.min(7, day + 2)})`;
      }
    });

    function initFogCanvas() {
      const canvas = document.getElementById('fog-canvas');
      const box = document.getElementById('fog-wipe-box');
      const hint = document.getElementById('wipe-hint');
      const btnStop = document.getElementById('btn-stop-pill');

      const rect = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      // Paint frosted fog glass
      const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      grad.addColorStop(0, 'rgba(38, 43, 49, 0.96)');
      grad.addColorStop(1, 'rgba(66, 73, 82, 0.95)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      // Soft mist streaks
      ctx.fillStyle = 'rgba(234, 228, 216, 0.08)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(rect.width * (0.15 + i * 0.14), rect.height * (0.3 + (i % 2) * 0.4), 38, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(234, 228, 216, 0.72)';
      ctx.font = '500 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('SWIPE / DRAG TO CLEAR THE FOG', rect.width / 2, rect.height / 2 + 4);

      let drawing = false;
      let cleared = false;
      let wipeCalls = 0;

      function scratch(clientX, clientY) {
        if (cleared) return;
        const r = canvas.getBoundingClientRect();
        const x = clientX - r.left;
        const y = clientY - r.top;

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 28, 0, Math.PI * 2);
        ctx.fill();

        wipeCalls += 1;
        if (wipeCalls % 5 === 0) sound.playWipe();

        // Check percentage cleared gently every 6 strokes
        if (wipeCalls % 6 === 0) {
          const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let transparent = 0;
          const step = 48;
          let total = 0;
          for (let i = 3; i < sample.length; i += 4 * step) {
            total += 1;
            if (sample[i] < 40) transparent += 1;
          }
          const pct = Math.min(100, Math.round((transparent / Math.max(1, total)) * 100));
          hint.textContent = `FOG CLEARED: ${pct}%`;
          if (pct >= 42) {
            cleared = true;
            canvas.classList.add('cleared');
            setFog('mild');
            hint.textContent = 'CLEAR ENOUGH TO CHOOSE.';
          }
        }
      }

      canvas.addEventListener('pointerdown', (e) => {
        drawing = true;
        canvas.setPointerCapture(e.pointerId);
        scratch(e.clientX, e.clientY);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!drawing) return;
        scratch(e.clientX, e.clientY);
      });
      canvas.addEventListener('pointerup', () => (drawing = false));
      canvas.addEventListener('pointercancel', () => (drawing = false));

      btnStop.addEventListener('click', () => {
        setFog('none');
        btnStop.disabled = true;
        slamStamp('DEPRESSION', () => showChapter2());
      });
    }
  }

  /* ---------------- Scene 2: Age 20 — Live Tension + Keyboard 1-2-3 ---------------- */

  function showChapter2() {
    clearTimers();
    setProgress(42);
    caseIdEl.textContent = 'FILE 02 // AGE 20';

    render(`
      <section class="scene">
        <article class="dossier">
          <div class="dossier-header">
            <span class="age-label">CHAPTER II &nbsp;·&nbsp; AGE 20</span>
            <span class="age-label">REFERRAL · GREEN PRESCRIPTION</span>
          </div>
          <h2 class="chapter-title">Count to Three</h2>
          <p class="prose">
            Three years later, you tried again. When you mentioned a quiet habit — counting to three so
            things would feel okay — you were referred to a psychiatrist.
          </p>

          <div class="ritual-panel">
            <div class="tension-row">
              <span class="tension-label">TENSION</span>
              <div class="tension-track"><div class="tension-fill" id="tension-fill"></div></div>
              <span class="tension-label" id="tension-pct">38%</span>
            </div>
            <div class="ritual-instruction" id="ritual-inst">
              Tap 1 → 2 → 3 before the tension climbs
            </div>
            <div class="ritual-buttons">
              <button class="count-btn next-target" data-n="1" type="button">1</button>
              <button class="count-btn" data-n="2" type="button">2</button>
              <button class="count-btn" data-n="3" type="button">3</button>
            </div>
            <div class="ritual-counter" id="ritual-counter">CYCLE 0 / 2</div>
            <div class="kbd-hint">Tip: You can also press keys 1, 2, 3</div>
          </div>

          <div id="ch2-followup" class="hidden">
            <p class="prose">
              Four months on stronger medication, the side effects became overwhelming — even during
              late-night duty shifts. You called the doctor to say it wasn't helping.
            </p>
            <p class="prose muted" style="margin-bottom:0.6rem;">How do you respond?</p>
            <div class="choice-stack" id="call-choices">
              <button class="choice-btn" type="button" data-choice="calm">
                "I'm scared of these side effects. Can we avoid raising the dose?"
              </button>
              <button class="choice-btn" type="button" data-choice="honest">
                "I don't like saying no, but I feel worse than before."
              </button>
            </div>
            <div id="call-reply" class="hidden">
              <div class="quote-box">
                "Other patients don't call my phone. I treated you differently, and it feels like you're
                taking advantage of that. Only call if you decide to continue."
                <span class="quote-speaker">PSYCHIATRIST · PHONE CALL</span>
              </div>
              <div class="btn-row">
                <button id="btn-ch2-next" class="btn btn-primary" type="button">
                  Hang up &amp; keep looking →
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>
    `);

    let expected = 1;
    let cycles = 0;
    let tension = 38;
    let done = false;

    const btns = Array.from(document.querySelectorAll('.count-btn'));
    const counter = document.getElementById('ritual-counter');
    const inst = document.getElementById('ritual-inst');
    const tensionFill = document.getElementById('tension-fill');
    const tensionPct = document.getElementById('tension-pct');
    const followup = document.getElementById('ch2-followup');

    const updateTension = () => {
      tension = Math.max(8, Math.min(98, tension));
      tensionFill.style.width = `${tension}%`;
      tensionFill.classList.toggle('high', tension >= 72);
      tensionPct.textContent = `${Math.round(tension)}%`;
    };
    updateTension();

    // Gently climb tension in real time until 2 cycles are done
    const tId = addInterval(() => {
      if (done) return;
      tension += 2.2;
      updateTension();
    }, 260);

    function handleStep(n) {
      if (done || n !== expected) return;
      const btn = btns[n - 1];
      sound.playTick(n);
      tension -= 14;
      updateTension();
      btn.classList.remove('next-target');
      btn.classList.add('done');

      if (n === 3) {
        cycles += 1;
        stats.ritualCycles = cycles;
        counter.textContent = `CYCLE ${cycles} / 2`;
        if (cycles >= 2) {
          done = true;
          clearInterval(tId);
          tension = 16;
          updateTension();
          inst.textContent = 'Temporary quiet. Then the phone call.';
          btns.forEach((b) => (b.disabled = true));
          followup.classList.remove('hidden');
          return;
        }
        expected = 1;
        setTimeout(() => {
          btns.forEach((b) => b.classList.remove('done'));
          btns[0].classList.add('next-target');
        }, 250);
      } else {
        expected = n + 1;
        btns[n].classList.add('next-target');
      }
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => handleStep(Number(btn.dataset.n)));
    });

    activeKeyHandler = (e) => {
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        handleStep(Number(e.key));
      }
    };
    window.addEventListener('keydown', activeKeyHandler);

    document.querySelectorAll('.choice-btn').forEach((cbtn) => {
      cbtn.addEventListener('click', () => {
        sound.playClick();
        document.getElementById('call-choices').classList.add('hidden');
        document.getElementById('call-reply').classList.remove('hidden');
      });
    });

    document.getElementById('btn-ch2-next').addEventListener('click', (e) => {
      e.target.disabled = true;
      slamStamp('OCD', () => showChapter3());
    });
  }

  /* ---------------- Scene 3: Age 24 — Moving Noise + Live dB ---------------- */

  function showChapter3() {
    clearTimers();
    setProgress(64);
    caseIdEl.textContent = 'FILE 03 // AGE 24';

    const noiseWords = [
      { text: 'CAR HORNS', top: 18, left: 16 },
      { text: 'FOOTSTEPS', top: 65, left: 20 },
      { text: 'SMALL TALK', top: 26, left: 68 },
      { text: 'BRIGHT LIGHTS', top: 68, left: 65 },
      { text: 'WHY AM I TIRED?', top: 44, left: 40 },
      { text: 'ANOTHER CLINIC', top: 16, left: 44 }
    ];

    render(`
      <section class="scene">
        <article class="dossier">
          <div class="dossier-header">
            <span class="age-label">CHAPTER III &nbsp;·&nbsp; AGE 24</span>
            <span class="age-label">THE HEAVY LABEL</span>
          </div>
          <h2 class="chapter-title">Too Loud Outside</h2>
          <p class="prose">
            One last hope. Another psychiatrist. This time, the label felt permanent — something
            you read about on forums late at night, trying to accept it as your lifelong companion.
          </p>

          <div class="db-bar">
            <span>AMBIENT NOISE LEVEL</span>
            <span id="db-value" class="db-value">96 dB</span>
          </div>

          <div class="overload-arena" id="overload-arena">
            <div class="overload-message" id="overload-message">
              "Borderline Personality Disorder. Chronic. Hard to manage."
              <br />
              <span style="font-size:0.82rem; opacity:0.75; font-family:var(--font-mono); letter-spacing:0.06em;">
                — You carried that label for nine years.
              </span>
            </div>
            ${noiseWords
              .map(
                (w, i) => `
              <button class="noise-chip" type="button" data-idx="${i}"
                style="top:${w.top}%; left:${w.left}%; animation-delay:${(i * 0.27).toFixed(2)}s;">
                ${w.text}
              </button>`
              )
              .join('')}
          </div>
          <p class="prose muted" style="font-size:0.84rem; margin-top:-0.4rem;">
            Tap each moving sound to silence the street.
          </p>

          <div class="btn-row">
            <button id="btn-ch3-next" class="btn btn-primary hidden" type="button">
              Fast forward to age 33 →
            </button>
          </div>
        </article>
      </section>
    `);

    sound.startNoise();
    let remaining = noiseWords.length;
    const arena = document.getElementById('overload-arena');
    const msgEl = document.getElementById('overload-message');
    const nextBtn = document.getElementById('btn-ch3-next');
    const dbEl = document.getElementById('db-value');
    const chips = Array.from(document.querySelectorAll('.noise-chip'));

    // Gently drift active noise chips around the arena
    addInterval(() => {
      chips.forEach((chip) => {
        if (chip.classList.contains('dismissed')) return;
        const newTop = 14 + Math.random() * 64;
        const newLeft = 8 + Math.random() * 68;
        chip.style.top = `${newTop}%`;
        chip.style.left = `${newLeft}%`;
      });
    }, 1700);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        if (chip.classList.contains('dismissed')) return;

        // Spawn tactile pop ripple
        const aRect = arena.getBoundingClientRect();
        const cRect = chip.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'pop-ripple';
        ripple.style.left = `${cRect.left - aRect.left + cRect.width / 2}px`;
        ripple.style.top = `${cRect.top - aRect.top + cRect.height / 2}px`;
        arena.appendChild(ripple);
        setTimeout(() => ripple.remove(), 550);

        chip.classList.add('dismissed');
        remaining -= 1;
        stats.noiseCleared += 1;

        const ratio = remaining / noiseWords.length;
        const db = Math.round(24 + ratio * 72);
        dbEl.textContent = `${db} dB`;
        dbEl.classList.toggle('quiet', remaining <= 2);

        sound.playPop(ratio);
        sound.setNoiseLevel(ratio);

        if (remaining === 0) {
          sound.stopNoise();
          msgEl.classList.add('clear');
          nextBtn.classList.remove('hidden');
        }
      });
    });

    nextBtn.addEventListener('click', () => {
      nextBtn.disabled = true;
      slamStamp('BPD', () => showChapter4TextWall());
    });
  }

  /* ---------------- Scene 4A: Age 33 — Standard Study Fails ---------------- */

  function showChapter4TextWall() {
    clearTimers();
    setProgress(80);
    caseIdEl.textContent = 'FILE 04 // AGE 33';

    const wallText =
      'A recursive function invokes itself within its own definition until a terminating base case condition prevents infinite execution stack overflow while preserving each intermediate activation frame in memory until control unwinds back to the original caller.';

    render(`
      <section class="scene">
        <article class="dossier">
          <div class="dossier-header">
            <span class="age-label">CHAPTER IV &nbsp;·&nbsp; AGE 33</span>
            <span class="age-label">LEARNING TO CODE</span>
          </div>
          <h2 class="chapter-title">Wait — Something Doesn't Fit</h2>
          <p class="prose">
            At 33, while learning a programming language, a quiet question stopped you cold:
            <em>Why did standard lectures and walls of text always feel impossible — like I was
            punishing myself just to memorize?</em>
          </p>

          <div class="study-wall" id="study-wall">
            ${wallText
              .split(' ')
              .map((w) => `<span class="study-word">${w}</span>`)
              .join('')}
          </div>

          <div class="meter-wrap">
            <div class="meter-track">
              <div class="meter-fill" id="study-meter"></div>
            </div>
            <div class="meter-caption">
              <span id="study-status">STANDARD METHOD: MEMORIZE TEXT</span>
              <span id="study-pct">0%</span>
            </div>
          </div>

          <div class="btn-row">
            <button id="btn-force-read" class="btn btn-ghost" type="button">Force yourself to memorize</button>
            <button id="btn-switch-visual" class="btn btn-amber hidden" type="button">
              Try your own way → Visual Map
            </button>
          </div>
        </article>
      </section>
    `);

    let attempts = 0;
    const meter = document.getElementById('study-meter');
    const pctEl = document.getElementById('study-pct');
    const statusEl = document.getElementById('study-status');
    const wall = document.getElementById('study-wall');
    const forceBtn = document.getElementById('btn-force-read');
    const switchBtn = document.getElementById('btn-switch-visual');

    // Interactive scramble when hovering/clicking the text wall
    wall.addEventListener('pointerdown', () => {
      wall.classList.add('scrambling');
      sound.playClick();
    });

    forceBtn.addEventListener('click', () => {
      attempts += 1;
      sound.playClick();
      wall.classList.add('scrambling');

      if (attempts === 1) {
        meter.style.width = '14%';
        pctEl.textContent = '14%';
        statusEl.textContent = 'WORDS DRIFTING. RE-READING PARAGRAPH...';
        forceBtn.textContent = 'Try harder (read again)';
      } else if (attempts === 2) {
        meter.style.width = '18%';
        pctEl.textContent = '18%';
        statusEl.textContent = 'TIRED. "MAYBE I\'M JUST SLOW?"';
        forceBtn.textContent = 'One more time';
        switchBtn.classList.remove('hidden');
      } else {
        meter.style.width = '11%';
        pctEl.textContent = '11%';
        statusEl.textContent = 'STANDARD METHOD IS FIGHTING YOUR BRAIN.';
      }
    });

    switchBtn.addEventListener('click', () => {
      sound.playChime(0);
      showChapter4VisualMap();
    });
  }

  /* ---------------- Scene 4B: Drag-to-Connect Visual Graph ---------------- */

  function showChapter4VisualMap() {
    clearTimers();
    setTheme('warm');
    setProgress(92);
    caseIdEl.textContent = 'BREAKTHROUGH // AGE 33';

    const startTime = Date.now();

    const nodes = [
      { id: 'input', step: '01', title: 'INPUT', ex: 'countdown(3)', x: 16, y: 28 },
      { id: 'check', step: '02', title: 'BASE CASE?', ex: 'n === 0? stop', x: 50, y: 24 },
      { id: 'call', step: '03', title: 'CALL SELF', ex: 'countdown(n - 1)', x: 82, y: 50 },
      { id: 'stack', step: '04', title: 'UNWIND', ex: 'return 3→2→1', x: 50, y: 76 },
      { id: 'out', step: '05', title: 'OUTPUT', ex: 'done!', x: 16, y: 72 }
    ];

    const requiredEdges = [
      ['input', 'check'],
      ['check', 'call'],
      ['call', 'stack'],
      ['stack', 'out']
    ];

    render(`
      <section class="scene">
        <article class="dossier">
          <div class="dossier-header">
            <span class="age-label">VISUAL MODE &nbsp;·&nbsp; YOUR LANGUAGE</span>
            <span class="age-label">DRAG OR TAP</span>
          </div>
          <h2 class="chapter-title">Draw the Shape of It</h2>
          <p class="prose muted">
            Same concept — recursion — with zero wall of text. <strong>Drag</strong> a line or
            <strong>tap</strong> nodes in order: 01 → 02 → 03 → 04 → 05.
          </p>

          <div class="graph-wrap" id="graph-wrap">
            <svg class="graph-svg" id="graph-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
              ${requiredEdges
                .map(([a, b]) => {
                  const na = nodes.find((n) => n.id === a);
                  const nb = nodes.find((n) => n.id === b);
                  return `<line class="graph-edge-hint" x1="${na.x}" y1="${na.y}" x2="${nb.x}" y2="${nb.y}" />`;
                })
                .join('')}
              <line id="preview-line" class="graph-edge-preview" x1="0" y1="0" x2="0" y2="0" visibility="hidden" />
            </svg>
            <canvas id="sparkle-canvas" class="graph-sparkle-canvas"></canvas>
            ${nodes
              .map(
                (n) => `
              <button class="graph-node" type="button" data-id="${n.id}"
                style="left:${n.x}%; top:${n.y}%;">
                <span class="node-step">${n.step}</span>
                <span class="node-title">${n.title}</span>
                <span class="node-example">${n.ex}</span>
              </button>`
              )
              .join('')}
          </div>

          <div class="meter-wrap">
            <div class="meter-track">
              <div class="meter-fill sage" id="visual-meter" style="width:0%"></div>
            </div>
            <div class="meter-caption">
              <span id="visual-status">CONNECTED: 0 / 4</span>
              <span id="visual-pct">0%</span>
            </div>
          </div>

          <div class="graph-hint" id="graph-hint">Start from 01 · INPUT</div>
        </article>
      </section>
    `);

    const wrap = document.getElementById('graph-wrap');
    const svg = document.getElementById('graph-svg');
    const preview = document.getElementById('preview-line');
    const meter = document.getElementById('visual-meter');
    const statusEl = document.getElementById('visual-status');
    const pctEl = document.getElementById('visual-pct');
    const hintEl = document.getElementById('graph-hint');
    const nodeEls = Array.from(document.querySelectorAll('.graph-node'));

    let currentStep = 0;
    let selectedId = 'input';
    let dragging = false;

    nodeEls.find((e) => e.dataset.id === 'input').classList.add('selected');

    function toSvgCoords(clientX, clientY) {
      const r = wrap.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)),
        y: Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100))
      };
    }

    function launchSparkles() {
      const canvas = document.getElementById('sparkle-canvas');
      if (!canvas) return;
      const r = wrap.getBoundingClientRect();
      canvas.width = r.width;
      canvas.height = r.height;
      const ctx = canvas.getContext('2d');
      const colors = ['#d47632', '#4a785f', '#e7b45b', '#f59e0b'];
      const particles = Array.from({ length: 42 }, () => ({
        x: r.width * 0.5,
        y: r.height * 0.5,
        vx: (Math.random() - 0.5) * 9,
        vy: (Math.random() - 0.7) * 9,
        size: 3 + Math.random() * 4,
        life: 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      }));

      let frames = 0;
      function tick() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.16;
          p.life -= 0.018;
          if (p.life > 0) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
        frames += 1;
        if (frames < 75) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }

    function completeEdge(from, to) {
      const na = nodes.find((n) => n.id === from);
      const nb = nodes.find((n) => n.id === to);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('class', 'graph-edge');
      line.setAttribute('x1', String(na.x));
      line.setAttribute('y1', String(na.y));
      line.setAttribute('x2', String(nb.x));
      line.setAttribute('y2', String(nb.y));
      svg.insertBefore(line, preview);

      nodeEls.find((e) => e.dataset.id === from).classList.remove('selected');
      nodeEls.find((e) => e.dataset.id === from).classList.add('connected');
      nodeEls.find((e) => e.dataset.id === to).classList.add('connected');

      currentStep += 1;
      sound.playChime(currentStep);

      const pct = Math.round((currentStep / requiredEdges.length) * 100);
      meter.style.width = `${pct}%`;
      pctEl.textContent = `${pct}%`;
      statusEl.textContent = `CONNECTED: ${currentStep} / ${requiredEdges.length}`;

      preview.setAttribute('visibility', 'hidden');

      if (currentStep >= requiredEdges.length) {
        selectedId = null;
        stats.visualSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
        hintEl.textContent = 'It clicked. And it stays with you.';
        sound.playBreakthrough();
        launchSparkles();
        setTimeout(() => showEpilogue(), 1350);
      } else {
        selectedId = to;
        nodeEls.find((e) => e.dataset.id === to).classList.add('selected');
        const nextTarget = nodes.find((n) => n.id === requiredEdges[currentStep][1]);
        hintEl.textContent = `Now connect to ${nextTarget.step} · ${nextTarget.title}`;
      }
    }

    // Live drag thread preview across the board
    wrap.addEventListener('pointermove', (e) => {
      if (!dragging || !selectedId || currentStep >= requiredEdges.length) return;
      const na = nodes.find((n) => n.id === selectedId);
      const pt = toSvgCoords(e.clientX, e.clientY);
      preview.setAttribute('x1', String(na.x));
      preview.setAttribute('y1', String(na.y));
      preview.setAttribute('x2', String(pt.x));
      preview.setAttribute('y2', String(pt.y));
      preview.setAttribute('visibility', 'visible');
    });

    wrap.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      preview.setAttribute('visibility', 'hidden');
      const [from, to] = requiredEdges[currentStep] || [];
      if (selectedId !== from) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const targetBtn = el ? el.closest('.graph-node') : null;
      if (targetBtn && targetBtn.dataset.id === to) {
        completeEdge(from, to);
      }
    });

    nodeEls.forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        const id = btn.dataset.id;
        const [from] = requiredEdges[currentStep] || [];
        if (id === from) {
          dragging = true;
          selectedId = id;
          nodeEls.forEach((el) => el.classList.remove('selected'));
          btn.classList.add('selected');
          const na = nodes.find((n) => n.id === id);
          const pt = toSvgCoords(e.clientX, e.clientY);
          preview.setAttribute('x1', String(na.x));
          preview.setAttribute('y1', String(na.y));
          preview.setAttribute('x2', String(pt.x));
          preview.setAttribute('y2', String(pt.y));
        }
      });

      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const [from, to] = requiredEdges[currentStep] || [];
        if (!from) return;

        if (id === to && selectedId === from) {
          completeEdge(from, to);
        } else if (id === from) {
          selectedId = id;
          nodeEls.forEach((el) => el.classList.remove('selected'));
          btn.classList.add('selected');
          sound.playClick();
        } else {
          btn.classList.remove('shake-mini');
          void btn.offsetWidth;
          btn.classList.add('shake-mini');
          const targetNode = nodes.find((n) => n.id === to);
          hintEl.textContent = `Connect to ${targetNode.step} · ${targetNode.title}`;
        }
      });
    });
  }

  /* ---------------- Scene 5: Epilogue — Peelable Stickers & Stats ---------------- */

  function showEpilogue() {
    clearTimers();
    setTheme('warm');
    setProgress(100);
    caseIdEl.textContent = 'REWRITTEN // AGE 33';

    const allStickers = [...labels, '"BROKEN"'];

    render(`
      <section class="scene">
        <article class="dossier">
          <div class="dossier-header">
            <span class="age-label">EPILOGUE &nbsp;·&nbsp; AGE 33</span>
            <span class="age-label">CASE REOPENED</span>
          </div>
          <h2 class="chapter-title">You Were Never Behind.</h2>
          <p class="prose">
            For sixteen years, you thought memorizing walls of text was the only measure of a mind.
            Tap each old label below to peel it off the card.
          </p>

          <div class="discovery-card">
            <div class="sticker-zone" id="sticker-zone">
              ${allStickers
                .map((l) => `<button class="peel-sticker" type="button">${l}</button>`)
                .join('')}
            </div>

            <h3 class="new-truth">Different wiring isn't a defect — it's a different map.</h3>
            <p class="prose muted" style="margin-bottom:0;">
              Always question a label that doesn't fit. Learn how <em>your</em> mind sees the world,
              and stay open to real, neurodivergence-informed support when you're ready.
            </p>

            <div class="epilogue-grid">
              <div class="trait-note">
                <strong>Deep Focus</strong>
                <span>When something genuinely matters to you, you don't skim it — you map the whole thing.</span>
              </div>
              <div class="trait-note">
                <strong>Visual Memory</strong>
                <span>Graphs, diagrams, and links stick long after rote memorization fades.</span>
              </div>
              <div class="trait-note">
                <strong>Self-Advocacy</strong>
                <span>Saying "this doesn't work for me" isn't stubbornness. It's clarity.</span>
              </div>
            </div>

            <div class="stats-strip">
              <span>RITUAL CYCLES: <strong>${stats.ritualCycles}</strong></span>
              <span>NOISE SILENCED: <strong>${stats.noiseCleared}</strong></span>
              <span>VISUAL MAP TIME: <strong>${stats.visualSeconds}s</strong></span>
            </div>
          </div>

          <div class="btn-row">
            <button id="btn-share" class="btn btn-amber" type="button">Copy share link &amp; note</button>
            <button id="btn-replay" class="btn btn-ghost" type="button">Play again</button>
          </div>
        </article>
      </section>
    `);

    document.querySelectorAll('.peel-sticker').forEach((st) => {
      st.addEventListener('click', () => {
        if (st.classList.contains('peeled')) return;
        st.classList.add('peeled');
        stats.stickersPeeled += 1;
        sound.playPeel();
        if (stats.stickersPeeled === allStickers.length) {
          sound.playChime(4);
          showToast('All old labels peeled off.');
        }
      });
    });

    document.getElementById('btn-share').addEventListener('click', () => {
      sound.playClick();
      const url = window.location.href;
      const text = `I just played MISLABELED — it took me ${stats.visualSeconds}s to connect the visual map after fighting a wall of text. ${url}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => showToast('Copied share text to clipboard'))
          .catch(() => showToast('Share URL ready in your browser bar'));
      } else {
        showToast('Share URL ready in your browser bar');
      }
    });

    document.getElementById('btn-replay').addEventListener('click', () => {
      sound.playClick();
      resetGame();
    });
  }

  /* Kick off */
  showTitle();
})();
