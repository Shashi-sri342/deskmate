window.DeskmateLamp = (() => {
  let lampOn = false;
  let soundEnabled = true;
  let audioCtx = null;

  // Cord physics state (SVG coordinate space: anchor at 244, 194; rest knob at 244, 298)
  const ANCHOR_X = 244;
  const ANCHOR_Y = 194;
  const REST_Y = 298;
  const TRIGGER_Y = 334;

  let knobX = ANCHOR_X;
  let knobY = REST_Y;
  let velX = 0;
  let velY = 0;
  let isDragging = false;
  let hasTriggeredPull = false;
  let dragStartClientY = 0;
  let dragStartClientX = 0;

  let onLoginSuccessCallback = null;

  function playClickSound(turnOn) {
    if (!soundEnabled) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(turnOn ? 520 : 340, now);
      osc.frequency.exponentialRampToValueAtTime(turnOn ? 880 : 180, now + 0.055);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.075);
    } catch {
      // ignore Web Audio blocks
    }
  }

  function updateLampVisuals() {
    const stage = document.getElementById('lamp-login-stage');
    const loginCard = document.getElementById('login-card');
    const bulb = document.getElementById('lamp-bulb');
    const bulbHalo = document.getElementById('bulb-halo');
    const shadeInner = document.getElementById('shade-inner-glow');
    const baseLed = document.getElementById('base-led');
    const toggleLabel = document.getElementById('lamp-toggle-label');
    const pullHint = document.getElementById('pull-hint');

    if (lampOn) {
      stage.classList.add('lamp-on');
      loginCard.classList.remove('lamp-off');
      loginCard.classList.add('lamp-on');
      bulb.setAttribute('fill', '#fef08a');
      bulbHalo.setAttribute('opacity', '1');
      shadeInner.setAttribute('opacity', '0.88');
      baseLed.setAttribute('fill', '#10b981');
      if (toggleLabel) toggleLabel.textContent = '🌙 Switch Lamp Off';
      if (pullHint) pullHint.innerHTML = '<span class="pull-arrow">✨</span><span>Lamp illuminated — sign in or pull cord to dim</span>';
    } else {
      stage.classList.remove('lamp-on');
      loginCard.classList.remove('lamp-on');
      loginCard.classList.add('lamp-off');
      bulb.setAttribute('fill', '#475569');
      bulbHalo.setAttribute('opacity', '0');
      shadeInner.setAttribute('opacity', '0');
      baseLed.setAttribute('fill', '#475569');
      if (toggleLabel) toggleLabel.textContent = '💡 Switch Lamp On';
      if (pullHint) pullHint.innerHTML = '<span class="pull-arrow">↓</span><span>Pull the cord or click to turn on the study lamp</span>';
    }
  }

  function setLampState(nextState, silent = false) {
    lampOn = Boolean(nextState);
    if (!silent) playClickSound(lampOn);
    updateLampVisuals();
    if (lampOn) {
      setTimeout(() => {
        const userInput = document.getElementById('login-username');
        if (userInput && !userInput.value) userInput.focus();
      }, 360);
    }
  }

  function triggerAnimatedPull(forceState = null) {
    // Give the cord a downward impulse & toggle lamp
    velY = 16;
    velX = (Math.random() - 0.5) * 6;
    const next = forceState !== null ? forceState : !lampOn;
    setTimeout(() => setLampState(next), 90);
  }

  function renderCord() {
    const cordPath = document.getElementById('cord-path');
    const cordKnob = document.getElementById('cord-knob');
    const bead1 = document.getElementById('cord-bead-1');
    const bead2 = document.getElementById('cord-bead-2');
    if (!cordPath || !cordKnob) return;

    const midX = (ANCHOR_X + knobX) / 2 + (knobX - ANCHOR_X) * 0.2;
    const midY = (ANCHOR_Y + knobY) / 2;

    cordPath.setAttribute('d', `M${ANCHOR_X} ${ANCHOR_Y} Q${midX.toFixed(1)} ${midY.toFixed(1)} ${knobX.toFixed(1)} ${knobY.toFixed(1)}`);
    cordKnob.setAttribute('transform', `translate(${knobX.toFixed(1)}, ${knobY.toFixed(1)})`);

    const b1x = ANCHOR_X + (knobX - ANCHOR_X) * 0.42;
    const b1y = ANCHOR_Y + (knobY - ANCHOR_Y) * 0.42;
    const b2x = ANCHOR_X + (knobX - ANCHOR_X) * 0.7;
    const b2y = ANCHOR_Y + (knobY - ANCHOR_Y) * 0.7;
    if (bead1) {
      bead1.setAttribute('cx', b1x.toFixed(1));
      bead1.setAttribute('cy', b1y.toFixed(1));
    }
    if (bead2) {
      bead2.setAttribute('cx', b2x.toFixed(1));
      bead2.setAttribute('cy', b2y.toFixed(1));
    }
  }

  function stepCordPhysics() {
    if (!isDragging) {
      const k = 0.16; // spring stiffness
      const damp = 0.82; // damping
      const fx = (ANCHOR_X - knobX) * k;
      const fy = (REST_Y - knobY) * k;
      velX = (velX + fx) * damp;
      velY = (velY + fy) * damp;
      knobX += velX;
      knobY += velY;
    }
    renderCord();
    requestAnimationFrame(stepCordPhysics);
  }

  function initDustCanvas() {
    const canvas = document.getElementById('dust-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const particles = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.8 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.0004,
      vy: -0.0002 - Math.random() * 0.0006,
      alpha: 0.2 + Math.random() * 0.65
    }));

    function resize() {
      canvas.width = canvas.offsetWidth || window.innerWidth;
      canvas.height = canvas.offsetHeight || window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -0.02) p.y = 1.02;
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x * canvas.width, p.y * canvas.height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = lampOn
          ? `rgba(254, 240, 138, ${p.alpha})`
          : `rgba(196, 181, 253, ${p.alpha * 0.45})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  function bindLampInteractions() {
    const cordGroup = document.getElementById('pull-cord-group');
    const lampShade = document.getElementById('lamp-shade-body');
    const quickToggle = document.getElementById('lamp-quick-toggle');
    const promptBtn = document.getElementById('prompt-turn-on-btn');
    const soundBtn = document.getElementById('sound-toggle-btn');

    if (cordGroup) {
      let pointerDownMoved = false;

      cordGroup.addEventListener('pointerdown', (e) => {
        isDragging = true;
        hasTriggeredPull = false;
        pointerDownMoved = false;
        dragStartClientX = e.clientX;
        dragStartClientY = e.clientY;
        cordGroup.setPointerCapture(e.pointerId);
      });

      cordGroup.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStartClientX;
        const dy = e.clientY - dragStartClientY;
        if (Math.hypot(dx, dy) > 6) pointerDownMoved = true;

        knobX = Math.max(ANCHOR_X - 45, Math.min(ANCHOR_X + 45, ANCHOR_X + dx * 0.65));
        knobY = Math.max(REST_Y - 12, Math.min(REST_Y + 75, REST_Y + Math.max(0, dy) * 0.75));

        if (!hasTriggeredPull && knobY >= TRIGGER_Y) {
          hasTriggeredPull = true;
          setLampState(!lampOn);
        }
      });

      const releaseDrag = () => {
        if (!isDragging) return;
        isDragging = false;
        if (!pointerDownMoved && !hasTriggeredPull) {
          triggerAnimatedPull();
        }
      };

      cordGroup.addEventListener('pointerup', releaseDrag);
      cordGroup.addEventListener('pointercancel', releaseDrag);
    }

    if (lampShade) {
      lampShade.style.cursor = 'pointer';
      lampShade.addEventListener('click', () => triggerAnimatedPull());
    }

    if (quickToggle) {
      quickToggle.addEventListener('click', () => triggerAnimatedPull());
    }

    if (promptBtn) {
      promptBtn.addEventListener('click', () => triggerAnimatedPull(true));
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        const icon = document.getElementById('sound-icon');
        if (icon) icon.textContent = soundEnabled ? '🔊' : '🔇';
        const label = soundBtn.querySelector('.hide-sm');
        if (label) label.textContent = soundEnabled ? 'Sound On' : 'Muted';
      });
    }
  }

  function bindAuthForms() {
    const authTabs = document.querySelectorAll('.auth-tab');
    const signinForm = document.getElementById('signin-form');
    const signupForm = document.getElementById('signup-form');
    const loginCard = document.getElementById('login-card');

    authTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        authTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const mode = tab.dataset.authTab;
        if (mode === 'signin') {
          signinForm.classList.remove('hidden');
          signupForm.classList.add('hidden');
        } else {
          signinForm.classList.add('hidden');
          signupForm.classList.remove('hidden');
        }
      });
    });

    // Show/hide password toggles
    document.querySelectorAll('.toggle-pass-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.target);
        if (!target) return;
        const isPass = target.type === 'password';
        target.type = isPass ? 'text' : 'password';
        btn.textContent = isPass ? '🙈' : '👁️';
      });
    });

    // Subtle lamp glow reaction when typing
    document.querySelectorAll('#login-card input').forEach((inp) => {
      inp.addEventListener('focus', () => loginCard.classList.add('typing-glow'));
      inp.addEventListener('blur', () => loginCard.classList.remove('typing-glow'));
    });

    // Quick demo chips
    document.querySelectorAll('.demo-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        if (!lampOn) setLampState(true);
        document.getElementById('login-username').value = chip.dataset.user;
        document.getElementById('login-password').value = chip.dataset.pass;
        document.getElementById('login-error').classList.add('hidden');
        playClickSound(true);
      });
    });

    // Forgot password
    const forgotBtn = document.getElementById('forgot-pass-btn');
    if (forgotBtn) {
      forgotBtn.addEventListener('click', () => {
        const err = document.getElementById('login-error');
        err.textContent = 'Demo Tip: Use any username & password (or click Shashi / Vinod / Harsh above).';
        err.style.background = '#ede9fe';
        err.style.color = '#5b21b6';
        err.style.borderColor = '#c4b5fd';
        err.classList.remove('hidden');
      });
    }

    // Sign In submission
    signinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('login-username').value.trim();
      const password = document.getElementById('login-password').value;
      const err = document.getElementById('login-error');

      err.style.background = '';
      err.style.color = '';
      err.style.borderColor = '';

      if (!username || password.length < 4) {
        err.textContent = 'Please enter a valid username and password (at least 4 characters).';
        err.classList.remove('hidden');
        return;
      }
      err.classList.add('hidden');
      runPortalTransition({ username });
    });

    // Sign Up submission
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = document.getElementById('reg-username').value.trim();
      const subject = document.getElementById('reg-subject').value;
      const password = document.getElementById('reg-password').value;
      const err = document.getElementById('signup-error');

      if (!username || password.length < 6) {
        err.textContent = 'Enter a display name and password (minimum 6 characters).';
        err.classList.remove('hidden');
        return;
      }
      err.classList.add('hidden');
      runPortalTransition({ username, primarySubject: subject });
    });
  }

  function runPortalTransition(userInfo) {
    const overlay = document.getElementById('login-transition-overlay');
    const fill = document.getElementById('transition-progress-fill');
    const title = document.getElementById('transition-title');
    const sub = document.getElementById('transition-sub');

    overlay.classList.remove('hidden');
    fill.style.width = '10%';
    title.textContent = `Welcome, ${userInfo.username}!`;
    sub.textContent = 'Verifying Amazon Cognito session...';

    setTimeout(() => {
      fill.style.width = '65%';
      sub.textContent = 'Connecting API Gateway WebSocket & Shared Timers...';
    }, 280);

    setTimeout(() => {
      fill.style.width = '100%';
    }, 760);

    setTimeout(() => {
      overlay.classList.add('hidden');
      fill.style.width = '0%';
      if (onLoginSuccessCallback) onLoginSuccessCallback(userInfo);
    }, 1150);
  }

  function init(onLoginSuccess) {
    onLoginSuccessCallback = onLoginSuccess;
    bindLampInteractions();
    bindAuthForms();
    initDustCanvas();
    updateLampVisuals();
    requestAnimationFrame(stepCordPhysics);
  }

  function showLampLogin(keepLightOn = true) {
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('lamp-login-stage').classList.remove('hidden');
    setLampState(keepLightOn, true);
  }

  function hideLampLogin() {
    document.getElementById('lamp-login-stage').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
  }

  return { init, showLampLogin, hideLampLogin, setLampState };
})();
