import { $, action, copy, status, ready, call } from "./common.mjs";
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
$("#pick").onclick = action(async () => {
  if (!window.EyeDropper)
    throw Error("当前 WebView2 不支持屏幕取色，请更新 Runtime 后重试");
  try {
    const result = await new EyeDropper().open();
    update(result.sRGBHex);
    history = [color, ...history.filter((c) => c !== color)].slice(0, 8);
    render();
    await copy(color);
    await call("storage.set", { key: "history", value: history });
  } catch (e) {
    if (e.name === "AbortError") status("已取消取色");
    else throw e;
  }
});
$("#copy").onclick = action(() => copy(color));
ready(async () => {
  const stored = await call("storage.get", { key: "history" });
  if (Array.isArray(stored)) {
    history = stored.filter((c) => /^#[\da-f]{6}$/i.test(c));
    render();
    if (history[0]) update(history[0]);
  }
  status("单击开始取色 · Esc 取消");
});

$("#sample").onclick = action(async () => {
  $("#sample").disabled = true;
  try {
    await call("screen.pickcolor");
    for (let n = 3; n > 0; n--) {
      status(n + " 秒后读取，请将光标移到目标颜色上");
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    const result = await call("screen.pickcolor");
    update(result.hex);
    await copy(result.hex);
    status(
      "已读取并复制：" + result.hex + " · (" + result.x + ", " + result.y + ")",
    );
  } finally {
    $("#sample").disabled = false;
  }
});
