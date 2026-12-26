/* ============================================================
   Speaker Cleaner — Tool Engine
   Web Audio API only · no uploads · no microphone · no tracking
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Mode definitions ---------- */
  var MODES = {
    water: {
      label: "Water Eject",
      desc: "Sweeping tones + pulsed 165 Hz — one 75-second run, like the popular cleaner apps.",
      freq: 165, wave: "square", pattern: "cleanSweep", cycleSec: 75, rounds: 1, pauseSec: 0, single: true,
    },
    iphone: {
      label: "iPhone Water Eject",
      desc: "Tuned for iPhone speakers — pulsed 165/185 Hz + sweep to 2200 Hz, one 60-second run.",
      freq: 165, wave: "square", pattern: "iphoneEject", cycleSec: 60, rounds: 1, pauseSec: 0, single: true,
    },
    android: {
      label: "Android Water Eject",
      desc: "Deeper 120/140 Hz pulses + phone vibration for Android speakers — one 60-second run.",
      freq: 120, wave: "square", pattern: "androidEject", cycleSec: 60, rounds: 1, pauseSec: 0, single: true,
    },
    dust: {
      label: "Dust Clean",
      desc: "Slow sweep 300 → 2000 → 300 Hz — loosens dust and lint from the grille.",
      wave: "sine", pattern: "sweep", sweepFrom: 300, sweepTo: 2000, cycleSec: 30, rounds: 3, pauseSec: 3,
    },
    vibrate: {
      label: "Deep Vibrate",
      desc: "Low 60–120 Hz pulses with phone vibration (Android) — one 61-second run.",
      freq: 90, wave: "square", pattern: "deepPulse", cycleSec: 61, rounds: 1, pauseSec: 0, single: true,
    },
    ear: {
      label: "Ear Speaker",
      desc: "Pulsed sweep 400 → 1500 Hz — clears the earpiece when callers sound muffled.",
      wave: "sine", pattern: "sweepPulse", sweepFrom: 400, sweepTo: 1500, cycleSec: 30, rounds: 3, pauseSec: 3,
    },
    test: {
      label: "Speaker Test",
      desc: "Left, right, bass and treble tones — check the speaker before and after cleaning.",
      wave: "sine", pattern: "test", cycleSec: 24, rounds: 1, pauseSec: 0,
    },
    custom: {
      label: "Custom Hz",
      desc: "Play any frequency you choose — pick a tone and a waveform below.",
      wave: "sine", pattern: "steady", cycleSec: 30, rounds: 1, pauseSec: 0,
    },
  };

  /* ---------- Element handles ---------- */
  function $(id) { return document.getElementById(id); }
  var els = {
    status: $("toolStatus"),
    statusText: $("statusText"),
    modeDesc: $("modeDesc"),
    playBtn: $("playBtn"),
    playLabel: $("playLabel"),
    ringFg: $("ringFg"),
    pct: $("playPct"),
    time: $("timeLabel"),
    eq: $("eqBars"),
    eqNote: $("eqNote"),
    freqNow: $("freqNow"),
    vol: $("volSlider"),
    volOut: $("volOut"),
    waveBtns: document.querySelectorAll(".wave-btn"),
    repeatBtns: document.querySelectorAll(".repeat-btn"),
    hzSlider: $("hzSlider"),
    hzValue: $("hzValue"),
    modePills: document.querySelectorAll(".mode-pill"),
    customPanel: $("customPanel"),
  };

  /* ---------- State ---------- */
  var state = {
    mode: "water",
    playing: false,
    wave: "sine",
    repeat: 3,
    volume: 0.7,
    customHz: 1000,
    audioCtx: null,
    osc: null,
    gain: null,
    harmOsc: null,
    harmGain: null,
    resumeTries: 0,
    blockedShown: false,
    raf: 0,
    timers: [],
    startStamp: 0,
    totalMs: 0,
    round: 0,
    vibrateOn: false,
  };

  var RING_LEN = 628.3; // 2 * PI * 100 (r=100)

  /* ---------- Helpers ---------- */
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function fmtTime(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function later(fn, ms) {
    var t = setTimeout(fn, ms);
    state.timers.push(t);
    return t;
  }
  function clearTimers() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
  }
  function setRangeFill(input) {
    var min = parseFloat(input.min), max = parseFloat(input.max);
    var pct = ((parseFloat(input.value) - min) / (max - min)) * 100;
    input.style.setProperty("--fill", pct + "%");
  }

  /* ---------- Audio graph ---------- */
  function ensureCtx() {
    if (!state.audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      state.audioCtx = new AC();
      // iOS: play through the media channel so the Silent switch doesn't mute us.
      if ("audioSession" in navigator) {
        try { navigator.audioSession.type = "playback"; } catch (e) {}
      }
    }
    if (state.audioCtx.state === "suspended") state.audioCtx.resume();
    return state.audioCtx;
  }

  function startOsc(freq, wave, after) {
    var ctx = ensureCtx();
    function go() {
      stopOsc(true);
      state.osc = ctx.createOscillator();
      state.gain = ctx.createGain();
      state.osc.type = wave || state.wave;
      state.osc.frequency.setValueAtTime(freq, ctx.currentTime);
      // Safety cap: never above 0.85 of full scale.
      state.gain.gain.setValueAtTime(0, ctx.currentTime);
      state.osc.connect(state.gain);
      state.gain.connect(ctx.destination);
      state.osc.start();
      // Gentle fade-in to avoid a click.
      state.gain.gain.linearRampToValueAtTime(state.volume * 0.85, ctx.currentTime + 0.15);
      // 2x harmonic: a pure 165/60 Hz sine is nearly inaudible on phone
      // speakers — a quiet overtone makes the tone clearly audible
      // while the low cleaning frequency does the work.
      var harmLevel = { water: 0.35, iphone: 0.35, android: 0.40, vibrate: 0.40, ear: 0.30, dust: 0.18, test: 0, custom: 0 }[state.mode] || 0;
      if (harmLevel > 0 && (wave || state.wave) === "sine") {
        state.harmOsc = ctx.createOscillator();
        state.harmGain = ctx.createGain();
        state.harmOsc.type = wave || state.wave;
        state.harmOsc.frequency.setValueAtTime(freq * 2, ctx.currentTime);
        state.harmGain.gain.setValueAtTime(0, ctx.currentTime);
        state.harmOsc.connect(state.harmGain);
        state.harmGain.connect(ctx.destination);
        state.harmOsc.start();
        state.harmGain.gain.linearRampToValueAtTime(harmLevel * state.volume * 0.85, ctx.currentTime + 0.15);
      }
      if (after) after();
    }
    // Wait for the context to actually resume before starting the tone:
    // starting an oscillator while suspended can leave it silent.
    if (ctx.state === "suspended") {
      ctx.resume().then(go).catch(go);
    } else {
      go();
    }
  }

  function stopOsc(keepCtx) {
    if (state.osc) {
      try {
        state.gain.gain.cancelScheduledValues(state.audioCtx.currentTime);
        state.gain.gain.setTargetAtTime(0, state.audioCtx.currentTime, 0.05);
        state.osc.stop(state.audioCtx.currentTime + 0.15);
      } catch (e) { /* already stopped */ }
      state.osc = null;
      state.gain = null;
      if (state.harmOsc) {
        try {
          state.harmGain.gain.setTargetAtTime(0, state.audioCtx.currentTime, 0.05);
          state.harmOsc.stop(state.audioCtx.currentTime + 0.15);
        } catch (e) { /* already stopped */ }
        state.harmOsc = null;
        state.harmGain = null;
      }
    }
    if (state.vibrateOn && "vibrate" in navigator) navigator.vibrate(0);
    state.vibrateOn = false;
    if (!keepCtx && state.audioCtx) {
      state.audioCtx.close().catch(function () {});
      state.audioCtx = null;
    }
  }

  function setFreq(freq) {
    if (state.osc && state.audioCtx) {
      state.osc.frequency.setTargetAtTime(freq, state.audioCtx.currentTime, 0.03);
    }
    if (state.harmOsc && state.audioCtx) {
      state.harmOsc.frequency.setTargetAtTime(freq * 2, state.audioCtx.currentTime, 0.03);
    }
    if (els.freqNow) els.freqNow.textContent = Math.round(freq) + " Hz";
  }

  function pulseGain(on, dur) {
    if (!state.gain || !state.audioCtx) return;
    var t = state.audioCtx.currentTime;
    var target = on ? state.volume * 0.85 : 0.0001;
    state.gain.gain.setTargetAtTime(target, t, dur || 0.05);
  }

  /* ---------- Patterns ---------- */
  // Each pattern runs one cycle (cycleSec) and calls done() when finished.
  function runPattern(mode, done) {
    var dur = mode.cycleSec * 1000;
    var t0 = Date.now();

    if (mode.pattern === "cleanSweep") {
      // Competitor-style sound, generated live: 15 s sub-cycle —
      // 5 s pulsed 165 Hz, 5 s sweep 200 → 1800 Hz, 5 s pulsed 165 Hz.
      // Square wave, one continuous 75 s run.
      startOsc(165, mode.wave);
      var sweepTimer = setInterval(function () {
        if (!state.playing) { clearInterval(sweepTimer); return; }
        var el = Date.now() - t0;
        var t = el % 15000;
        if (t < 5000 || t >= 10000) {
          setFreq(165);
          pulseGain(Math.floor(t / 300) % 2 === 0, 0.04);
        } else {
          setFreq(200 + ((t - 5000) / 5000) * 1600);
          pulseGain(true, 0.08);
        }
        if (el >= dur) { clearInterval(sweepTimer); done(); }
      }, 100);
      state.timers.push(sweepTimer);
    } else if (mode.pattern === "iphoneEject") {
      // iPhone-tuned eject: iPhone drivers are smaller and reproduce
      // higher frequencies well. 12 s sub-cycle — 4 s fast-pulsed 165 Hz,
      // 4 s sweep 300 → 2200 Hz, 4 s fast-pulsed 185 Hz. Square wave, 60 s.
      startOsc(165, mode.wave);
      var ipTimer = setInterval(function () {
        if (!state.playing) { clearInterval(ipTimer); return; }
        var el = Date.now() - t0;
        var t = el % 12000;
        if (t < 4000) {
          setFreq(165);
          pulseGain(Math.floor(t / 200) % 2 === 0, 0.04);
        } else if (t < 8000) {
          setFreq(300 + ((t - 4000) / 4000) * 1900);
          pulseGain(true, 0.08);
        } else {
          setFreq(185);
          pulseGain(Math.floor(t / 200) % 2 === 0, 0.04);
        }
        if (el >= dur) { clearInterval(ipTimer); done(); }
      }, 100);
      state.timers.push(ipTimer);
    } else if (mode.pattern === "androidEject") {
      // Android-tuned eject: larger drivers take deeper tones, and
      // Android browsers can vibrate the phone for a physical shake.
      // 15 s sub-cycle — 5 s deep-pulsed 120 Hz + vibration,
      // 5 s sweep 120 → 1000 Hz, 5 s deep-pulsed 140 Hz + vibration.
      startOsc(120, mode.wave);
      var anTimer = setInterval(function () {
        if (!state.playing) { clearInterval(anTimer); return; }
        var el = Date.now() - t0;
        var t = el % 15000;
        if (t < 5000 || t >= 10000) {
          setFreq(t < 5000 ? 120 : 140);
          pulseGain(Math.floor(t / 400) % 2 === 0, 0.06);
          if (el % 2400 < 100 && "vibrate" in navigator) {
            try { navigator.vibrate([200, 100, 200, 100, 200, 100]); state.vibrateOn = true; } catch (e) {}
          }
        } else {
          setFreq(120 + ((t - 5000) / 5000) * 880);
          pulseGain(true, 0.08);
        }
        if (el >= dur) { clearInterval(anTimer); done(); }
      }, 100);
      state.timers.push(anTimer);
    } else if (mode.pattern === "pulse") {
      // Water eject: 165 Hz, on/off pulses ~2.5 Hz.
      startOsc(mode.freq, mode.wave);
      var pulseTimer = setInterval(function () {
        if (!state.playing) { clearInterval(pulseTimer); return; }
        var on = Math.floor((Date.now() - t0) / 200) % 2 === 0;
        pulseGain(on, 0.04);
        if (Date.now() - t0 >= dur) { clearInterval(pulseTimer); done(); }
      }, 100);
      state.timers.push(pulseTimer);
    } else if (mode.pattern === "sweep") {
      // Dust: slow linear sweep up then down.
      startOsc(mode.sweepFrom, mode.wave);
      var half = dur / 2;
      var sweepTimer = setInterval(function () {
        if (!state.playing) { clearInterval(sweepTimer); return; }
        var el = Date.now() - t0;
        var f = el < half
          ? mode.sweepFrom + (mode.sweepTo - mode.sweepFrom) * (el / half)
          : mode.sweepTo - (mode.sweepTo - mode.sweepFrom) * ((el - half) / half);
        setFreq(f);
        if (el >= dur) { clearInterval(sweepTimer); done(); }
      }, 50);
      state.timers.push(sweepTimer);
    } else if (mode.pattern === "deepPulse") {
      // Deep vibrate: 60–120 Hz slow heavy pulses + device vibration on Android.
      startOsc(mode.freq, mode.wave);
      if ("vibrate" in navigator) {
        try { navigator.vibrate([180, 120, 180, 120, 180, 120, 180, 120]); state.vibrateOn = true; } catch (e) {}
      }
      var deepTimer = setInterval(function () {
        if (!state.playing) { clearInterval(deepTimer); return; }
        var el = Date.now() - t0;
        // Keep the motor buzzing for the whole 61 s run, not just the start.
        if (el % 2400 < 100 && "vibrate" in navigator) {
          try { navigator.vibrate([180, 120, 180, 120, 180, 120, 180, 120]); } catch (e) {}
        }
        var on = Math.floor(el / 450) % 2 === 0;
        pulseGain(on, 0.08);
        setFreq(on ? 120 : 60);
        if (el >= dur) { clearInterval(deepTimer); done(); }
      }, 100);
      state.timers.push(deepTimer);
    } else if (mode.pattern === "sweepPulse") {
      // Ear speaker: pulsed sweep 400 → 1500 Hz.
      startOsc(mode.sweepFrom, mode.wave);
      var epTimer = setInterval(function () {
        if (!state.playing) { clearInterval(epTimer); return; }
        var el = Date.now() - t0;
        var f = mode.sweepFrom + (mode.sweepTo - mode.sweepFrom) * (el / dur);
        setFreq(f);
        pulseGain(Math.floor(el / 150) % 2 === 0, 0.03);
        if (el >= dur) { clearInterval(epTimer); done(); }
      }, 50);
      state.timers.push(epTimer);
    } else if (mode.pattern === "test") {
      // Speaker test: L 440Hz, R 440Hz (pan), bass 80Hz, treble 6000Hz, 6s each.
      var steps = [
        { f: 440, label: "Left channel — 440 Hz", pan: -1 },
        { f: 440, label: "Right channel — 440 Hz", pan: 1 },
        { f: 80, label: "Bass — 80 Hz", pan: 0 },
        { f: 6000, label: "Treble — 6000 Hz", pan: 0 },
      ];
      var stepMs = dur / steps.length;
      var idx = 0;
      function playStep() {
        if (!state.playing || idx >= steps.length) { done(); return; }
        var s = steps[idx];
        if (els.eqNote) els.eqNote.innerHTML = "Testing: <b>" + s.label + "</b>";
        startOsc(s.f, "sine", function () {
          if (state.audioCtx.createStereoPanner && state.gain) {
            try {
              var pan = state.audioCtx.createStereoPanner();
              pan.pan.value = s.pan;
              state.osc.disconnect();
              state.osc.connect(state.gain);
              state.gain.disconnect();
              state.gain.connect(pan);
              pan.connect(state.audioCtx.destination);
            } catch (e) { /* panner unsupported — plain stereo is fine */ }
          }
        });
        idx++;
        later(playStep, stepMs);
      }
      playStep();
    } else {
      // steady (custom Hz)
      startOsc(state.customHz, state.wave);
      later(done, dur);
    }
  }

  /* ---------- Progress / UI loop ---------- */
  function tick() {
    if (!state.playing) return;
    var ctx = state.audioCtx;
    if (ctx && ctx.state !== "running") {
      // Audio blocked (Silent mode, browser policy, iframe): freeze the
      // timer so the UI never shows fake progress in silence, and keep
      // retrying resume. After 12 tries, say so plainly.
      state.startStamp += 16;
      state.resumeTries++;
      if (state.resumeTries % 30 === 0) {
        ctx.resume().catch(function () {});
        if (state.resumeTries >= 360 && !state.blockedShown) {
          state.blockedShown = true;
          setStatus("playing", "Sound blocked by your browser or phone");
          if (els.eqNote) els.eqNote.innerHTML = "No sound? Turn <b>Silent mode OFF</b> (iPhone side switch), turn volume up, disconnect Bluetooth/headphones, then tap Stop and Start again.";
        }
      }
      state.raf = requestAnimationFrame(tick);
      return;
    }
    var el = Date.now() - state.startStamp;
    var pct = clamp(el / state.totalMs, 0, 1);
    els.ringFg.style.strokeDashoffset = String(RING_LEN * (1 - pct));
    els.pct.textContent = Math.round(pct * 100) + "%";
    els.time.innerHTML = "Elapsed <b>" + fmtTime(el) + "</b> · Remaining <b>" + fmtTime(state.totalMs - el) + "</b> · Round <b>" + state.round + " of " + totalRounds() + "</b>";
    state.raf = requestAnimationFrame(tick);
  }

  function totalRounds() {
    if (MODES[state.mode].single || state.mode === "custom" || state.mode === "test") return 1;
    return state.repeat;
  }

  function setStatus(kind, text) {
    els.status.classList.remove("playing", "done");
    if (kind) els.status.classList.add(kind);
    els.statusText.textContent = text;
  }

  function setPlayingUI(on) {
    els.playBtn.classList.toggle("is-playing", on);
    els.playLabel.textContent = on ? "Stop" : "Start";
    els.eq.classList.toggle("live", on);
    if (!on) {
      els.ringFg.style.strokeDashoffset = String(RING_LEN);
      els.pct.textContent = "0%";
    }
  }

  /* ---------- Run control ---------- */
  function runSession() {
    var mode = MODES[state.mode];
    var rounds = totalRounds();
    var cycleMs = mode.cycleSec * 1000;
    var pauseMs = (mode.pauseSec || 0) * 1000;
    state.totalMs = rounds * cycleMs + (rounds - 1) * pauseMs;
    state.startStamp = Date.now();
    state.round = 1;
    state.resumeTries = 0;
    state.blockedShown = false;
    state.playing = true;
    setPlayingUI(true);
    setStatus("playing", "Playing — " + mode.label);
    if (els.eqNote) els.eqNote.innerHTML = "Now playing: <b>" + mode.label + "</b> · keep the speaker facing down";
    tick();

    function runRound() {
      if (!state.playing) return;
      runPattern(mode, function () {
        if (!state.playing) return;
        stopOsc(true);
        if (state.round < rounds) {
          state.round++;
          setStatus("playing", "Pause — wipe off any water, round " + state.round + " next");
          if (els.eqNote) els.eqNote.innerHTML = "Pause between rounds — <b>wipe off any water</b> that came out";
          later(runRound, pauseMs);
        } else {
          finishSession();
        }
      });
    }
    runRound();
  }

  function finishSession() {
    state.playing = false;
    cancelAnimationFrame(state.raf);
    stopOsc(true);
    setPlayingUI(false);
    setStatus("done", "Done — test your sound now");
    els.pct.textContent = "100%";
    els.ringFg.style.strokeDashoffset = "0";
    els.time.innerHTML = "Finished in <b>" + fmtTime(state.totalMs) + "</b> · play music or a voice note to compare";
    if (els.eqNote) els.eqNote.textContent = "Done. If it still sounds muffled, run one more cycle — up to 3 in total.";
    if (els.freqNow) els.freqNow.textContent = "— Hz";
  }

  function stopSession() {
    state.playing = false;
    cancelAnimationFrame(state.raf);
    clearTimers();
    stopOsc(true);
    setPlayingUI(false);
    setStatus("", "Ready");
    els.time.innerHTML = "Elapsed <b>0:00</b> · Remaining <b>0:00</b> · Round <b>0 of " + totalRounds() + "</b>";
    if (els.eqNote) els.eqNote.textContent = "Stopped. Nothing was changed on your device.";
    if (els.freqNow) els.freqNow.textContent = "— Hz";
  }

  /* ---------- Events ---------- */
  els.playBtn.addEventListener("click", function () {
    if (state.playing) { stopSession(); return; }
    if (!window.AudioContext && !window.webkitAudioContext) {
      setStatus("", "Not supported");
      els.eqNote.textContent = "Your browser does not support the Web Audio API. Please try Chrome, Safari or Firefox.";
      return;
    }
    runSession();
  });

  els.modePills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      if (state.playing) stopSession();
      state.mode = pill.dataset.mode;
      els.modePills.forEach(function (p) { p.classList.toggle("active", p === pill); });
      var mode = MODES[state.mode];
      els.modeDesc.textContent = mode.desc;
      els.customPanel.style.display = state.mode === "custom" ? "" : "none";
      // Single-run modes (Water Eject, Deep Vibrate) play once like the
      // competitor's files — repeat buttons don't apply to them.
      els.repeatBtns.forEach(function (b) { b.disabled = !!mode.single; });
      els.time.innerHTML = "Elapsed <b>0:00</b> · Remaining <b>0:00</b> · Round <b>0 of " + totalRounds() + "</b>";
      setStatus("", "Ready");
    });
  });

  els.waveBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.wave = btn.dataset.wave;
      els.waveBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
      if (state.osc) state.osc.type = state.wave;
    });
  });

  els.repeatBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.repeat = parseInt(btn.dataset.repeat, 10);
      els.repeatBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
    });
  });

  els.vol.addEventListener("input", function () {
    state.volume = parseFloat(els.vol.value) / 100; // slider is 0–100, gain is 0–1
    els.volOut.textContent = Math.round(state.volume * 100) + "%";
    setRangeFill(els.vol);
    if (state.gain && state.audioCtx) {
      state.gain.gain.setTargetAtTime(state.volume * 0.85, state.audioCtx.currentTime, 0.05);
    }
  });

  els.hzSlider.addEventListener("input", function () {
    state.customHz = parseInt(els.hzSlider.value, 10);
    els.hzValue.textContent = state.customHz + " Hz";
    setRangeFill(els.hzSlider);
    if (state.mode === "custom" && state.playing) setFreq(state.customHz);
  });

  /* Pause audio when the tab is hidden — never blast sound unnoticed. */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state.playing) stopSession();
    if (!document.hidden && state.audioCtx && state.audioCtx.state === "suspended") {
      state.audioCtx.resume().catch(function () {});
    }
  });

  /* ---------- Init ---------- */
  setRangeFill(els.vol);
  setRangeFill(els.hzSlider);
  els.modeDesc.textContent = MODES.water.desc;
  els.repeatBtns.forEach(function (b) { b.disabled = true; }); // Water Eject is single-run by default
  /* Cluster pages preset the tool via data-preset on the tool card.
     Reuses the normal pill-click path so state, description and repeat
     buttons stay exactly as if the visitor tapped the mode. */
  var toolCard = document.querySelector(".tool-card[data-preset]");
  var preset = toolCard ? toolCard.getAttribute("data-preset") : null;
  /* Device pages run their own tuned sound (owner order): iPhone and
     Android must not sound identical. Override by URL so already-seeded
     pages pick it up without a content edit. */
  var path = window.location.pathname;
  var devicePreset = /iphone-speaker-cleaner/.test(path) ? "iphone"
    : /android-speaker-cleaner/.test(path) ? "android" : null;
  if (devicePreset && MODES[devicePreset]) {
    preset = devicePreset;
    els.modePills.forEach(function (pill) {
      if (pill.dataset.mode === "water") {
        pill.dataset.mode = devicePreset;
        pill.childNodes.forEach(function (n) {
          if (n.nodeType === 3 && /Water Eject/.test(n.textContent)) {
            n.textContent = n.textContent.replace("Water Eject", MODES[devicePreset].label);
          }
        });
      }
    });
  }
  if (preset && MODES[preset] && preset !== state.mode) {
    els.modePills.forEach(function (pill) {
      if (pill.dataset.mode === preset) pill.click();
    });
  }
})();
