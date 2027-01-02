import { storage, prefix } from "./trial";
export const labels = {
  effects: "戰鬥與介面音效",
  music: "旅途配樂",
  rumble: "觸覺回饋",
  shake: "戰鬥震屏",
  reduce: "減少動態效果",
};
export type Preference = keyof typeof labels;
export const canVibrate = typeof navigator.vibrate === "function";
const system = matchMedia("(prefers-reduced-motion: reduce)");
const defaults = {
  effects: true,
  music: false,
  rumble: false,
  shake: true,
  reduce: false,
};
export const prefs = { ...defaults };
const key = prefix + "fc-preferences-v1";
try {
  const data = JSON.parse(
    storage.getItem(key) ||
      (prefix &&
        !storage.getItem(prefix + "ready") &&
        storage.getItem("fc-preferences-v1")) ||
      "{}",
  );
  for (const k of Object.keys(labels) as Preference[])
    if (typeof data?.[k] === "boolean") prefs[k] = data[k];
} catch {
  /* An invalid preference cannot invalidate a journey. */
}
export const reduced = () => system.matches || prefs.reduce;
function refresh() {
  document.documentElement.classList.toggle("still", reduced());
  document.documentElement.classList.toggle(
    "gentle",
    reduced() || !prefs.shake,
  );
}
refresh();
system.addEventListener("change", refresh);
let last = -Infinity;
export function pulse(ms = 12) {
  if (
    !prefs.rumble ||
    !canVibrate ||
    document.hidden ||
    !document.hasFocus() ||
    navigator.userActivation?.hasBeenActive === false ||
    performance.now() - last < 650
  )
    return false;
  last = performance.now();
  try {
    return navigator.vibrate(Math.min(ms, 24));
  } catch {
    return false;
  }
}
export function change(k: Preference) {
  prefs[k] = !prefs[k];
  if (!prefs.rumble && canVibrate && k === "rumble") {
    try {
      navigator.vibrate(0);
    } catch {}
  }
  refresh();
  try {
    storage.setItem(key, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}
export function forced(k: Preference) {
  return (
    (k === "reduce" && system.matches) ||
    (k === "shake" && reduced()) ||
    (k === "rumble" && !canVibrate)
  );
}
