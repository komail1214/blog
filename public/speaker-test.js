/* ============================================================
   Speaker Test — left / right / stereo / frequency / bass
   Web Audio API only · gain capped at 0.85 · stops on tab hide
   ============================================================ */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }
  var statusEl = $("testStatus");
  var statusText = $("testStatusText");
  var readout = $("testReadout");
  var note = $("testNote");
  var eq = $("testEq");
  var vol = $("testVol");
  var volOut = $("testVolOut");
  var buttons = document.querySelectorAll(".test-btn");
  var stopAllBtn = $("testStopAll");
  if (!statusEl || !buttons.length) return;

  var GAIN_CAP = 0.85; // same safety cap as the cleaning tool
  var state = {
    ctx: null, osc: null, gain: null, pan: null,
    current: null, timers: [], raf: 0, volume: 0.5,
  };

  var LABELS = {
    left: "Left channel — 440 Hz",
    right: "Right channel — 440 Hz",
    stereo: "Stereo sweep — left to right",
    freq: "Frequency sweep — 20 Hz to 20 kHz",
    bass: "Bass test — 30 to 100 Hz",
  };
  var BTN_LABELS = {
    left: "Play Left Test", right: "Play Right Test",
    stereo: "Play Stereo Test", freq: "Play Frequency Sweep",
    bass: "Play Bass Test",
  };

  function later(fn, ms) { state.timers.push(setTimeout(fn, ms)); }
  function clearTimers() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
    cancelAnimationFrame(state.raf);
  }
  function setRangeFill(input) {
    var pct = ((parseFloat(input.value) - parseFloat(input.min)) /
      (parseFloat(input.max) - parseFloat(input.min))) * 100;
    input.style.setProperty("--fill", pct + "%");
  }
  function fmtHz(f) {
    return f >= 1000 ? (f / 1000).toFixed(2).replace(/\.?0+$/, "") + " kHz"
                     : Math.round(f) + " Hz";
  }

  function ensureCtx() {
    if (!state.ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      state.ctx = new AC();
      if ("audioSession" in navigator) {
        try { navigator.audioSession.type = "playback"; } catch (e) {}
      }
    }
    if (state.ctx.state === "suspended") state.ctx.resume();
    return state.ctx;
  }

  function setStatus(kind, text) {
    statusEl.classList.remove("playing", "done");
    if (kind) statusEl.classList.add(kind);
    statusText.textContent = text;
  }

  function resetButtons() {
    buttons.forEach(function (b) {
      b.classList.remove("is-playing");
      b.setAttribute("aria-pressed", "false");
      b.textContent = BTN_LABELS[b.dataset.test];
    });
    if (eq) eq.classList.remove("live");
  }

  function stopTone() {
    if (state.osc && state.ctx) {
      try {
        state.gain.gain.cancelScheduledValues(state.ctx.currentTime);
        state.gain.gain.setTargetAtTime(0, state.ctx.currentTime, 0.04);
        state.osc.stop(state.ctx.currentTime + 0.12);
      } catch (e) { /* already stopped */ }
    }
    state.osc = null; state.gain = null; state.pan = null;
  }

  function stopAll(done) {
    clearTimers();
    stopTone();
    state.current = null;
    resetButtons();
    if (done) {
      setStatus("done", "Done");
      note.textContent = "Test finished. Muffled rather than silent? Try the speaker cleaner, then test again.";
    } else {
      setStatus("", "Ready");
      readout.innerHTML = "&mdash; Hz";
      note.textContent = "Stopped. Nothing was changed on your device.";
    }
  }

  function startTone(freq, panValue) {
    var ctx = ensureCtx();
    stopTone();
    state.osc = ctx.createOscillator();
    state.gain = ctx.createGain();
    state.osc.type = "sine";
    state.osc.frequency.setValueAtTime(freq, ctx.currentTime);
    state.gain.gain.setValueAtTime(0, ctx.currentTime);
    state.osc.connect(state.gain);
    if (ctx.createStereoPanner) {
      state.pan = ctx.createStereoPanner();
      state.pan.pan.setValueAtTime(panValue, ctx.currentTime);
      state.gain.connect(state.pan);
      state.pan.connect(ctx.destination);
    } else {
      state.pan = null;
      state.gain.connect(ctx.destination);
      note.textContent = "Your browser does not support stereo panning, so left/right tests will play in both channels.";
    }
    state.osc.start();
    state.gain.gain.linearRampToValueAtTime(state.volume * GAIN_CAP, ctx.currentTime + 0.1);
  }

  function setFreq(freq) {
    if (state.osc && state.ctx) {
      state.osc.frequency.setTargetAtTime(freq, state.ctx.currentTime, 0.03);
    }
    readout.textContent = fmtHz(freq);
  }

  function runTest(name) {
    var ctx = ensureCtx();
    function go() {
      state.current = name;
      resetButtons();
      buttons.forEach(function (b) {
        if (b.dataset.test === name) {
          b.classList.add("is-playing");
          b.setAttribute("aria-pressed", "true");
          b.textContent = "Stop";
        }
      });
      if (eq) eq.classList.add("live");
      setStatus("playing", "Playing — " + LABELS[name]);

      if (name === "left" || name === "right") {
        startTone(440, name === "left" ? -1 : 1);
        readout.textContent = "440 Hz";
        note.textContent = name === "left"
          ? "Sound should come from the LEFT side only."
          : "Sound should come from the RIGHT side only.";
        later(function () { stopAll(true); }, 6000);
      } else if (name === "stereo") {
        startTone(440, -1);
        readout.textContent = "440 Hz";
        note.textContent = "The tone is gliding from left to right. Listen for gaps or a weak side.";
        if (state.pan) {
          state.pan.pan.linearRampToValueAtTime(1, ctx.currentTime + 8);
        }
        later(function () { stopAll(true); }, 8000);
      } else if (name === "freq") {
        var durMs = 20000, t0 = Date.now();
        startTone(20, 0);
        note.textContent = "Sweeping 20 Hz to 20 kHz. Note any rattles, buzzing or silent gaps.";
        (function sweep() {
          if (state.current !== "freq") return;
          var t = Math.min(1, (Date.now() - t0) / durMs);
          setFreq(20 * Math.pow(1000, t)); // log sweep 20 -> 20000
          if (t < 1) state.raf = requestAnimationFrame(sweep);
        })();
        later(function () { stopAll(true); }, durMs);
      } else if (name === "bass") {
        var steps = [30, 40, 50, 60, 80, 100];
        var i = 0;
        startTone(steps[0], 0);
        readout.textContent = steps[0] + " Hz";
        note.textContent = "Deep bass steps. Phone speakers may barely reproduce the lowest tones — rattling is the warning sign.";
        function next() {
          if (state.current !== "bass") return;
          i++;
          if (i >= steps.length) { stopAll(true); return; }
          setFreq(steps[i]);
          later(next, 1600);
        }
        later(next, 1600);
      }
    }
    if (ctx.state === "suspended") ctx.resume().then(go).catch(go);
    else go();
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!window.AudioContext && !window.webkitAudioContext) {
        setStatus("", "Not supported");
        note.textContent = "Your browser does not support the Web Audio API. Please try Chrome, Safari or Firefox.";
        return;
      }
      var name = btn.dataset.test;
      if (state.current === name) { stopAll(false); return; }
      clearTimers();
      stopTone();
      runTest(name);
    });
  });

  if (stopAllBtn) stopAllBtn.addEventListener("click", function () { stopAll(false); });

  vol.addEventListener("input", function () {
    state.volume = parseFloat(vol.value) / 100;
    volOut.textContent = Math.round(state.volume * 100) + "%";
    setRangeFill(vol);
    if (state.gain && state.ctx) {
      state.gain.gain.setTargetAtTime(state.volume * GAIN_CAP, state.ctx.currentTime, 0.05);
    }
  });

  /* Never blast test tones from a hidden tab. */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state.current) stopAll(false);
  });

  setRangeFill(vol);
})();
