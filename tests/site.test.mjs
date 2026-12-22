import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const html = await readFile(new URL("index.html", root), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];

assert.ok(script, "index.html should contain an inline script");

class FakeClassList {
  constructor() {
    this.values = new Set();
  }
  add(...values) {
    values.forEach((value) => this.values.add(value));
  }
  remove(...values) {
    values.forEach((value) => this.values.delete(value));
  }
  toggle(value, force) {
    if (force === undefined ? !this.values.has(value) : force) {
      this.values.add(value);
    } else {
      this.values.delete(value);
    }
  }
  contains(value) {
    return this.values.has(value);
  }
}

class FakeElement {
  constructor() {
    this.value = "";
    this.textContent = "";
    this.className = "";
    this.dataset = {};
    this.listeners = {};
    this.children = [];
    this.options = [];
    this.attributes = {};
    this.classList = new FakeClassList();
    this.scrollTop = 0;
    this.scrollHeight = 0;
  }
  addEventListener(type, handler) {
    this.listeners[type] = handler;
  }
  append(...children) {
    this.children.push(...children);
  }
  replaceChildren(...children) {
    this.children = children;
    if (this.options !== undefined) this.options = children;
  }
  setAttribute(name, value) {
    this.attributes[name] = value;
  }
  removeAttribute(name) {
    delete this.attributes[name];
  }
  reset() {
    this.value = "";
  }
}

const createDom = () => {
  const elements = new Map();
  const get = (id) => {
    if (!elements.has(id)) elements.set(id, new FakeElement());
    return elements.get(id);
  };
  const navTools = ["basic", "unit", "tip", "percentage", "date", "finance", "advisor"];
  const navButtons = navTools.map((tool) => {
    const element = new FakeElement();
    element.dataset.tool = tool;
    return element;
  });
  const calculators = navTools.map((tool) => {
    const element = new FakeElement();
    element.id = tool;
    return element;
  });
  const quickActions = navTools.slice(0, -1).map((tool) => {
    const element = new FakeElement();
    element.dataset.openTool = tool;
    return element;
  });

  get("unit-category").value = "length";
  get("unit-from").value = "meters";
  get("unit-to").value = "kilometers";
  get("cash-flows").value = "-10000, 3000, 3500, 4500";
  get("discount-rate").value = "8";
  get("assistant-question").value = "open Finance Lab";

  const document = {
    getElementById: get,
    createElement: () => new FakeElement(),
    querySelectorAll(selector) {
      if (selector === ".nav-button") return navButtons;
      if (selector === ".calculator") return calculators;
      if (selector === "[data-open-tool]") return quickActions;
      return [];
    },
    querySelector(selector) {
      const match = selector.match(/data-tool="([^"]+)"/);
      return match ? navButtons.find((button) => button.dataset.tool === match[1]) : null;
    }
  };
  const localStorage = {
    getItem: () => null,
    setItem: () => {}
  };
  const window = { addEventListener: () => {} };
  const navigator = { serviceWorker: { register: () => {} } };
  const context = vm.createContext({
    document,
    localStorage,
    window,
    navigator,
    Intl,
    Date,
    Math,
    Number,
    String,
    JSON,
    Array,
    Map,
    Set,
    console,
    Error,
    Object,
    RegExp
  });
  vm.runInContext(script, context);
  return { get, navButtons, quickActions };
};

test("inline JavaScript parses", () => {
  assert.doesNotThrow(() => new vm.Script(script));
});

test("assistant chat navigates to Finance Lab", () => {
  const { get } = createDom();
  const form = get("assistant-form");
  form.listeners.submit({
    preventDefault() {},
    currentTarget: form
  });
  assert.equal(get("page-title").textContent, "Finance Lab");
});

test("quick action navigates to a calculator", () => {
  const { get, quickActions } = createDom();
  quickActions[0].listeners.click();
  assert.equal(get("page-title").textContent, "Basic arithmetic");
});

test("PWA and accessibility hooks are present", () => {
  assert.match(html, /<link rel="manifest" href="manifest\.json">/);
  assert.match(html, /<a class="skip-link" href="#main-content">/);
  assert.match(html, /aria-controls="finance"/);
  assert.match(html, /navigator\.serviceWorker\.register\("sw\.js"\)/);
});

test("PWA files are valid JSON and contain offline caching", async () => {
  const manifest = JSON.parse(await readFile(new URL("manifest.json", root), "utf8"));
  const worker = await readFile(new URL("sw.js", root), "utf8");
  assert.equal(manifest.name, "Smart Finance Lab");
  assert.match(worker, /caches\.open\(CACHE\)/);
  assert.match(worker, /caches\.match\(event\.request\)/);
});
