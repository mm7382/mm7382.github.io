// 《回來以後》 · 靠窗的位置 — original score. No audio loads before a gesture.
(() => {
  'use strict';
  // Colour of the air (Hz), seconds per beat, first chord, foley.
  const rooms = {
    michael: [350, 1.04, 0, 'wind'],
    lucy: [1800, 1.14, 2, 'paper'],
    meeting: [460, .96, 3, 'heart'],
    'art-room': [380, 1, 0, 'piano'],
    workshop: [210, .88, 2, 'motor'],
    'gravity-garden': [560, .89, 5, 'step'],
    'nameless-garden': [1250, 1.12, 4, 'brook'],
    dining: [800, .99, 2, 'glass'],
    sensory: [175, .93, 1, 'heart'],
    'life-repair': [250, 1.16, 5, 'pulse'],
    'zero-gravity': [320, 1.28, 3, 'drop'],
    'gravity-handling': [130, .9, 4, 'motor'],
    'shared-home': [150, 1.24, 1, 'clock'],
    'earth-ending': [180, 1.32, 6, 'clock'],
    morning: [1220, 1.18, 0, 'bird'],
    epilogue: [1050, 1.34, 0, 'paper']
  };
  // Eight bars in D. Final note of the opening phrase arrives a beat late.
  const chords = [[38,57,64],[35,54,62],[31,54,59],[33,52,62],
    [40,55,62],[30,57,64],[31,54,62],[33,52,61]];
  const phrases = [
    [[0,69],[1,73],[1.5,76],[3.5,74]],
    [[1,66],[2,69],[2.75,64]],
    [[0,71],[1.5,74],[2.5,69]],
    [[.5,64],[1,66],[2,62]],
    [[0,67],[1,71],[2,74],[2.5,76]],
    [[.5,73],[2,69]],
    [[0,71],[1,69],[2.5,66]],
    [[1,64],[3,61]]
  ];
  let ctx, master, room, air, active, timer, sleepTimer, enabled = false;
  let key = 'michael', page = 0, nextBar, bar;
  const level = .77;

  function gain(to, initial = 0) {
    const node = ctx.createGain();
    node.gain.value = initial;
    node.connect(to);
    return node;
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    ctx = new Audio();
    master = gain(ctx.destination);
    const reverb = ctx.createConvolver();
    const tail = ctx.createBuffer(2, Math.round(ctx.sampleRate * 1.9), ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const samples = tail.getChannelData(c);
      for (let i = 0; i < samples.length; i++) {
        samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 4;
      }
    }
    reverb.buffer = tail;
    reverb.connect(gain(master, .21));
    room = gain(master, 1);
    room.connect(reverb);
    air = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = air.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return true;
  }

  function voice(source, t, attack, length, volume, target) {
    const amp = gain(target);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(volume, t + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, t + length);
    source.connect(amp);
    source.start(t);
    source.stop(t + length + .02);
  }

  function tone(t, hz, length, volume, attack = .014, end = hz) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(hz, t);
    if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, t + length);
    voice(osc, t, attack, length, volume, active.bus);
  }

  function piano(t, midi, strength) {
    const f = 440 * 2 ** ((midi - 69) / 12);
    const duration = Math.min(8, 5.4 * (440 / f) ** .32);
    const v = strength * (.94 + Math.random() * .12);
    // Slightly unison-detuned strings. Higher partials decay before the body.
    tone(t, f, duration, v);
    tone(t, f * 1.0017, duration * .88, v * .46, .021);
    tone(t, f * 2.001, duration * .48, v * .43, .006);
    tone(t, f * 3.005, duration * .29, v * .16, .004);
    tone(t, f * 4.014, duration * .14, v * .052, .003);
  }

  function breeze(hz) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = .78;
    filter.connect(active.bus);
    return filter;
  }

  function noise(t, hz, level, duration, rise) {
    const source = ctx.createBufferSource();
    source.buffer = air;
    voice(source, t, rise, duration, level, breeze(hz));
  }

  function effects(effect, t, n) {
    switch (effect) {
      case 'wind': noise(t, 600, .05, 2.9, 1.3); break;
      case 'paper':
        noise(t, 2900, .027, .6, .21);
        noise(t + .52, 2100, .023, .41, .15);
        break;
      case 'heart':
        for (const dt of [0,.24,1.35,1.59]) tone(t + dt, 100, .47, .053, .04, 57);
        break;
      case 'motor':
        tone(t, 110, 2.6, .024, .48, 168);
        noise(t + .42, 800, .038, .87, .14);
        break;
      case 'step':
        for (const dt of [0, .76]) noise(t + dt, 230, .19, .48, .024);
        break;
      case 'brook':
      case 'drop':
        for (let i = 0; i < (effect === 'drop' ? 1 : 4); i++) {
          const f = 470 + 420 * Math.random();
          tone(t + i * .43, f, .17, .012, .01, f * 2.4);
        }
        break;
      case 'glass':
        if (n % 3 === 0) tone(t, 1318.5, 1.2, .012, .002);
        break;
      case 'pulse': tone(t, 659, .36, .009, .04); break;
      case 'clock':
        for (let i = 0; i < 4; i++) noise(t + i, i % 2 ? 880 : 680, .034, .074, .003);
        break;
      case 'bird':
        if (n % 2 === 0) {
          tone(t, 1890, .24, .006, .04, 2970);
          tone(t + .2, 2690, .32, .005, .06, 1630);
        }
        if (page === 7 && !n) {
          noise(t + .5, 1650, .055, 2.5, 1.28);
          tone(t + 2, 988, .85, .018, .003);
        }
        break;
    }
  }

  function schedule() {
    const [, beat, start, sound] = rooms[key];
    const now = ctx.currentTime;
    if (nextBar < now) nextBar = now + .04;
    if (nextBar > now + .35) return;
    const i = (start + bar) % 8;
    const [bass, mid, high] = chords[i];
    const softer = key === 'morning' || key === 'epilogue';
    const volume = softer ? .072 : .093;
    piano(nextBar, bass, volume * .69);
    piano(nextBar + .53 * beat, mid, volume * .43);
    piano(nextBar + 1.54 * beat, high, volume * .34);
    if (sound === 'piano' || softer || bar % 4 < 2) {
      for (const [offset, note] of phrases[i]) {
        piano(nextBar + beat * offset + .022, note, volume);
      }
    }
    effects(sound, nextBar + .19, bar);
    nextBar += beat * 4;
    bar++;
  }

  function transition() {
    const t = ctx.currentTime;
    if (active) {
      const old = active;
      old.bus.gain.setTargetAtTime(0, t, .18);
      old.source.stop(t + 1.35);
      old.source.onended = () => old.bus.disconnect();
    }
    const bus = gain(room);
    const source = ctx.createBufferSource();
    active = {bus, source};
    bus.gain.setTargetAtTime(1, t, .23);
    source.buffer = air;
    source.loop = true;
    source.connect(gain(breeze(rooms[key][0]), .043));
    source.start();
    nextBar = t + .12;
    bar = 0;
    schedule();
  }

  function play() {
    if (!enabled || document.hidden) return;
    clearTimeout(sleepTimer);
    ctx.resume().catch(() => {}); // A later trusted gesture can unlock iOS audio.
    if (timer) return;
    master.gain.setTargetAtTime(level, ctx.currentTime, .08);
    transition();
    timer = setInterval(schedule, 160);
  }

  function pause() {
    if (!ctx) return;
    clearInterval(timer);
    timer = null;
    master.gain.setTargetAtTime(0, ctx.currentTime, .015);
    clearTimeout(sleepTimer);
    sleepTimer = setTimeout(() => ctx.suspend().catch(() => {}), 130);
  }

  window.FWScore = {
    set(on) {
      if (on && !ctx && !init()) return false;
      enabled = Boolean(on);
      if (enabled) play();
      else pause();
      return enabled;
    },
    scene(hash, index) {
      let name = (hash || '').replace(/^#/, '');
      if (!Object.hasOwn(rooms, name)) name = 'michael';
      if (name === 'earth-ending' && index >= 5) name = 'morning';
      if (key === name && !(name === 'morning' && page !== index && index === 7)) {
        page = index;
        return;
      }
      key = name;
      page = index;
      if (timer) transition();
    }
  };
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : play());
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', play);
  for (const event of ['pointerup', 'keydown', 'touchend']) {
    window.addEventListener(event, () => {
      if (enabled && ctx.state !== 'running') play();
    }, {passive: true});
  }
})();
