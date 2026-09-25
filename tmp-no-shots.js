// tmp-no-shots.js – patch playwright page.screenshot to no-op
const Module = require("module");
const origResolve = Module._resolveFilename;
const patched = new Set();

Module._resolveFilename = function(request, parent, isMain, options) {
  const resolved = origResolve.call(this, request, parent, isMain, options);
  return resolved;
};

// Patch after playwright is loaded: intercept require and wrap chromium.launch
const origLoad = Module._load;
Module._load = function(request, parent, isMain) {
  const mod = origLoad.call(this, request, parent, isMain);
  if (request === "playwright" || (typeof request === "string" && request.includes("playwright"))) {
    if (mod && mod.chromium && !patched.has(mod)) {
      patched.add(mod);
      const origLaunch = mod.chromium.launch.bind(mod.chromium);
      mod.chromium.launch = async function(...args) {
        const browser = await origLaunch(...args);
        const origNewPage = browser.newPage.bind(browser);
        browser.newPage = async function(...a) {
          const page = await origNewPage(...a);
          page.screenshot = async () => Buffer.from("");
          return page;
        };
        // Also patch existing contexts
        const origNewContext = browser.newContext.bind(browser);
        browser.newContext = async function(...a) {
          const ctx = await origNewContext(...a);
          const origCtxNewPage = ctx.newPage.bind(ctx);
          ctx.newPage = async function(...pa) {
            const page = await origCtxNewPage(...pa);
            page.screenshot = async () => Buffer.from("");
            return page;
          };
          return ctx;
        };
        return browser;
      };
    }
  }
  return mod;
};
