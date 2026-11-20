import { $, action, copy, status, ready, call } from "./common.mjs";
import { pickScreenColor } from "./screen-color.mjs";
let color = "#409EFF",
  history = [];
function update(value) {
  color = value.toUpperCase();
  $("#color").style.background = color;
  $("#hex").textContent = color;
  $("#rgb").textContent =
    "RGB(" +
    [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(", ") +
    ")";
}
function render() {
  $("#history").replaceChildren();
  for (const c of history) {
    const b = document.createElement("button");
    b.textContent = c;
    b.style.borderColor = c;
    b.onclick = () => update(c);
    $("#history").append(b);
  }
}
async function pick() {
  if ($("#pick").disabled) return;
  $("#pick").disabled = true;
  try {
    const result = await pickScreenColor({ call, status });
    if (!result) { status("已取消取色"); return; }
    update(result.hex);
    history = [color, ...history.filter((c) => c !== color)].slice(0, 8);
    render();
    await copy(color);
    await call("storage.set", { key: "history", value: history });
    status("已读取并复制：" + color);
  } finally {
    $("#pick").disabled = false;
  }
}
$("#pick").onclick = action(() => pick());
$("#copy").onclick = action(() => copy(color));
ready(async () => {
  const stored = await call("storage.get", { key: "history" });
  if (Array.isArray(stored)) {
    history = stored.filter((c) => /^#[\da-f]{6}$/i.test(c));
    render();
    if (history[0]) update(history[0]);
  }
  status("单击开始取色 · 授权后 3 秒读取光标位置 · Esc 取消");
});
