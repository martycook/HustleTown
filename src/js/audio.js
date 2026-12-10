'use strict';
// ---------------------------------------------------------------------------
// audio.js - chiptune music and PC-speaker style effects via WebAudio
// ---------------------------------------------------------------------------
const Snd = (() => {
  let ac = null, master = null, musicOn = true, sfxOn = true, started = false;
  let musicVol = 0.5, sfxVol = 0.5;                    // 0..1, set from the Options screen
  try { const o = JSON.parse(localStorage.getItem('fastlane_opts')); if (o) { musicVol = o.m; sfxVol = o.s; } } catch (e) {}
  function saveOpts() { try { localStorage.setItem('fastlane_opts', JSON.stringify({m: musicVol, s: sfxVol})); } catch (e) {} }
  const BOOST_MUSIC = 2.6, BOOST_SFX = 2.5;            // overall loudness; the limiter on master stops clipping
  const NOTE = {C:0, D:2, E:4, F:5, G:7, A:9, B:11};
  function freq(tok) {
    const m = /^([A-G])(#?)(\d)$/.exec(tok);
    if (!m) return 0;
    const midi = 12 * (parseInt(m[3]) + 1) + NOTE[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  function tone(f, dur, type, vol, when, slideTo, scale) {
    if (!ac || !f) return;
    vol *= scale == null ? 1 : scale;
    if (vol <= 0) return;
    const t = ac.currentTime + (when || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.linearRampToValueAtTime(slideTo, t + dur);
    const atk = Math.min(0.006, dur / 4);               // short fade-in: an instant start clicks
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function sfx(f, d, type, v, w, s) { if (sfxOn) tone(f, d, type, v == null ? 0.07 : v, w, s, sfxVol * 1.4 * BOOST_SFX); }

  // ---- music: two 4-bar sections, C Am F G ----
  const A = ['E5 G5 C6 G5 E5 G5 C6 _', 'E5 A5 C6 A5 E5 A5 C6 _', 'F5 A5 C6 A5 F5 A5 F5 _', 'G5 B5 D6 B5 G5 B5 D6 _'];
  const B = ['C6 B5 A5 G5 E5 G5 C5 _', 'A5 C6 E6 C6 A5 C6 E5 _', 'F5 G5 A5 C6 A5 G5 F5 _', 'D5 G5 B5 D6 B5 G5 D5 G5'];
  const LEAD = (A.concat(B)).join(' ').split(' ');
  const BASS = [['C3','G3'],['A2','E3'],['F2','C3'],['G2','D3'],['C3','G3'],['A2','E3'],['F2','C3'],['G2','D3']];
  let step = 0, nextT = 0, timer = null;
  const SD = 60 / 132 / 2; // eighth note
  function sched() {
    if (!ac) return;
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.25) {
      if (musicOn) {
        const i = step % LEAD.length, bar = Math.floor(i / 8), pos = i % 8;
        const l = freq(LEAD[i]);
        if (l) tone(l, SD * 0.9, 'square', 0.018, nextT - ac.currentTime, 0, musicVol * 1.4 * BOOST_MUSIC);
        if (pos % 2 === 0) {
          const b = BASS[bar][pos === 4 ? 1 : 0];
          tone(freq(b), SD * 1.8, 'triangle', 0.06, nextT - ac.currentTime, 0, musicVol * 1.4 * BOOST_MUSIC);
        }
        if (pos === 0 || pos === 4) tone(110, 0.05, 'sawtooth', 0.01, nextT - ac.currentTime, 0, musicVol * 1.4 * BOOST_MUSIC);
      }
      nextT += SD; step++;
    }
  }
  return {
    init() {
      if (started) return;
      started = true;
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9;
        const lim = ac.createDynamicsCompressor();      // acts as a limiter so loud notes stacking up do not clip
        lim.threshold.value = -8; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.15;
        master.connect(lim); lim.connect(ac.destination);
        timer = setInterval(sched, 60);
      } catch (e) { ac = null; }
    },
    toggleMusic() { musicOn = !musicOn; return musicOn; },
    toggleSfx() { sfxOn = !sfxOn; return sfxOn; },
    get music() { return musicOn; }, get sfx() { return sfxOn; },
    get musicVol() { return musicOn ? musicVol : 0; }, get sfxVol() { return sfxOn ? sfxVol : 0; },
    setMusicVol(v) { musicVol = v; musicOn = v > 0; saveOpts(); },
    setSfxVol(v) { sfxVol = v; sfxOn = v > 0; saveOpts(); },
    click() { sfx(780, 0.03, 'square', 0.04); },
    step() { sfx(260, 0.04, 'triangle', 0.08); },
    preview() { sfx(523, 0.09, 'triangle', 0.07); },   // soft blip used by the volume slider
    coin() { sfx(988, 0.06, 'square', 0.06); sfx(1319, 0.14, 'square', 0.06, 0.06); },
    buy() { sfx(660, 0.05, 'square', 0.06); sfx(880, 0.05, 'square', 0.06, 0.05); sfx(1175, 0.12, 'square', 0.06, 0.1); },
    no() { sfx(180, 0.12, 'sawtooth', 0.07); sfx(130, 0.2, 'sawtooth', 0.07, 0.12); },
    work() { sfx(220, 0.06, 'square', 0.06); sfx(247, 0.06, 'square', 0.06, 0.09); sfx(294, 0.06, 'square', 0.06, 0.18); sfx(392, 0.14, 'square', 0.06, 0.27); },
    study() { sfx(523, 0.08, 'triangle', 0.1); sfx(659, 0.08, 'triangle', 0.1, 0.1); sfx(784, 0.16, 'triangle', 0.1, 0.2); },
    relax() { sfx(392, 0.25, 'triangle', 0.09); sfx(330, 0.25, 'triangle', 0.09, 0.2); sfx(262, 0.4, 'triangle', 0.09, 0.4); },
    week() { [523, 659, 784, 1047].forEach((f, i) => sfx(f, 0.14, 'square', 0.05, i * 0.12)); },
    sad() { [392, 370, 349, 262].forEach((f, i) => sfx(f, 0.28, 'sawtooth', 0.05, i * 0.26)); },
    steal() { sfx(500, 0.1, 'square', 0.06, 0, 120); sfx(300, 0.2, 'sawtooth', 0.05, 0.1, 80); },
    win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => sfx(f, 0.2, 'square', 0.06, i * 0.16)); },
    degree() { [523, 659, 784, 659, 784, 1047].forEach((f, i) => sfx(f, 0.16, 'square', 0.06, i * 0.12)); }
  };
})();
window.addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') Snd.toggleMusic();
  if (e.key === 's' || e.key === 'S') Snd.toggleSfx();
});
