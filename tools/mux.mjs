// DUEL_AUDIO=1 node tools/duel.mjs guild && node tools/mux.mjs guild
// Record the actual page, sampling the nearest captured frame to each
// 40 ms of its audio clock. The calibration strip stays out of the export.
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const name = process.argv[2] || "guild";
assert(["guild", "solo", "boss"].includes(name));
const path = "evidence/" + name;
const input = spawn(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-threads",
    "1",
    "-i",
    path + ".webm",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "yuv420p",
    "pipe:1",
  ],
  { stdio: ["ignore", "pipe", "inherit"] },
);
const output = spawn(
  "ffmpeg",
  [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "yuv420p",
    "-s",
    "390x844",
    "-r",
    "25",
    "-i",
    "pipe:0",
    "-i",
    path + "-audio.webm",
    "-vf",
    "crop=390:836:0:0",
    "-c:v",
    "libx264",
    "-threads",
    "2",
    "-crf",
    "17",
    "-preset",
    "veryfast",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-movflags",
    "+faststart",
    path + ".mp4",
  ],
  { stdio: ["pipe", "ignore", "inherit"] },
);
const a = once(input, "close"),
  b = once(output, "close");
const size = 390 * 844 * 1.5;
let buf = Buffer.alloc(0),
  last = null,
  stamp = -1,
  next = 0,
  maxGap = 0;
for await (const chunk of input.stdout) {
  buf = Buffer.concat([buf, chunk]);
  while (buf.length >= size) {
    const frame = buf.subarray(0, size);
    buf = buf.subarray(size);
    const row = 840 * 390;
    if (frame[row + 310] < 190) continue;
    let time = 0;
    for (let i = 0; i < 15; i++)
      if (frame[row + 20 * i + 10] > 128) time += 1 << i;
    if (time < stamp || time > stamp + 300) continue;
    maxGap = Math.max(maxGap, time - stamp);
    while (next <= time) {
      if (
        !output.stdin.write(last && next - stamp < time - next ? last : frame)
      )
        await once(output.stdin, "drain");
      next += 4;
    }
    last = frame;
    stamp = time;
  }
}
output.stdin.end();
assert.equal((await a)[0], 0);
assert.equal((await b)[0], 0);
assert(stamp > 300);
console.log(name, stamp / 100, "sec, longest capture gap", maxGap * 10, "ms");
