import templateHtml from "./index.html";
import styles from "./style.css";
import { setPublicPath } from "./helpers/setPublicPath.js";
import { makeAbsoluteUrl } from "./helpers/makeAbsoluteUrl.js";
import { removeEventListeners } from "./main.js";

let templateString = null;
let cachedAppModule = null;
let loadingAppModulePromise = null;

const ABSOLUTE_URL_PATTERN = /^(?:[a-z]+:|\/\/|data:|blob:|#)/i;

let publicPath = new URL("./", import.meta.url).href;
setPublicPath(publicPath);

function ensureApp() {
  if (cachedAppModule) {
    return Promise.resolve(cachedAppModule);
  }

  if (!loadingAppModulePromise) {
    loadingAppModulePromise = import("./main.js").then((module) => {
      cachedAppModule = module;
      return module;
    });
  }

  return loadingAppModulePromise;
}

function getTemplateFragment(root) {
  if (templateString === null) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(templateHtml, "text/html");
    const rootEl = doc.querySelector(root);
    if (!rootEl) {
      throw new Error(`Unable to locate ${root} in in index.html template`);
    }

    templateString = rootEl.outerHTML;
  }

  const template = document.createElement("template");
  template.innerHTML = templateString;
  return template.content.cloneNode(true);
}

export async function unmount(root) {
  const target =
    typeof root === "string"
      ? document.querySelector(root)
      : root instanceof Element
        ? root
        : null;

  if (!target) {
    throw new Error("no root present to unmount!");
  }

  const appModule = await ensureApp();
  if (appModule && typeof appModule.stopLoop === "function") {
    appModule.stopLoop({ root: target });
  }

  removeEventListeners({ root: target });
  target.remove();

  return;
}

export async function mount({ container, root } = {}) {
  if (!container) {
    throw new Error("mount() requires an { element } to attach to");
  }

  const modulePromise = ensureApp();

  const fragment = getTemplateFragment(root);
  const rootEl = fragment.querySelector(root);

  if (!rootEl) {
    throw new Error(`Root ${root} should be present in the DOM`);
  }

  const style = document.createElement("style");
  style.textContent = rewriteCssAssetReferences(styles);
  rootEl.appendChild(style);

  rewriteAssetReferences(fragment);

  container.style.backgroundColor = getComputedStyle(rootEl).backgroundColor;

  container.replaceChildren(fragment);

  const appModule = await modulePromise;
  if (appModule) {
    if (typeof appModule.removeEventListeners === "function") {
      appModule.removeEventListeners();
    }

    const projectScopeRoot =
      container.closest("[data-project-id]") || container;

    if (typeof appModule.startMeUp === "function") {
      appModule.startMeUp({ root: rootEl, scopeRoot: projectScopeRoot });
    } else if (typeof appModule.setSlideRoot === "function") {
      appModule.setSlideRoot(rootEl, { scopeRoot: projectScopeRoot });
    } else if (typeof appModule.startLoop === "function") {
      appModule.startLoop();
    }

    if (typeof appModule.addEventListeners === "function") {
      appModule.addEventListeners();
    }
  }

  return;
}

function rewriteAssetReferences(root) {
  if (!root) {
    return;
  }

  const mappings = [
    { selector: "img[src]", attribute: "src" },
  ];

  mappings.forEach(({ selector, attribute }) => {
    const elements = root.querySelectorAll(selector);
    elements.forEach((element) => {
      const current = element.getAttribute(attribute);
      if (!current) {
        return;
      }

      if (ABSOLUTE_URL_PATTERN.test(current)) {
        return;
      }

      const nextValue = makeAbsoluteUrl(current);
      if (nextValue !== current) {
        element.setAttribute(attribute, nextValue);
      }
    });
  });
}

function rewriteCssAssetReferences(cssText) {
  if (!cssText) {
    return cssText;
  }

  const URL_PATTERN = /url\(([^)]+)\)/gi;

  return cssText.replace(URL_PATTERN, (match, rawUrl) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return match;
    }

    const hasQuote = trimmed.startsWith("\"") || trimmed.startsWith("'");
    const quote = hasQuote ? trimmed[0] : "";
    const unquoted = hasQuote ? trimmed.slice(1, -1) : trimmed;

    if (!unquoted || ABSOLUTE_URL_PATTERN.test(unquoted)) {
      return match;
    }

    if (/^var\(/i.test(unquoted)) {
      return match;
    }

    const normalizedPath = unquoted.startsWith("/") ? unquoted.slice(1) : unquoted;

    const absoluteUrl = makeAbsoluteUrl(normalizedPath);

    return `url(${quote}${absoluteUrl}${quote})`;
  });
}
