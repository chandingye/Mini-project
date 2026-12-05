/* Interface sounds, made in the browser with the Web Audio API (no audio files).
   Each sound is a recipe: sine "tone" layers with overtones (partials), an attack / decay envelope,
   a low-pass filter and a small reverb. The recipe is rendered once, offline, into an audio buffer
   and levelled to its loudness; after that playing it is instant.

     petal   short two-note chime        -> a question is sent / a form is submitted
     crest   four rising notes           -> the assistant has produced a result
     aurora  3.4 s shimmer and swell     -> the result is a 100% (full tuition) scholarship

   Usage:   UISound.play("petal");            UISound.play("crest", { delay: 0.22 });
            UISound.enabled() / UISound.setEnabled(false)   (remembered in localStorage "sound")
   Buttons with class "sound-toggle" switch sound on and off.

   Recipe fields: duration (s), seed (reverb noise), loudness (dB RMS), lowpass (Hz),
   reverb { mix, decay (s), predelay (s), damp (Hz) },
   highpass (Hz), width (0..1, scales every pan),
   layers [{ type: "tone", freq (Hz), at (s), gain (dB), pan (-1..1), wave, voices, detune (cents),
             partials [[multiple, level, decay scale]], filter (one or a list; freq may be { from, to, time }),
             env { attack (s), rise (attack shape, 1 = straight), decay (s), curve } },
           { type: "noise", color: "pink", gain, pan, filter, env }]
   (curve 6 = about -52 dB at the end of decay) */
(function () {
  "use strict";

  var SOUNDS = {
    petal: {
      duration: 0.2,
      seed: 26,
      loudness: -20,
      lowpass: 8000,
      reverb: { mix: 0.12, decay: 0.35, predelay: 0.01, damp: 6500 },
      layers: [
        { type: "tone", freq: 1174.66, at: 0, gain: 0,
          partials: [[1, 1, 1], [2, 0.064, 0.55], [3, 0.016, 0.35]],
          env: { attack: 0.004, decay: 0.09, curve: 6 } },
        { type: "tone", freq: 1760, at: 0.035, gain: -4,
          partials: [[1, 1, 1], [2, 0.048, 0.55], [3, 0.012, 0.35]],
          env: { attack: 0.004, decay: 0.12, curve: 6 } }
      ]
    },
    crest: {
      duration: 1.15,
      seed: 42,
      loudness: -17,
      lowpass: 8000,
      reverb: { mix: 0.2, decay: 0.95, predelay: 0.01, damp: 6000 },
      layers: [
        { type: "tone", freq: 587.33, at: 0, gain: 0,
          partials: [[1, 1, 1], [2, 0.16, 0.55], [3, 0.04, 0.35]],
          env: { attack: 0.004, decay: 0.4, curve: 6 } },
        { type: "tone", freq: 739.99, at: 0.075, gain: 0,
          partials: [[1, 1, 1], [2, 0.16, 0.55], [3, 0.04, 0.35]],
          env: { attack: 0.004, decay: 0.45, curve: 6 } },
        { type: "tone", freq: 880, at: 0.15, gain: 0,
          partials: [[1, 1, 1], [2, 0.16, 0.55], [3, 0.04, 0.35]],
          env: { attack: 0.004, decay: 0.6, curve: 6 } },
        { type: "tone", freq: 1174.66, at: 0.225, gain: -3,
          partials: [[1, 1, 1], [2, 0.16, 0.55], [3, 0.04, 0.35]],
          env: { attack: 0.004, decay: 0.85, curve: 6 } }
      ]
    }
  };

  // aurora: a rising shimmer of bell notes over a slow swelling pad and airy noise (3.4 s).
  // The 28 bell notes share the same overtones, so they are listed as [freq, at, gain dB, pan, decay].
  var AURORA_NOTES = [
    [739.99, 0, -18.0916, 0.0072, 0.3394], [880, 0.2987, -16.1903, 0.5894, 0.3339],
    [587.33, 0.4852, -15.5421, 0.1001, 0.3339], [880, 0.6444, -15.2751, -0.3063, 0.3762],
    [587.33, 0.7881, -15.3802, -0.2621, 0.4273], [739.99, 0.9214, -14.9475, 0.1423, 0.4573],
    [739.99, 1.0468, -14.89, -0.2229, 0.2704], [987.77, 1.1661, -15.5516, 0.5063, 0.4522],
    [987.77, 1.2804, -16.351, -0.6656, 0.3523], [987.77, 1.3904, -13.3427, 0.3303, 0.4743],
    [739.99, 1.4968, -13.7301, 0.1243, 0.3743], [1174.66, 1.6001, -13.8373, -0.5232, 0.3895],
    [1174.66, 1.7006, -13.268, -0.3837, 0.4792], [987.77, 1.7986, -12.8047, 0.1544, 0.4502],
    [1318.51, 1.8943, -13.8992, -0.4595, 0.4893], [880, 1.9881, -13.4153, -0.4341, 0.4241],
    [1174.66, 2.0799, -13.951, 0.017, 0.3489], [1318.51, 2.1701, -11.2508, 0.0626, 0.4166],
    [1318.51, 2.2587, -11.5909, -0.5821, 0.4146], [1318.51, 2.3458, -10.8537, -0.5442, 0.3766],
    [1174.66, 2.4316, -11.4808, 0.4744, 0.4721], [987.77, 2.5161, -12.6363, -0.0568, 0.4668],
    [1479.98, 2.5993, -10.9264, -0.0155, 0.2785], [1174.66, 2.6815, -9.4558, 0.3227, 0.455],
    [1479.98, 2.7626, -11.5035, 0.3882, 0.3009], [1318.51, 2.8427, -11.0248, 0.377, 0.3926],
    [1479.98, 2.9218, -8.6218, 0.1169, 0.4721], [1479.98, 3, -10.4593, -0.0209, 0.452]
  ];
  SOUNDS.aurora = {
    duration: 3.4,
    seed: 107,
    loudness: -16,
    lowpass: 9500,
    highpass: 200,
    width: 0.8,
    reverb: { mix: 0.35, decay: 2.4, predelay: 0.01, damp: 7000 },
    layers: AURORA_NOTES.map(function (n) {
      return { type: "tone", freq: n[0], at: n[1], gain: n[2], pan: n[3],
        partials: [[1, 1, 1], [2.76, 0.036, 0.4], [5.4, 0.009, 0.22]],
        env: { attack: 0.0025, decay: n[4], curve: 6 } };
    }).concat([
      { type: "noise", color: "pink", gain: -14,
        filter: [{ type: "highpass", freq: 2000, q: 0.5 }, { type: "lowpass", freq: { from: 3000, to: 8000, time: 3 }, q: 0.5 }],
        env: { attack: 2.8, rise: 2, decay: 0.3, curve: 3 } },
      { type: "tone", wave: "sine", voices: 2, detune: 6, freq: 587.33, at: 0, gain: -12,
        filter: { type: "lowpass", freq: 6000, q: 0.6 }, env: { attack: 2.6, rise: 1.6, decay: 0.5, curve: 3 } },
      { type: "tone", wave: "sine", voices: 2, detune: 6, freq: 880, at: 0, gain: -14,
        filter: { type: "lowpass", freq: 6000, q: 0.6 }, env: { attack: 2.6, rise: 1.6, decay: 0.5, curve: 3 } },
      { type: "tone", wave: "sine", voices: 2, detune: 6, freq: 1479.98, at: 0, gain: -16,
        filter: { type: "lowpass", freq: 6000, q: 0.6 }, env: { attack: 2.6, rise: 1.6, decay: 0.5, curve: 3 } }
    ])
  };

  var RATE = 44100;
  var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var Live = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var buffers = {};      // name -> Promise<AudioBuffer>

  function db(x) { return Math.pow(10, x / 20); }

  // Small seeded random generator, so the reverb tail is the same every time
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Reverb impulse: stereo noise that dies away by about -60 dB over "decay" seconds
  function impulse(off, rv, seed) {
    var length = Math.max(1, Math.round(rv.decay * RATE));
    var buf = off.createBuffer(2, length, RATE);
    var rand = rng(seed || 1);
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      for (var i = 0; i < length; i++) {
        data[i] = (rand() * 2 - 1) * Math.exp(-6.9 * i / length);
      }
    }
    return buf;
  }

  // Envelope on a gain param: rise to "peak" over env.attack (shape env.rise: 1 = straight, 2 = slow start,
  // a swell), then fall e^(-curve * t / decay). Returns when the sound is effectively silent.
  function envelope(param, t0, peak, env, decayScale) {
    var attack = Math.max(0.001, env.attack || 0.004);
    var decay = (env.decay || 0.2) * (decayScale || 1);
    var rise = env.rise || 1;
    if (rise === 1) {
      param.setValueAtTime(0, t0);
      param.linearRampToValueAtTime(peak, t0 + attack);
    } else {
      // the curve starts at 0 itself; a value set at the same moment would overlap it
      param.value = 0;
      var steps = 64, curve = new Float32Array(steps);
      for (var i = 0; i < steps; i++) { curve[i] = peak * Math.pow(i / (steps - 1), rise); }
      param.setValueCurveAtTime(curve, t0, attack);
    }
    param.setTargetAtTime(0, t0 + attack + 1e-4, decay / (env.curve || 6));
    return t0 + attack + decay * (8 / (env.curve || 6)) + 0.02;
  }

  // One filter or a chain of them. A frequency can sweep: { from, to, time }.
  function filters(off, spec, t0) {
    var list = !spec ? [] : Array.isArray(spec) ? spec : [spec];
    return list.map(function (f) {
      var node = off.createBiquadFilter();
      node.type = f.type || "lowpass";
      node.Q.value = f.q != null ? f.q : 0.707;
      if (typeof f.freq === "object") {
        node.frequency.setValueAtTime(f.freq.from, t0);
        node.frequency.exponentialRampToValueAtTime(f.freq.to, t0 + (f.freq.time || 1));
      } else {
        node.frequency.value = f.freq || 1000;
      }
      return node;
    });
  }

  // source -> gain (envelope) -> filters -> stereo pan -> bus
  function route(off, source, gainNode, chain, pan, bus) {
    var nodes = [source, gainNode].concat(chain);
    if (pan && off.createStereoPanner) {
      var p = off.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      nodes.push(p);
    }
    nodes.push(bus);
    for (var i = 0; i < nodes.length - 1; i++) { nodes[i].connect(nodes[i + 1]); }
  }

  // Pink noise (Paul Kellet's filter on white noise), seeded so it is the same every time
  function pinkNoise(off, seconds, seed) {
    var length = Math.max(1, Math.ceil(seconds * RATE));
    var buf = off.createBuffer(1, length, RATE);
    var d = buf.getChannelData(0), rand = rng(seed);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var i = 0; i < length; i++) {
      var w = rand() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520; b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }
    return buf;
  }

  function render(def) {
    var rv = def.reverb;
    var tail = rv ? rv.predelay + rv.decay : 0;
    var frames = Math.ceil((def.duration + tail + 0.05) * RATE);
    var off = new Offline(2, frames, RATE);
    var bus = off.createGain();
    var width = def.width != null ? def.width : 1;     // scales every pan (0 = mono)

    def.layers.forEach(function (layer, index) {
      var level = db(layer.gain || 0);
      var env = layer.env || {};
      var t0 = layer.at || 0;
      var pan = (layer.pan || 0) * width;

      if (layer.type === "noise") {
        var end = t0 + (env.attack || 0) + (env.decay || 0.2) * (8 / (env.curve || 6)) + 0.05;
        var src = off.createBufferSource();
        src.buffer = pinkNoise(off, end - t0, (def.seed || 1) * 31 + index);
        var ng = off.createGain();
        envelope(ng.gain, t0, level, env, 1);
        route(off, src, ng, filters(off, layer.filter, t0), pan, bus);
        src.start(t0);
        src.stop(end);
        return;
      }
      if (layer.type !== "tone") { return; }

      // A tone is one or more detuned voices, each with its partials (overtones)
      var voices = Math.max(1, layer.voices || 1);
      var spread = layer.detune || 0;                    // cents between the outer voices
      (layer.partials || [[1, 1, 1]]).forEach(function (p) {
        for (var v = 0; v < voices; v++) {
          var osc = off.createOscillator();
          osc.type = layer.wave || "sine";
          osc.frequency.value = layer.freq * p[0];
          if (voices > 1) { osc.detune.value = spread * (v / (voices - 1) - 0.5) * 2; }
          var g = off.createGain();
          var stop = envelope(g.gain, t0, level * p[1] / voices, env, p[2] || 1);
          route(off, osc, g, filters(off, layer.filter, t0), pan, bus);
          osc.start(t0);
          osc.stop(stop);
        }
      });
    });

    var lp = off.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = def.lowpass || 18000;
    lp.Q.value = 0.707;
    if (def.highpass) {
      var hp = off.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = def.highpass;
      hp.Q.value = 0.707;
      bus.connect(hp);
      hp.connect(lp);
    } else {
      bus.connect(lp);
    }

    var mix = rv ? rv.mix : 0;
    var dry = off.createGain();
    dry.gain.value = 1 - mix;
    lp.connect(dry);
    dry.connect(off.destination);
    if (rv && mix > 0) {
      var pre = off.createDelay(1);
      pre.delayTime.value = rv.predelay || 0;
      var verb = off.createConvolver();
      verb.buffer = impulse(off, rv, def.seed);
      var damp = off.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = rv.damp || 8000;
      var wet = off.createGain();
      wet.gain.value = mix;
      lp.connect(pre);
      pre.connect(verb);
      verb.connect(damp);
      damp.connect(wet);
      wet.connect(off.destination);
    }

    return off.startRendering().then(function (buf) { return level(buf, def); });
  }

  // Level the rendered sound so its RMS over "duration" matches "loudness" (peak kept below -1 dB)
  function level(buf, def) {
    var n = Math.min(buf.length, Math.ceil(def.duration * RATE));
    var sum = 0, peak = 0;
    for (var ch = 0; ch < buf.numberOfChannels; ch++) {
      var d = buf.getChannelData(ch);
      for (var i = 0; i < buf.length; i++) {
        var v = Math.abs(d[i]);
        if (v > peak) { peak = v; }
        if (i < n) { sum += d[i] * d[i]; }
      }
    }
    var rms = Math.sqrt(sum / Math.max(1, n * buf.numberOfChannels));
    if (!rms || !peak) { return buf; }
    var gain = Math.min(db(def.loudness) / rms, 0.89 / peak);
    for (var c = 0; c < buf.numberOfChannels; c++) {
      var data = buf.getChannelData(c);
      for (var j = 0; j < data.length; j++) { data[j] *= gain; }
    }
    return buf;
  }

  function prepare(name) {
    if (!buffers[name] && SOUNDS[name] && Offline) {
      buffers[name] = render(SOUNDS[name]).catch(function () { delete buffers[name]; return null; });
    }
    return buffers[name] || Promise.resolve(null);
  }

  function enabled() {
    try { return localStorage.getItem("sound") !== "off"; } catch (e) { return true; }
  }

  function play(name, opts) {
    if (!enabled() || !Live || !SOUNDS[name]) { return; }
    var delay = (opts && opts.delay) || 0;
    try {
      if (!ctx) { ctx = new Live(); }
      if (ctx.state === "suspended") { ctx.resume(); }
    } catch (e) { return; }
    var asked = ctx.currentTime;
    prepare(name).then(function (buf) {
      if (!buf || !ctx) { return; }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      // keep the planned timing even if the buffer took a moment to render
      src.start(Math.max(ctx.currentTime, asked + delay));
    });
  }

  // Speaker buttons
  function paintToggles() {
    var on = enabled();
    Array.prototype.forEach.call(document.querySelectorAll(".sound-toggle"), function (b) {
      b.innerHTML = '<i class="ph ' + (on ? "ph-speaker-high" : "ph-speaker-slash") + '" aria-hidden="true"></i>';
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Turn interface sounds off" : "Turn interface sounds on");
      b.title = on ? "Sounds on" : "Sounds off";
    });
  }
  function setEnabled(on) {
    try { localStorage.setItem("sound", on ? "on" : "off"); } catch (e) {}
    paintToggles();
    if (on) { play("petal"); }   // a little confirmation that sound is back
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest(".sound-toggle")) { setEnabled(!enabled()); }
  });
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", paintToggles); } else { paintToggles(); }

  // Render both sounds in the background straight away (offline rendering needs no click)
  Object.keys(SOUNDS).forEach(prepare);

  // ready(name) resolves to the rendered AudioBuffer (handy for checking a sound)
  window.UISound = { play: play, ready: prepare, enabled: enabled, setEnabled: setEnabled, recipes: SOUNDS };
})();
