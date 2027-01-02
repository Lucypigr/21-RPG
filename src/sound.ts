import { storage } from "./trial";
import { prefs } from "./preferences";
export let volume = Number(storage.getItem("fc-volume") ?? 70);
if (!Number.isFinite(volume) || volume < 10 || volume > 100) volume = 70;
export function adjust(percent: number) {
  volume = Math.max(10, Math.min(100, percent));
  syncAudio();
  try {
    storage.setItem("fc-volume", String(volume));
  } catch {}
}
let bus: GainNode, music: GainNode;
let timer = 0,
  beat = 0,
  voices = 0,
  previous = -1;
// Quiet original plucked accompaniment. A single timer, no sound before a gesture.
function pluck() {
  if (
    !audio ||
    audio.state !== "running" ||
    document.hidden ||
    !prefs.music ||
    muted
  )
    return;
  const root = [48, 45, 41, 43][Math.floor(beat / 8) % 4];
  const minor = root === 45;
  const offset = [-12, 7, 12, minor ? 15 : 16, 19, 12, 7, minor ? 3 : 4][
    beat % 8
  ];
  const t = audio.currentTime,
    o = audio.createOscillator(),
    g = audio.createGain();
  o.type = beat % 8 ? "sine" : "triangle";
  o.frequency.value = 440 * 2 ** ((root + offset - 69) / 12);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.035, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
  o.connect(g);
  g.connect(music);
  o.start();
  o.stop(t + 1.2);
  beat++;
}
export function syncAudio() {
  if (!audio) return;
  const active = !muted && !document.hidden;
  bus.gain.value = active && prefs.effects ? volume / 100 : 0;
  music.gain.value = active && prefs.music ? volume / 115 : 0;
  if (!active || !prefs.music) {
    clearInterval(timer);
    timer = 0;
  } else if (!timer) {
    pluck();
    timer = window.setInterval(pluck, 420);
  }
}
document.addEventListener("visibilitychange", () => {
  syncAudio();
  if (document.hidden) void audio?.suspend().catch(() => {});
  else if (audio) unlock();
});
let audio: AudioContext | undefined;
export let muted = storage.getItem("fc-muted") === "1";
export function toggle() {
  muted = !muted;
  syncAudio();
  try {
    storage.setItem("fc-muted", muted ? "1" : "0");
  } catch {}
}
export function unlock() {
  if (!window.AudioContext) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      bus = audio.createGain();
      music = audio.createGain();
      bus.connect(audio.destination);
      music.connect(audio.destination);
      syncAudio();
    }
    if (audio.state !== "running" && !document.hidden)
      void audio.resume().catch(() => {});
  } catch {
    return;
  }
}
const noiseBuffers = new Map<number, AudioBuffer>();
const sounds: Record<string, number[]> = {
  risk: [390, 92, 0.38, 1],
  boon: [460, 1950, 0.63],
  again: [1210, 440, 0.23, 1],
  loot: [760, 1720, 0.41],
  echo: [310, 56, 0.78, 1],
  road: [255, 660, 0.32],
  forge: [1390, 270, 0.44, 1],
  take: [495, 1490, 0.43],
  refresh: [800, 1140, 0.14],
  pass: [370, 235, 0.18],
  promote: [255, 2160, 0.94],
  rare: [442, 1540, 0.64],
  legend: [294, 2640, 1.3],
  level: [350, 1450, 0.75],
  reinforce: [410, 1790, 0.48],
  escape: [990, 230, 0.38, 1],
  death: [182, 38, 0.29, 1],
  critical: [134, 32, 0.31, 1],
  pause: [620, 410, 0.1],
  coin: [960, 1580, 0.11],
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
  camp: [870, 1240, 0.23],
  arm: [520, 290, 0.16],
  heal: [560, 1190, 0.49],
  danger: [195, 70, 0.85],
  bust: [270, 48, 0.6],
  won: [310, 1400, 1.2],
  lost: [140, 26, 1.2],
};
export function sound(name: string) {
  if (!audio || muted || !prefs.effects || document.hidden) return;
  const combat = [
    "hit",
    "arrow",
    "release",
    "invoke",
    "swing",
    "flame",
    "heal",
    "shield",
    "heavy",
    "death",
  ].includes(name);
  if (combat && (voices >= 5 || audio.currentTime - previous < 0.044)) return;
  if (combat) previous = audio.currentTime;
  voices++;
  const a = audio,
    t = a.currentTime,
    [start, end, len, noise] = sounds[name] || [430, 220, 0.08];
  const g = a.createGain(),
    o = a.createOscillator();
  o.onended = () => voices--;
  g.connect(bus);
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
    let buf = noiseBuffers.get(len);
    if (!buf) {
      buf = a.createBuffer(1, Math.floor(len * a.sampleRate), a.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() - 0.5;
      noiseBuffers.set(len, buf);
    }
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
      body.connect(bus);
      ring.start(t);
      ring.stop(t + len);
    }
    n.connect(filter);
    filter.connect(g);
    n.start();
  }
}

// Approved short cues share the game mixer and its mute/volume controls.
export function cue(kind: "21" | "summon" | "draw" | "bust") {
  if (!audio || muted || !prefs.effects || document.hidden) return;
  const ac = audio;
  try {
    const now = ac.currentTime;
    function tone(
      f: number,
      end: number,
      d: number,
      v: number,
      offset = 0,
      type: OscillatorType = "sine",
    ) {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, now + offset);
      o.frequency.exponentialRampToValueAtTime(end, now + offset + d);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.exponentialRampToValueAtTime(v, now + offset + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + d);
      o.connect(g).connect(bus);
      o.start(now + offset);
      o.stop(now + offset + d + 0.02);
    }
    if (kind === "draw") {
      tone(190, 75, 0.1, 0.08, 0, "triangle");
      tone(820, 420, 0.075, 0.045, 0.1, "triangle");
    }
    if (kind === "21") {
      tone(440, 620, 0.14, 0.055);
      tone(690, 840, 0.19, 0.045, 0.1);
    }
    if (kind === "summon") {
      tone(180, 365, 0.23, 0.06);
      tone(520, 750, 0.24, 0.045, 0.12);
      tone(960, 780, 0.22, 0.035, 0.23);
    }
    if (kind === "bust") {
      tone(150, 47, 0.28, 0.09, 0, "triangle");
      tone(80, 32, 0.2, 0.05, 0.03, "sine");
    }
  } catch {}
}
