// Only the two public battle links enter a disposable session. No URL payload
// is deserialized and there is no route from this store into a campaign save.
const scenario = new URLSearchParams(location.search).get("trial");
export const trial =
  scenario === "solo" || scenario === "eight" ? scenario : null;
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
