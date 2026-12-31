import { storage } from "./trial";
let audio: AudioContext | undefined;
export let muted = storage.getItem("fc-muted") === "1";
export function toggle() {
  muted = !muted;
  storage.setItem("fc-muted", muted ? "1" : "0");
}
export function unlock() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") void audio.resume();
}
const sounds: Record<string, number[]> = {
  deal: [900, 200, 0.24, 1],
  draw: [1800, 500, 0.13, 1],
  stand: [500, 880, 0.26],
  pick: [420, 1760, 0.65],
  offer: [340, 1280, 0.8],
  feed: [160, 1080, 0.72],
  gear: [1320, 740, 0.25],
  hit: [190, 42, 0.17, 1],
  heavy: [129, 31, 0.35, 1],
  release: [1750, 250, 0.28, 1],
  swing: [590, 80, 0.24, 1],
  invoke: [280, 1120, 0.52],
  arrow: [2400, 410, 0.19, 1],
  flame: [370, 40, 0.36, 1],
  shield: [890, 115, 0.32, 1],
  shard: [800, 1830, 0.45],
  epic: [190, 1930, 1.12],
  consume: [270, 1660, 0.85],
  branch: [510, 1840, 0.56],
  trade: [870, 1240, 0.23],
  arm: [520, 290, 0.16],
  oath: [440, 110, 0.48, 1],
  heal: [560, 1190, 0.49],
  danger: [195, 70, 0.85],
  bust: [270, 48, 0.6],
  won: [310, 1400, 1.2],
  lost: [140, 26, 1.2],
};
export function sound(name: string) {
  if (!audio || muted || document.hidden) return;
  const a = audio,
    t = a.currentTime,
    [start, end, len, noise] = sounds[name] || [430, 220, 0.08];
  const g = a.createGain(),
    o = a.createOscillator();
  g.connect(a.destination);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.09, t + 0.009);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.frequency.value = start;
  o.frequency.exponentialRampToValueAtTime(end, t + len);
  o.type = noise ? "triangle" : "sine";
  o.connect(g);
  o.start();
  o.stop(t + len);
  if (noise) {
    const buf = a.createBuffer(1, Math.floor(len * a.sampleRate), a.sampleRate),
      d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() - 0.5;
    const n = a.createBufferSource(),
      filter = a.createBiquadFilter();
    n.buffer = buf;
    const steel = ["hit", "heavy", "shield"].includes(name);
    filter.frequency.setValueAtTime(steel ? 5700 : start * 3, t);
    filter.frequency.exponentialRampToValueAtTime(
      steel ? 260 : Math.max(100, end),
      t + len * 0.76,
    );
    if (steel) {
      const ring = a.createOscillator(),
        body = a.createGain();
      ring.type = "sine";
      ring.frequency.setValueAtTime(
        name === "shield" ? 1660 : name === "heavy" ? 680 : 980,
        t,
      );
      body.gain.setValueAtTime(0.044, t);
      body.gain.exponentialRampToValueAtTime(0.0001, t + len);
      ring.connect(body);
      body.connect(a.destination);
      ring.start(t);
      ring.stop(t + len);
    }
    n.connect(filter);
    filter.connect(g);
    n.start();
  }
}
