/* 8-bit music and sound effects made with the Web Audio API (no audio files needed). */
window.Audio8 = (() => {
  let ctx = null;
  let master, music, sfx, noiseBuf;
  let muted = false;
  let timer = null;

  function init() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.7;
    master.connect(ctx.destination);
    music = ctx.createGain();
    music.gain.value = 0.32;
    music.connect(master);
    sfx = ctx.createGain();
    sfx.gain.value = 0.5;
    sfx.connect(master);

    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  const freq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
  const N = { C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, Bb4: 70, C5: 72, D5: 74, F5: 77,
              F2: 41, G2: 43, A2: 45, Bb2: 46, C3: 48, D3: 50 };

  function tone(f, t, dur, { type = "square", vol = 0.1, dest = sfx, slideTo = null } = {}) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(vol * 0.6, t + dur * 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  function noise(t, dur, vol, cutoff) {
    if (!ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(cutoff, t);
    f.frequency.exponentialRampToValueAtTime(200, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(sfx);
    src.start(t);
    src.stop(t + dur);
  }

  // "Auld Lang Syne" (public domain), F major. [note, beats]
  const MELODY = [
    ["F4", 1.5], ["F4", 0.5], ["F4", 1], ["A4", 1],
    ["G4", 1.5], ["F4", 0.5], ["G4", 1], ["A4", 0.5], ["G4", 0.5],
    ["F4", 1.5], ["F4", 0.5], ["A4", 1], ["C5", 1],
    ["D5", 3], ["D5", 1],
    ["C5", 1.5], ["A4", 0.5], ["A4", 1], ["F4", 1],
    ["G4", 1.5], ["F4", 0.5], ["G4", 1], ["A4", 0.5], ["G4", 0.5],
    ["F4", 1.5], ["D4", 0.5], ["D4", 1], ["C4", 1],
    ["F4", 3], ["D5", 1],
    ["C5", 1.5], ["A4", 0.5], ["A4", 1], ["F4", 1],
    ["G4", 1.5], ["F4", 0.5], ["G4", 1], ["D5", 1],
    ["C5", 1.5], ["A4", 0.5], ["A4", 1], ["C5", 1],
    ["D5", 3], ["D5", 1],
    ["C5", 1.5], ["A4", 0.5], ["A4", 1], ["F4", 1],
    ["G4", 1.5], ["F4", 0.5], ["G4", 1], ["A4", 0.5], ["G4", 0.5],
    ["F4", 1.5], ["D4", 0.5], ["D4", 1], ["C4", 1],
    ["F4", 3], ["C4", 1],
  ];
  const BASS = ["F2", "C3", "F2", "Bb2", "F2", "C3", "D3", "F2",
                "F2", "C3", "F2", "Bb2", "F2", "C3", "D3", "F2"];
  const BEAT = 0.6; // seconds

  function scheduleLoop(start) {
    let t = start;
    for (const [n, b] of MELODY) {
      tone(freq(N[n]), t, b * BEAT * 0.92, { vol: 0.09, dest: music });
      t += b * BEAT;
    }
    BASS.forEach((n, bar) => {
      for (let beat = 0; beat < 4; beat += 2) {
        tone(freq(N[n]), start + (bar * 4 + beat) * BEAT, BEAT * 1.6, { type: "triangle", vol: 0.16, dest: music });
      }
    });
    return t;
  }

  function startMusic() {
    if (!ctx || timer) return;
    let t = ctx.currentTime + 0.3;
    tone(freq(N.C4), t, BEAT * 0.9, { vol: 0.09, dest: music }); // pickup
    t += BEAT;
    let next = scheduleLoop(t);
    timer = setInterval(() => {
      if (next - ctx.currentTime < 2) next = scheduleLoop(next);
    }, 500);
  }

  const now = () => (ctx ? ctx.currentTime : 0);

  const fx = {
    blip() { tone(660 + Math.random() * 120, now(), 0.04, { vol: 0.05 }); },
    step() { tone(140, now(), 0.05, { type: "triangle", vol: 0.12 }); },
    bang() { const t = now(); tone(880, t, 0.08, { vol: 0.08 }); tone(1320, t + 0.08, 0.12, { vol: 0.08 }); },
    sparkle() {
      const t = now();
      [72, 76, 79, 84, 88].forEach((m, i) => tone(freq(m), t + i * 0.06, 0.15, { vol: 0.06 }));
    },
    whoosh() { tone(300, now(), 0.5, { type: "triangle", vol: 0.05, slideTo: 1200 }); },
    boom() { noise(now(), 0.6, 0.35, 3000); },
    paper() { noise(now(), 0.25, 0.15, 6000); },
    error() { const t = now(); tone(196, t, 0.12, { vol: 0.08 }); tone(147, t + 0.13, 0.22, { vol: 0.08 }); },
    pop() { tone(520, now(), 0.1, { vol: 0.08, slideTo: 1040 }); },
  };

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.7;
    return muted;
  }

  return { init, startMusic, toggleMute, fx, isMuted: () => muted };
})();
