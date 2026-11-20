import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { Window } from "happy-dom";
import { pickScreenColor } from "./screen-color.mjs";

test("primary picker uses fallback, copies and saves the color, and restores buttons after errors", async () => {
  const window = new Window();
  try {
    window.document.write(readFileSync(new URL("index.html", import.meta.url), "utf8").replace(/<script[\s\S]*?<\/script>/g, ""));
    const requests = [];
    let denied = false;
    window.mytools = { onPluginReady() {}, async call(id, args) {
      requests.push({ id, args });
      if (denied) throw Error("权限被拒绝");
      return { hex: "#abcdef" };
    }};
    const context = vm.createContext({ window, document: window.document, localStorage: window.localStorage,
      matchMedia: window.matchMedia.bind(window), setTimeout, clearTimeout,
      pickScreenColor: (options) => pickScreenColor({ ...options, events: window.document, wait: async () => {} }),
    });
    vm.runInContext(readFileSync(new URL("common.mjs", import.meta.url), "utf8").replace(/export /g, ""), context);
    vm.runInContext(readFileSync(new URL("app.mjs", import.meta.url), "utf8").replace(/import[\s\S]*?from\s+"[^"]+";/g, ""), context);
    await window.document.querySelector("#pick").onclick();
    assert.equal(window.document.querySelector("#hex").textContent, "#ABCDEF");
    assert.ok(requests.some((request) => request.id === "clipboard.write" && request.args.text === "#ABCDEF"));
    assert.ok(requests.some((request) => request.id === "storage.set" && request.args.value[0] === "#ABCDEF"));
    denied = true;
    await window.document.querySelector("#pick").onclick();
    assert.equal(window.document.querySelector("#pick").disabled, false);
    assert.match(window.document.querySelector("#status").textContent, /权限被拒绝/);
  } finally { window.close(); }
});
