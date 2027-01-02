import { mark, type Mark } from "./pixel";
import {
  prefs,
  labels,
  canVibrate,
  pulse,
  change,
  forced,
  type Preference,
} from "./preferences";
import {
  adjust,
  volume,
  sound,
  muted,
  syncAudio,
  toggle,
  unlock,
} from "./sound";
export function settings(onClose: () => void) {
  const dialog = document.createElement("dialog");
  dialog.className = "options";
  dialog.setAttribute("aria-label", "旅團設定");
  document.body.append(dialog);
  const symbols: Record<string, Mark> = {
    master: "sound",
    effects: "bolt",
    music: "note",
    rumble: "heart",
    shake: "target",
    reduce: "eye",
  };
  const keys = Object.keys(labels) as Preference[];
  function paint(message = "") {
    const top = dialog.querySelector(".optionsList")?.scrollTop || 0;
    dialog.innerHTML =
      '<h2>旅團設定</h2><div class="optionsList">' +
      ["master", ...keys]
        .map((k) => {
          const key = k as Preference;
          const disabled = k !== "master" && forced(key);
          const on =
            k === "master" ? !muted : disabled ? k === "reduce" : prefs[key];
          return `<button data-pref="${k}" role="switch" aria-checked="${on}" ${disabled ? "disabled" : ""}><span>${mark(symbols[k], on ? "#8de8d9" : "#a0aabd")}${k === "master" ? "遊戲聲音" : labels[key]}</span><b>${disabled ? (key === "reduce" ? "依系統" : key === "shake" ? "已停用" : "不支援") : on ? "開" : "關"}</b></button>`;
        })
        .join("") +
      `<label>音量<input type="range" min="10" max="100" step="5" value="${volume}"><output>${volume}%</output></label><small>${canVibrate ? "開啟觸覺時將嘗試一次短震，依裝置權限而定。" : "裝置不支援震動。"} 減少動態時關閉震屏、強閃與入場。</small><small role="status">${message || (muted ? "目前靜音，開啟遊戲聲音即可恢復。" : "")}</small></div><button class="primary" data-pref="close">返回遊戲</button>`;
    dialog.querySelector(".optionsList")!.scrollTop = top;
  }
  paint();
  dialog.oninput = (e) => {
    const el = e.target as HTMLInputElement;
    adjust(el.valueAsNumber);
    dialog.querySelector("output")!.textContent = volume + "%";
  };
  dialog.onchange = () => sound("tap");
  dialog.onclick = (e) => {
    const k = (e.target as HTMLElement).closest("button")?.dataset.pref as
      | Preference
      | "master"
      | "close";
    if (!k) return;
    unlock();
    if (k === "close") {
      if (dialog.close) dialog.close();
      else {
        dialog.remove();
        onClose();
      }
      return;
    }
    let message = "";
    if (k === "master") toggle();
    else if (!forced(k)) {
      if (!change(k)) message = "偏好只能在這次遊戲生效。";
      if (k === "rumble" && prefs.rumble && !pulse(18))
        message = "裝置未接受震動請求。";
    }
    syncAudio();
    sound("tap");
    paint(message);
    dialog
      .querySelector<HTMLButtonElement>('[data-pref="' + k + '"]')
      ?.focus({ preventScroll: true });
  };
  dialog.onclose = () => {
    dialog.remove();
    onClose();
  };
  if (dialog.showModal) dialog.showModal();
  else {
    dialog.setAttribute("open", "");
    dialog.classList.add("legacy");
  }
}
