/**
 * MISLABELED — Interactive Story & Mechanics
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
  let fogTimer = null;
  let scrambleTimer = null;

  /* ---------------- Utilities ---------------- */

  function clearTimers() {
    if (fogTimer) {
      clearTimeout(fogTimer);
      fogTimer = null;
    }
    if (scrambleTimer) {
      clearInterval(scrambleTimer);
      scrambleTimer = null;
    }
    sound.stopNoise();
  }

  function setProgress(pct) {
    progressFill.style.width = `${pct}%`;
  }

  function setTheme(theme) {
    if (theme === 'warm') {
      document.body.classList.remove('theme-dark');
      document.body.classList.add('theme-warm');
    } else {
      document.body.classList.remove('theme-warm');
      document.body.classList.add('theme-dark');
    }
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
    void stampOverlay.offsetWidth; // Reflow to restart animation
    stampOverlay.classList.add('visible');

    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');

    sound.playStamp();
    addLabel(text);

    setTimeout(() => {
      stampOverlay.classList.remove('visible');
      if (onDone) onDone();
    }, 1500);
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
          <span>BEST WITH SOUND</span>
          <span>·</span>
          <span>ENGLISH</span>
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

  /* ---------------- Scene 1: Age 17 — The First Stamp ---------------- */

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

          <div class="btn-row">
            <button id="btn-stop-pill" class="btn btn-danger-soft hidden" type="button">
              Stop after one week →
            </button>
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
      'Day 7. You decide you cannot stay inside this fog.'
    ];

    const btnTake = document.getElementById('btn-take-pill');
    const btnStop = document.getElementById('btn-stop-pill');
    const dayEl = document.getElementById('pill-day');
    const statusEl = document.getElementById('pill-status');
    const capsuleEl = document.getElementById('capsule');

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
        btnTake.textContent = 'Bottle set aside';
        btnStop.classList.remove('hidden');
      } else {
        btnTake.textContent = `Take next dose (Day ${Math.min(7, day + 2)})`;
      }
    });

    btnStop.addEventListener('click', () => {
      setFog('none');
      btnStop.disabled = true;
      slamStamp('DEPRESSION', () => {
        showChapter2();
      });
    });
  }

  /* ---------------- Scene 2: Age 20 — Count to Three ---------------- */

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
            <div class="ritual-instruction" id="ritual-inst">
              Tap 1 → 2 → 3 to calm the tension
            </div>
            <div class="ritual-buttons">
              <button class="count-btn next-target" data-n="1" type="button">1</button>
              <button class="count-btn" data-n="2" type="button">2</button>
              <button class="count-btn" data-n="3" type="button">3</button>
            </div>
            <div class="ritual-counter" id="ritual-counter">CYCLE 0 / 2</div>
          </div>

          <div id="ch2-followup" class="hidden">
            <p class="prose">
              Four months on stronger medication, the side effects became overwhelming — even during
              late-night duty shifts. You called the doctor to say it wasn't helping and asked not to
              increase the dose.
            </p>
            <div class="quote-box">
              "Other patients don't call my phone. I treated you differently, and it feels like you're
              taking advantage of that. Only call if you decide to continue."
              <span class="quote-speaker">PSYCHIATRIST · PHONE CALL</span>
            </div>
            <div class="btn-row">
              <button id="btn-ch2-next" class="btn btn-primary" type="button">Hang up &amp; keep looking →</button>
            </div>
          </div>
        </article>
      </section>
    `);

    let expected = 1;
    let cycles = 0;
    const btns = Array.from(document.querySelectorAll('.count-btn'));
    const counter = document.getElementById('ritual-counter');
    const inst = document.getElementById('ritual-inst');
    const followup = document.getElementById('ch2-followup');

    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = Number(btn.dataset.n);
        if (n !== expected) return;

        sound.playTick(n);
        btn.classList.remove('next-target');
        btn.classList.add('done');

        if (n === 3) {
          cycles += 1;
          counter.textContent = `CYCLE ${cycles} / 2`;
          if (cycles >= 2) {
            inst.textContent = 'Temporary quiet. Then the phone call.';
            btns.forEach((b) => (b.disabled = true));
            followup.classList.remove('hidden');
            return;
          }
          expected = 1;
          setTimeout(() => {
            btns.forEach((b) => b.classList.remove('done'));
            btns[0].classList.add('next-target');
          }, 260);
        } else {
          expected = n + 1;
          btns[n].classList.add('next-target');
        }
      });
    });

    document.getElementById('btn-ch2-next').addEventListener('click', (e) => {
      e.target.disabled = true;
      slamStamp('OCD', () => {
        showChapter3();
      });
    });
  }

  /* ---------------- Scene 3: Age 24 — Sensory Overload & BPD ---------------- */

  function showChapter3() {
    clearTimers();
    setProgress(64);
    caseIdEl.textContent = 'FILE 03 // AGE 24';

    const noiseWords = [
      { text: 'CAR HORNS', top: '18%', left: '14%' },
      { text: 'FOOTSTEPS', top: '62%', left: '18%' },
      { text: 'SMALL TALK', top: '26%', left: '66%' },
      { text: 'BRIGHT LIGHTS', top: '68%', left: '62%' },
      { text: 'WHY AM I TIRED?', top: '44%', left: '38%' },
      { text: 'ANOTHER CLINIC', top: '15%', left: '42%' }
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
          <p class="prose muted">
            Tap the noise away to read what was sitting underneath.
          </p>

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
                style="top:${w.top}; left:${w.left}; animation-delay:${(i * 0.27).toFixed(2)}s;">
                ${w.text}
              </button>`
              )
              .join('')}
          </div>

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
    const msgEl = document.getElementById('overload-message');
    const nextBtn = document.getElementById('btn-ch3-next');

    document.querySelectorAll('.noise-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        if (chip.classList.contains('dismissed')) return;
        chip.classList.add('dismissed');
        remaining -= 1;
        sound.playPop(remaining / noiseWords.length);
        sound.setNoiseLevel(remaining / noiseWords.length);

        if (remaining === 0) {
          sound.stopNoise();
          msgEl.classList.add('clear');
          nextBtn.classList.remove('hidden');
        }
      });
    });

    nextBtn.addEventListener('click', () => {
      nextBtn.disabled = true;
      slamStamp('BPD', () => {
        showChapter4TextWall();
      });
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

  /* ---------------- Scene 4B: THE BREAKTHROUGH — Visual Graph ---------------- */

  function showChapter4VisualMap() {
    clearTimers();
    setTheme('warm');
    setProgress(92);
    caseIdEl.textContent = 'BREAKTHROUGH // AGE 33';

    const nodes = [
      { id: 'input', step: '01', title: 'INPUT', x: 16, y: 28 },
      { id: 'check', step: '02', title: 'BASE CASE?', x: 50, y: 24 },
      { id: 'call', step: '03', title: 'CALL SELF', x: 82, y: 50 },
      { id: 'stack', step: '04', title: 'UNWIND', x: 50, y: 76 },
      { id: 'out', step: '05', title: 'OUTPUT', x: 16, y: 72 }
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
            <span class="age-label">NO MEMORIZATION</span>
          </div>
          <h2 class="chapter-title">Draw the Shape of It</h2>
          <p class="prose muted">
            Same idea — zero wall of text. Connect the steps in order (<strong>01 → 02 → 03 → 04 → 05</strong>)
            by clicking each node.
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
            </svg>
            ${nodes
              .map(
                (n) => `
              <button class="graph-node" type="button" data-id="${n.id}"
                style="left:${n.x}%; top:${n.y}%;">
                <span class="node-step">${n.step}</span>
                <span class="node-title">${n.title}</span>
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

          <div class="graph-hint" id="graph-hint">Start by tapping 01 · INPUT</div>
        </article>
      </section>
    `);

    const svg = document.getElementById('graph-svg');
    const meter = document.getElementById('visual-meter');
    const statusEl = document.getElementById('visual-status');
    const pctEl = document.getElementById('visual-pct');
    const hintEl = document.getElementById('graph-hint');

    let currentStep = 0; // index into requiredEdges
    const nodeEls = Array.from(document.querySelectorAll('.graph-node'));

    const highlightExpected = () => {
      nodeEls.forEach((el) => el.classList.remove('selected'));
      if (currentStep === 0) {
        nodeEls.find((e) => e.dataset.id === 'input').classList.add('selected');
      }
    };
    highlightExpected();

    let selectedId = null;

    nodeEls.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const [from, to] = requiredEdges[currentStep] || [];

        if (!selectedId) {
          if (id === from) {
            selectedId = id;
            nodeEls.forEach((e) => e.classList.remove('selected'));
            btn.classList.add('selected');
            sound.playClick();
            const targetNode = nodes.find((n) => n.id === to);
            hintEl.textContent = `Now connect to ${targetNode.step} · ${targetNode.title}`;
          } else {
            btn.classList.remove('shake-mini');
            void btn.offsetWidth;
            btn.classList.add('shake-mini');
            const fromNode = nodes.find((n) => n.id === from);
            hintEl.textContent = `Tap ${fromNode.step} · ${fromNode.title} first`;
          }
          return;
        }

        if (id === to) {
          const na = nodes.find((n) => n.id === from);
          const nb = nodes.find((n) => n.id === to);
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('class', 'graph-edge');
          line.setAttribute('x1', String(na.x));
          line.setAttribute('y1', String(na.y));
          line.setAttribute('x2', String(nb.x));
          line.setAttribute('y2', String(nb.y));
          svg.appendChild(line);

          nodeEls.find((e) => e.dataset.id === from).classList.remove('selected');
          nodeEls.find((e) => e.dataset.id === from).classList.add('connected');
          btn.classList.add('connected');

          currentStep += 1;
          sound.playChime(currentStep);

          const pct = Math.round((currentStep / requiredEdges.length) * 100);
          meter.style.width = `${pct}%`;
          pctEl.textContent = `${pct}%`;
          statusEl.textContent = `CONNECTED: ${currentStep} / ${requiredEdges.length}`;

          if (currentStep >= requiredEdges.length) {
            selectedId = null;
            hintEl.textContent = 'It clicked. And it stays with you.';
            sound.playBreakthrough();
            setTimeout(() => showEpilogue(), 1100);
          } else {
            // Seamlessly chain to the next step
            selectedId = to;
            btn.classList.add('selected');
            const nextTarget = nodes.find((n) => n.id === requiredEdges[currentStep][1]);
            hintEl.textContent = `Now connect to ${nextTarget.step} · ${nextTarget.title}`;
          }
        } else if (id !== selectedId) {
          btn.classList.remove('shake-mini');
          void btn.offsetWidth;
          btn.classList.add('shake-mini');
        }
      });
    });
  }

  /* ---------------- Scene 5: Epilogue & Shareable Card ---------------- */

  function showEpilogue() {
    clearTimers();
    setTheme('warm');
    setProgress(100);
    caseIdEl.textContent = 'REWRITTEN // AGE 33';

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
            The moment you drew the connections instead, everything became clear — deeply, effortlessly,
            for good.
          </p>

          <div class="discovery-card">
            <div class="old-labels-row">
              ${labels.map((l) => `<span class="old-label-crossed">${l}</span>`).join('')}
              <span class="old-label-crossed">"BROKEN"</span>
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
          </div>

          <div class="btn-row">
            <button id="btn-share" class="btn btn-amber" type="button">Copy share link &amp; note</button>
            <button id="btn-replay" class="btn btn-ghost" type="button">Play again</button>
          </div>
        </article>
      </section>
    `);

    document.getElementById('btn-share').addEventListener('click', () => {
      sound.playClick();
      const url = window.location.href;
      const text = `I just played MISLABELED — a short interactive game about misdiagnosis, sensory overload, and discovering your brain learns differently. ${url}`;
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
