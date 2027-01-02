// Only the public battle links enter a disposable session. No URL payload
// is deserialized and there is no route from this store into a campaign save.
const scenario = new URLSearchParams(location.search).get("trial");
export const trial =
  scenario === "masters" || scenario === "solo" || scenario === "eight"
    ? scenario
    : null;
// Pages deployments on the same origin share localStorage. A preview may
// continue a V1 snapshot once, but must never write a V2 node into V1.
export const prefix = location.pathname.split("/").includes("pixel-ui")
  ? "pixel-ui:"
  : location.pathname.split("/").includes("classes-50")
    ? "classes-50:"
    : location.pathname.split("/").includes("map-v3")
      ? "map-v3:"
      : location.pathname.split("/").includes("hero-v2")
        ? "hero-v2:"
        : "";
export function bootstrapPreview() {
  if (
    prefix === "pixel-ui:" ||
    !prefix ||
    trial ||
    localStorage.getItem(prefix + "ready")
  )
    return;
  const keys = [
    "fatecards-eternal-v1",
    "fatecards-act1-v1",
    "fc-atlas-v1",
    "fc-preferences-v1",
  ];
  const from =
    prefix === "classes-50:" &&
    localStorage.getItem("map-v3:fatecards-eternal-v1")
      ? "map-v3:"
      : (prefix === "classes-50:" || prefix === "map-v3:") &&
          localStorage.getItem("hero-v2:fatecards-eternal-v1")
        ? "hero-v2:"
        : "";
  if (localStorage.getItem(from + keys[0] + "-journal"))
    throw Error("Pending V1 transaction");
  const values = keys.map((k) => localStorage.getItem(from + k));
  if (
    localStorage.getItem(from + keys[0] + "-journal") ||
    keys.some((k, i) => localStorage.getItem(from + k) !== values[i])
  )
    throw Error("Concurrent V1 transaction");
  keys.forEach((k, i) => {
    const value = values[i];
    if (value !== null && localStorage.getItem(prefix + k) === null)
      localStorage.setItem(prefix + k, value);
  });
  localStorage.setItem(prefix + "ready", "1");
}
const memory = new Map<string, string>();
export const storage = trial
  ? {
      getItem(key: string) {
        return memory.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        memory.set(key, value);
      },
    }
  : window.localStorage;

export function meter(target: HTMLElement) {
  let count = 0,
    total = 0,
    last = 0;
  const times: number[] = [];
  const fps = () => (total ? ((count * 1000) / total).toFixed(1) : "—");
  return {
    frame(ms: number) {
      if (!ms) return;
      count++;
      total += ms;
      times.push(ms);
      if (total - last >= 500) {
        target.textContent = "試玩　·　平均 " + fps() + " FPS";
        last = total;
      }
    },
    result() {
      times.sort((a, b) => a - b);
      const p95 = times[Math.ceil(count * 0.95) - 1];
      return (
        "平均 " +
        fps() +
        " FPS　·　P95 " +
        (p95 ? Math.round(p95) : "—") +
        " ms"
      );
    },
  };
}
