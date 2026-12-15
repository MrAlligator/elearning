"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

// 1. Static source & asset integrity checks
for (const rel of ["index.html", "css/style.css", "js/data.js", "js/app.js"]) {
  const full = path.join(ROOT, rel);
  assert(fs.existsSync(full), `Missing source file: ${rel}`);
  const src = fs.readFileSync(full, "utf8");
  assert(!src.includes("\u2014"), `Em-dash found in ${rel}`);
}

const dataSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data.js"), "utf8"), dataSandbox);
const MODULES = dataSandbox.window.MODULES;
assert.strictEqual(MODULES.length, 4, "Expected 4 modules");

// Verify exact Rakaat fiqh rules: Subuh=2, Maghrib=3, Dzuhur=4, Ashar=4, Isya=4
const rakaatMod = MODULES.find((m) => m.id === "rakaat");
assert(rakaatMod, "Missing rakaat module");
const expectedRakaat = { subuh: 2, dzuhur: 4, ashar: 4, maghrib: 3, isya: 4 };
assert.strictEqual(rakaatMod.items.length, 5, "Expected 5 daily prayers");
for (const item of rakaatMod.items) {
  assert.strictEqual(item.answer, expectedRakaat[item.id], `Wrong rakaat count for ${item.id}: ${item.answer}`);
  assert(!("short" in item), `Unused property 'short' still present in ${item.id}`);
}

// Verify all 32 images + 82 audio clips exist and are non-empty
assert(fs.existsSync(path.join(ROOT, "assets/mascots/hero-kids.jpg")), "Missing hero-kids.jpg");
for (const mod of MODULES) {
  assert(fs.existsSync(path.join(ROOT, mod.cover)), `Missing cover: ${mod.cover}`);
  for (const it of mod.items) {
    const imgPath = path.join(ROOT, it.img);
    assert(fs.existsSync(imgPath) && fs.statSync(imgPath).size > 4000, `Missing/corrupt image: ${it.img}`);
    const learnMp3 = path.join(ROOT, `assets/audio/learn-${mod.id}-${it.id}.mp3`);
    assert(fs.existsSync(learnMp3) && fs.statSync(learnMp3).size > 2000, `Missing audio: learn-${mod.id}-${it.id}.mp3`);
    if (mod.id === "rakaat" || mod.id === "akhlak") {
      const playMp3 = path.join(ROOT, `assets/audio/play-${mod.id}-${it.id}.mp3`);
      assert(fs.existsSync(playMp3) && fs.statSync(playMp3).size > 2000, `Missing audio: play-${mod.id}-${it.id}.mp3`);
    }
    if (mod.id !== "rakaat") {
      const fbMp3 = path.join(ROOT, `assets/audio/fb-${mod.id}-${it.id}.mp3`);
      assert(fs.existsSync(fbMp3) && fs.statSync(fbMp3).size > 2000, `Missing audio: fb-${mod.id}-${it.id}.mp3`);
    }
  }
}
for (const shared of ["fb-rakaat-2", "fb-rakaat-3", "fb-rakaat-4", "intro-sholat", "intro-wudhu", "retry", "win-1", "win-2", "win-3", "win-wudhu"]) {
  const mp3 = path.join(ROOT, `assets/audio/${shared}.mp3`);
  assert(fs.existsSync(mp3) && fs.statSync(mp3).size > 2000, `Missing shared audio: ${shared}.mp3`);
}

// 2. Minimal DOM harness to test runtime behavior, stale drag race, and timer cleanup
class MiniEl {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.id = "";
    this.className = "";
    this.dataset = {};
    this.style = {};
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this.parentElement = null;
    this._innerHTML = "";
    this.textContent = "";
    this.offsetWidth = 100;
    this.classList = {
      add: (...c) => {
        const s = new Set(this.className.split(/\s+/).filter(Boolean));
        c.forEach((x) => s.add(x));
        this.className = [...s].join(" ");
      },
      remove: (...c) => {
        const s = new Set(this.className.split(/\s+/).filter(Boolean));
        c.forEach((x) => s.delete(x));
        this.className = [...s].join(" ");
      },
      contains: (x) => this.className.split(/\s+/).includes(x)
    };
  }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
    if (k === "id") this.id = String(v);
    if (k === "class") this.className = String(v);
    if (k.startsWith("data-")) {
      const camel = k.slice(5).replace(/-([a-z])/g, (_, l) => l.toUpperCase());
      this.dataset[camel] = String(v);
    }
  }
  getAttribute(k) { return this.attributes[k]; }
  addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  dispatch(ev, payload) {
    (this.listeners[ev] || []).slice().forEach((fn) => fn(Object.assign({ stopPropagation() {}, preventDefault() {}, target: this }, payload)));
  }
  click() { this.dispatch("click", {}); }
  getBoundingClientRect() { return { width: 200, height: 200, left: 0, top: 0 }; }
  cloneNode() { return new MiniEl(this.tagName); }
  appendChild(ch) { ch.parentElement = this; this.children.push(ch); return ch; }
  remove() {
    if (this.parentElement) {
      this.parentElement.children = this.parentElement.children.filter((c) => c !== this);
    }
  }
  focus() {}
  scrollIntoView() {}
  closest(sel) {
    let cur = this;
    while (cur) {
      if (matches(cur, sel)) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  set innerHTML(val) {
    this._innerHTML = String(val);
    this.children = parseHtml(this._innerHTML, this);
  }
  get innerHTML() { return this._innerHTML; }
  querySelectorAll(sel) {
    const out = [];
    const walk = (n) => {
      for (const ch of n.children) {
        if (matches(ch, sel)) out.push(ch);
        walk(ch);
      }
    };
    walk(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}

function matches(el, sel) {
  if (sel.startsWith("#")) return el.id === sel.slice(1);
  if (sel.startsWith(".")) {
    const parts = sel.slice(1).split(".");
    const cls = el.className.split(/\s+/);
    return parts.every((p) => cls.includes(p));
  }
  if (sel.startsWith("[") && sel.endsWith("]")) {
    const attr = sel.slice(1, -1);
    if (attr.startsWith("data-")) {
      const camel = attr.slice(5).replace(/-([a-z])/g, (_, l) => l.toUpperCase());
      return camel in el.dataset;
    }
    return attr in el.attributes;
  }
  return el.tagName.toLowerCase() === sel.toLowerCase();
}

function parseHtml(html, parent) {
  const els = [];
  const tagRe = /<(main|header|button|a|div|section|article|span|h1|h2|h3|p|footer|img)\b([^>]*)>/gi;
  let m;
  while ((m = tagRe.exec(html))) {
    const el = new MiniEl(m[1]);
    el.parentElement = parent;
    const attrRe = /([a-zA-Z0-9_-]+)\s*=\s*"([^"]*)"/g;
    let am;
    while ((am = attrRe.exec(m[2]))) el.setAttribute(am[1], am[2]);
    els.push(el);
  }
  return els;
}

const body = new MiniEl("body");
const docRoot = new MiniEl("html");
docRoot.innerHTML = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
body.children = docRoot.children;

const winListeners = {};
const storage = {};
let nextTimerId = 1;
const activeTimers = new Map();
let dropTargetUnderPointer = [];

// Deterministic Math.random so queue order in rakaat is reproducible:
// We keep standard shuffle deterministic by cycling a fixed seed
let seed = 7;
const fakeMath = Object.create(Math);
fakeMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

function FakeAudio(src) {
  const full = path.join(ROOT, src.replace(/\//g, path.sep));
  assert(fs.existsSync(full), `Runtime requested missing audio: ${src}`);
}
FakeAudio.prototype.play = () => Promise.resolve();
FakeAudio.prototype.pause = () => {};

const windowObj = {
  location: { hash: "#menu" },
  localStorage: {
    getItem: (k) => (k in storage ? storage[k] : null),
    setItem: (k, v) => { storage[k] = String(v); }
  },
  addEventListener(ev, fn) { (winListeners[ev] = winListeners[ev] || []).push(fn); },
  removeEventListener(ev, fn) {
    winListeners[ev] = (winListeners[ev] || []).filter((f) => f !== fn);
  },
  setTimeout(fn) {
    const id = nextTimerId++;
    activeTimers.set(id, fn);
    return id;
  },
  clearTimeout(id) { activeTimers.delete(id); }
};

function flushTimers() {
  const entries = [...activeTimers.entries()];
  activeTimers.clear();
  entries.forEach(([, fn]) => fn());
}

function setHash(h) {
  windowObj.location.hash = h;
  (winListeners.hashchange || []).slice().forEach((fn) => fn());
}

const ctx = {
  window: windowObj,
  Audio: FakeAudio,
  location: windowObj.location,
  localStorage: windowObj.localStorage,
  setTimeout: windowObj.setTimeout,
  clearTimeout: windowObj.clearTimeout,
  Date: { now: () => 0 },
  Math: fakeMath,
  Number, String, Boolean, Array, Set, JSON,
  document: {
    body,
    getElementById: (id) => body.querySelector("#" + id),
    elementsFromPoint: () => dropTargetUnderPointer
  }
};

vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/data.js"), "utf8"), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/app.js"), "utf8"), ctx);

const app = ctx.document.getElementById("app");

// Test A: Verify I'tidal onerror attribute contains no syntax-breaking unescaped quote
setHash("#sholat");
for (let i = 0; i < 4; i++) ctx.document.getElementById("nextLearnBtn").click();
assert(app.innerHTML.includes('alt="I\'tidal"'), "Expected I'tidal card");
assert(!app.innerHTML.includes("I'tidal'\""), "Broken single-quote in inline onerror handler");

// Test B: Regression test for Dzuhur != 3 Rakaat AND stale drag across round transitions
setHash("#rakaat/play");
let sawDzuhur = false;
for (let round = 0; round < 5; round++) {
  const current = rakaatMod.items.find((it) => app.innerHTML.includes(`<h3>${it.title}</h3>`));
  assert(current, "Could not find current Rakaat prayer card");
  const buckets = app.querySelectorAll(".bucket-btn");
  const bucket3 = buckets.find((b) => b.dataset.drop === "3");
  const rightBucket = buckets.find((b) => b.dataset.drop === String(current.answer));

  if (current.id === "dzuhur") {
    sawDzuhur = true;
    // Clicking 3 Rakaat on Dzuhur MUST be rejected (retry, NOT ok!)
    bucket3.click();
    assert.strictEqual(ctx.document.getElementById("feedbackBar").className, "feedback-bar retry", "Dzuhur must REJECT 3 Rakaat");
  }

  // Answer current round properly
  rightBucket.click();
  assert.strictEqual(ctx.document.getElementById("feedbackBar").className, "feedback-bar ok");

  // Simulate user starting a drag DURING the 1350ms locked transition window
  const lockedStageCard = ctx.document.getElementById("stageCard");
  lockedStageCard.dispatch("pointerdown", { button: 0, pointerId: 1, clientX: 10, clientY: 10 });
  (winListeners.pointermove || []).slice().forEach((fn) => fn({ pointerId: 1, clientX: 60, clientY: 60, preventDefault() {} }));

  // Advance timer to next round
  flushTimers();

  if (round < 4) {
    // Release finger over the NEW round's 3 Rakaat bucket — stale drag MUST NOT fire!
    const newBucket3 = app.querySelectorAll(".bucket-btn").find((b) => b.dataset.drop === "3");
    dropTargetUnderPointer = [newBucket3];
    (winListeners.pointerup || []).slice().forEach((fn) => fn({ type: "pointerup", pointerId: 1, clientX: 60, clientY: 60 }));
    assert.notStrictEqual(ctx.document.getElementById("feedbackBar").className, "feedback-bar ok", "Stale drag leaked into next round!");
  }
}
assert(sawDzuhur, "Dzuhur must appear in the 5-prayer queue");

// Test C: Stale timer cancelled when navigating back to #menu mid-transition
setHash("#akhlak/play");
const curAkhlak = MODULES.find((m) => m.id === "akhlak").items.find((it) => app.innerHTML.includes(`<h3>${it.title}</h3>`));
app.querySelectorAll(".bucket-btn").find((b) => b.dataset.drop === curAkhlak.answer).click();
assert(activeTimers.size === 1, "Expected pending round transition timer");
setHash("#menu");
assert.strictEqual(activeTimers.size, 0, "Pending timer must be cleared upon leaving Play screen");
flushTimers();
assert(app.innerHTML.includes("Pilih Topik Belajar"), "Home screen must not be overwritten by stale timer");

console.log("ALL REGRESSION & INTEGRITY TESTS PASSED!");
