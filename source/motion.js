/* ================================================================
   ASCEND — MOTION TRACKING ENGINE
   ================================================================
   Automatic rep counting, step detection, and exercise recognition
   using the browser's DeviceMotionEvent + DeviceOrientationEvent APIs.

   Supported exercises (auto-detected):
   - Push-ups (prone, forward-lean Z-axis oscillation)
   - Squats (vertical Y-axis oscillation)
   - Jumping Jacks / HIIT (large multi-axis peaks)
   - Running / Walking (step peak detection via magnitude)
   - Planks (sustained still-hold timer)
   ================================================================ */

'use strict';

// ── MOTION TRACKER STATE ──────────────────────────────────────────
const MotionTracker = (() => {
  // Internal ring buffer for smoothing
  const BUFFER_SIZE = 30;
  const accelBuffer = { x: [], y: [], z: [], mag: [] };

  let _state = {
    active: false,
    permitted: false,
    calibrating: false,

    // Live data
    accel: { x: 0, y: 0, z: 0, magnitude: 0 },
    rotation: { alpha: 0, beta: 0, gamma: 0 },
    gravity: { x: 0, y: 0, z: 9.8 },

    // Calibration baseline
    baseline: { x: 0, y: 0, z: 0 },

    // Counters
    sessionReps: 0,
    sessionSteps: 0,
    totalStepsToday: 0,

    // Rep detection
    lastPeakTime: 0,
    lastPeakMag: 0,
    repDirUp: true,        // Direction of current oscillation
    repThreshold: 2.5,     // Min magnitude change to count a rep
    repMinInterval: 400,   // Minimum ms between reps (prevents double-count)
    peakBuffer: [],        // Last 5 peak values

    // Step detection
    stepThreshold: 10.5,   // Magnitude peak for a step
    lastStepTime: 0,
    stepMinInterval: 250,  // Minimum ms between steps

    // Exercise mode
    exerciseMode: 'auto',  // 'squat','pushup','hiit','run','plank','auto'
    currentExercise: null,

    // Plank timer
    plankStart: null,
    plankSeconds: 0,
    plankActive: false,
    stillThreshold: 1.2,   // Max magnitude deviation = plank/hold
    stillTimer: null,

    // Callbacks (registered externally)
    onRep: null,
    onStep: null,
    onPlankTick: null,
    onMotionUpdate: null,
    onPermissionGranted: null,
    onPermissionDenied: null,
    onCalibrationDone: null,

    // Error
    error: null,
    supported: false,
  };

  // ── Smoothing ──────────────────────────────────────────────────
  function pushBuffer(key, val) {
    accelBuffer[key].push(val);
    if (accelBuffer[key].length > BUFFER_SIZE) accelBuffer[key].shift();
  }
  function smoothAvg(key) {
    const arr = accelBuffer[key];
    if (!arr.length) return 0;
    return arr.reduce((s, v) => s + v, 0) / arr.length;
  }
  function variance(key) {
    const arr = accelBuffer[key];
    if (!arr.length) return 0;
    const avg = smoothAvg(key);
    return arr.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / arr.length;
  }

  // ── Magnitude Calculation ──────────────────────────────────────
  function magnitude(x, y, z) {
    return Math.sqrt(x * x + y * y + z * z);
  }

  // ── Exercise Detection from Motion Pattern ─────────────────────
  function autoDetectExercise(ax, ay, az) {
    // Variance tells us which axes are moving
    const vx = variance('x'), vy = variance('y'), vz = variance('z');
    const totalVar = vx + vy + vz;

    if (totalVar < _state.stillThreshold) {
      return 'plank'; // Very still = hold
    }
    // Squats: dominant Y variance (vertical bounce)
    if (vy > vx * 1.5 && vy > vz * 1.5) return 'squat';
    // Push-ups: dominant Z variance (phone face-down, forward lean)
    if (vz > vx * 1.5 && vz > vy) return 'pushup';
    // Running: high magnitude variance
    if (totalVar > 15) return 'run';
    // HIIT / jumping jacks: all axes active
    return 'hiit';
  }

  // ── Rep Detection Algorithm (Peak Counting) ────────────────────
  function detectRep(ax, ay, az, mag) {
    const now = Date.now();
    const timeSinceLast = now - _state.lastPeakTime;

    // Subtract baseline
    const rx = ax - _state.baseline.x;
    const ry = ay - _state.baseline.y;
    const rz = az - _state.baseline.z;
    const relativeMag = magnitude(rx, ry, rz);

    // Push to peak buffer
    _state.peakBuffer.push(relativeMag);
    if (_state.peakBuffer.length > 6) _state.peakBuffer.shift();

    // Detect peaks: current value is a local maximum above threshold
    const len = _state.peakBuffer.length;
    if (len < 3) return;

    const prev = _state.peakBuffer[len - 2];
    const curr = _state.peakBuffer[len - 1];
    const prevPrev = _state.peakBuffer[len - 3];

    const isPeak = prev > prevPrev && prev > curr && prev > _state.repThreshold;

    if (isPeak && timeSinceLast > _state.repMinInterval) {
      _state.sessionReps++;
      _state.lastPeakTime = now;
      _state.lastPeakMag = prev;
      if (_state.onRep) {
        _state.onRep({
          reps: _state.sessionReps,
          peakMag: prev,
          exercise: _state.currentExercise,
          timestamp: now,
        });
      }
    }
  }

  // ── Step Detection ─────────────────────────────────────────────
  function detectStep(mag) {
    const now = Date.now();
    if (mag > _state.stepThreshold && (now - _state.lastStepTime) > _state.stepMinInterval) {
      _state.sessionSteps++;
      _state.totalStepsToday++;
      _state.lastStepTime = now;
      if (_state.onStep) {
        _state.onStep({
          steps: _state.sessionSteps,
          totalToday: _state.totalStepsToday,
          timestamp: now,
        });
      }
    }
  }

  // ── Plank / Still Hold Detection ───────────────────────────────
  function handlePlank(mag) {
    const avgMag = smoothAvg('mag');
    const isStill = Math.abs(mag - avgMag) < _state.stillThreshold;

    if (isStill && !_state.plankActive) {
      _state.plankActive = true;
      _state.plankStart = Date.now();
    } else if (!isStill && _state.plankActive) {
      _state.plankActive = false;
      _state.plankStart = null;
    }

    if (_state.plankActive && _state.plankStart) {
      _state.plankSeconds = Math.floor((Date.now() - _state.plankStart) / 1000);
      if (_state.onPlankTick) _state.onPlankTick(_state.plankSeconds);
    }
  }

  // ── Main Motion Handler ────────────────────────────────────────
  function handleMotion(event) {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;

    const ax = acc.x || 0;
    const ay = acc.y || 0;
    const az = acc.z || 0;
    const mag = magnitude(ax, ay, az);

    // Store to buffer
    pushBuffer('x', ax);
    pushBuffer('y', ay);
    pushBuffer('z', az);
    pushBuffer('mag', mag);

    // Update state
    _state.accel = { x: ax, y: ay, z: az, magnitude: mag };

    // Auto exercise detection (every 15 frames)
    if (_state.sessionReps % 15 === 0 || _state.currentExercise === null) {
      if (_state.exerciseMode === 'auto') {
        _state.currentExercise = autoDetectExercise(ax, ay, az);
      }
    }

    // Exercise-specific detection
    if (_state.currentExercise === 'plank') {
      handlePlank(mag);
    } else if (_state.currentExercise === 'run') {
      detectStep(mag);
    } else {
      detectRep(ax, ay, az, mag);
    }

    // Always detect steps when running or HIIT
    if (_state.currentExercise === 'hiit') {
      detectStep(mag);
    }

    // Fire update callback
    if (_state.onMotionUpdate) {
      _state.onMotionUpdate({
        accel: _state.accel,
        reps: _state.sessionReps,
        steps: _state.sessionSteps,
        exercise: _state.currentExercise,
        plankSeconds: _state.plankSeconds,
        magnitude: mag,
        smoothMag: smoothAvg('mag'),
      });
    }
  }

  // ── Orientation Handler ────────────────────────────────────────
  function handleOrientation(event) {
    _state.rotation = {
      alpha: event.alpha || 0,
      beta: event.beta || 0,
      gamma: event.gamma || 0,
    };
  }

  // ── Calibration ────────────────────────────────────────────────
  function calibrate() {
    _state.calibrating = true;
    const samples = [];
    let count = 0;
    const calInterval = setInterval(() => {
      if (_state.accel.x !== 0 || _state.accel.y !== 0) {
        samples.push({ ..._state.accel });
        count++;
      }
      if (count >= 20) {
        clearInterval(calInterval);
        _state.baseline = {
          x: samples.reduce((s, v) => s + v.x, 0) / samples.length,
          y: samples.reduce((s, v) => s + v.y, 0) / samples.length,
          z: samples.reduce((s, v) => s + v.z, 0) / samples.length,
        };
        _state.calibrating = false;
        if (_state.onCalibrationDone) _state.onCalibrationDone(_state.baseline);
      }
    }, 50);
  }

  // ── Permission Request ─────────────────────────────────────────
  async function requestPermission() {
    // iOS 13+ requires explicit permission
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      try {
        const result = await DeviceMotionEvent.requestPermission();
        if (result === 'granted') {
          _state.permitted = true;
          if (_state.onPermissionGranted) _state.onPermissionGranted();
          return true;
        } else {
          if (_state.onPermissionDenied) _state.onPermissionDenied('denied');
          return false;
        }
      } catch (e) {
        if (_state.onPermissionDenied) _state.onPermissionDenied(e.message);
        return false;
      }
    }
    // Android and other browsers: permission not required
    _state.permitted = true;
    if (_state.onPermissionGranted) _state.onPermissionGranted();
    return true;
  }

  // ── Public API ─────────────────────────────────────────────────
  return {
    get state() { return _state; },
    get supported() { return typeof DeviceMotionEvent !== 'undefined'; },

    async init(callbacks = {}) {
      _state.supported = typeof DeviceMotionEvent !== 'undefined';

      // Assign callbacks
      if (callbacks.onRep) _state.onRep = callbacks.onRep;
      if (callbacks.onStep) _state.onStep = callbacks.onStep;
      if (callbacks.onPlankTick) _state.onPlankTick = callbacks.onPlankTick;
      if (callbacks.onMotionUpdate) _state.onMotionUpdate = callbacks.onMotionUpdate;
      if (callbacks.onPermissionGranted) _state.onPermissionGranted = callbacks.onPermissionGranted;
      if (callbacks.onPermissionDenied) _state.onPermissionDenied = callbacks.onPermissionDenied;
      if (callbacks.onCalibrationDone) _state.onCalibrationDone = callbacks.onCalibrationDone;

      if (!_state.supported) {
        _state.error = 'DeviceMotion not supported on this device/browser.';
        return false;
      }

      const granted = await requestPermission();
      if (!granted) return false;

      window.addEventListener('devicemotion', handleMotion, true);
      window.addEventListener('deviceorientation', handleOrientation, true);
      _state.active = true;

      // Auto-calibrate after 500ms
      setTimeout(calibrate, 500);
      return true;
    },

    // Start a fresh tracking session (resets session reps/steps)
    startSession(exerciseMode = 'auto', callbacks = {}) {
      _state.sessionReps = 0;
      _state.sessionSteps = 0;
      _state.peakBuffer = [];
      _state.plankSeconds = 0;
      _state.plankActive = false;
      _state.exerciseMode = exerciseMode;
      _state.currentExercise = exerciseMode === 'auto' ? null : exerciseMode;

      // Override specific callbacks
      if (callbacks.onRep) _state.onRep = callbacks.onRep;
      if (callbacks.onStep) _state.onStep = callbacks.onStep;
      if (callbacks.onPlankTick) _state.onPlankTick = callbacks.onPlankTick;

      // Recalibrate
      calibrate();
    },

    // Stop tracking
    stop() {
      window.removeEventListener('devicemotion', handleMotion, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      _state.active = false;
    },

    // Set exercise mode manually
    setExercise(mode) {
      _state.exerciseMode = mode;
      _state.currentExercise = mode === 'auto' ? null : mode;
      _state.sessionReps = 0;
      _state.peakBuffer = [];
      calibrate();
    },

    // Adjust sensitivity thresholds
    calibrate,
    reset() {
      _state.sessionReps = 0;
      _state.sessionSteps = 0;
      _state.peakBuffer = [];
    },

    // Check if device can use motion
    isSupported() { return typeof DeviceMotionEvent !== 'undefined'; },
    isActive() { return _state.active; },
    getSessionReps() { return _state.sessionReps; },
    getSessionSteps() { return _state.sessionSteps; },
    getCurrentExercise() { return _state.currentExercise; },
    getPlankSeconds() { return _state.plankSeconds; },
  };
})();

// ── MOTION UI WIDGET ─────────────────────────────────────────────
const MotionWidget = {
  container: null,
  repAnim: null,

  init(containerId = 'motion-widget') {
    this.container = document.getElementById(containerId);
  },

  mount(parent) {
    const widget = document.createElement('div');
    widget.id = 'motion-widget';
    widget.className = 'motion-widget';
    widget.innerHTML = `
      <div class="mw-header">
        <div class="mw-indicator" id="mw-indicator">
          <div class="mw-dot"></div>
          <span id="mw-status">INITIALIZING</span>
        </div>
        <div class="mw-exercise" id="mw-exercise">—</div>
      </div>
      <div class="mw-counters">
        <div class="mw-counter-block">
          <div class="mw-counter-val" id="mw-reps">0</div>
          <div class="mw-counter-label">REPS</div>
        </div>
        <div class="mw-divider"></div>
        <div class="mw-counter-block">
          <div class="mw-counter-val" id="mw-steps">0</div>
          <div class="mw-counter-label">STEPS</div>
        </div>
        <div class="mw-divider"></div>
        <div class="mw-counter-block">
          <div class="mw-counter-val" id="mw-plank">--</div>
          <div class="mw-counter-label">HOLD (s)</div>
        </div>
      </div>
      <div class="mw-wave-wrap">
        <canvas id="mw-wave" width="280" height="40"></canvas>
      </div>
      <div class="mw-actions">
        <button class="btn btn-ghost btn-sm" id="mw-reset-btn">Reset</button>
        <button class="btn btn-ghost btn-sm" id="mw-recal-btn">Recalibrate</button>
      </div>
    `;
    parent.insertBefore(widget, parent.firstChild);
    this.container = widget;

    document.getElementById('mw-reset-btn')?.addEventListener('click', () => {
      MotionTracker.reset();
      this.updateCounters(0, 0, '--');
    });
    document.getElementById('mw-recal-btn')?.addEventListener('click', () => {
      MotionTracker.calibrate();
      this.setStatus('CALIBRATING...', false);
    });

    this._startWaveAnimation();
    return widget;
  },

  setStatus(text, active = true) {
    const ind = document.getElementById('mw-indicator');
    const st = document.getElementById('mw-status');
    if (st) st.textContent = text;
    if (ind) ind.className = `mw-indicator ${active ? 'active' : ''}`;
  },

  setExercise(name) {
    const el = document.getElementById('mw-exercise');
    if (el) el.textContent = name ? name.toUpperCase() : '—';
  },

  updateCounters(reps, steps, plank) {
    const rEl = document.getElementById('mw-reps');
    const sEl = document.getElementById('mw-steps');
    const pEl = document.getElementById('mw-plank');
    if (rEl) {
      const prev = parseInt(rEl.textContent) || 0;
      rEl.textContent = reps;
      if (reps > prev) {
        rEl.classList.remove('rep-burst');
        void rEl.offsetWidth; // reflow
        rEl.classList.add('rep-burst');
      }
    }
    if (sEl) sEl.textContent = steps;
    if (pEl) pEl.textContent = plank !== null && plank !== undefined ? plank : '--';
  },

  _waveData: new Array(56).fill(0),
  _waveFrame: 0,

  _startWaveAnimation() {
    const canvas = document.getElementById('mw-wave');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const draw = () => {
      // Shift wave left
      this._waveData.shift();
      const mag = MotionTracker.state.accel.magnitude;
      // Normalize 0-20 → 0-40 pixels
      this._waveData.push(Math.min(40, (mag / 20) * 40));

      ctx.clearRect(0, 0, 280, 40);
      const color = getComputedStyle(document.documentElement)
        .getPropertyValue('--class-color').trim() || '#7c3aed';

      ctx.beginPath();
      ctx.moveTo(0, 40);
      for (let i = 0; i < this._waveData.length; i++) {
        const x = (i / this._waveData.length) * 280;
        const y = 40 - this._waveData[i];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(280, 40);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, 0, 0, 40);
      grad.addColorStop(0, color + 'aa');
      grad.addColorStop(1, color + '11');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < this._waveData.length; i++) {
        const x = (i / this._waveData.length) * 280;
        const y = 40 - this._waveData[i];
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  },
};

// Export to window
window.MotionTracker = MotionTracker;
window.MotionWidget = MotionWidget;
