// ==UserScript==
// @name         RoofLink Notes - Linkify URLs
// @namespace    i57roof
// @version      1.2.3
// @description  Turn plain-text URLs into clickable links on RoofLink job notes
// @match        https://roof.link/*
// @match        https://www.roof.link/*
// @grant        none
// @homepageURL  https://github.com/i57daniel/TamperMonkey
// @updateURL    https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20Notes%20-%20Linkify%20URLs.user.js
// @downloadURL  https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20Notes%20-%20Linkify%20URLs.user.js
// ==/UserScript==

(() => {
  "use strict";

  const URL_RE = /\b((?:https?:\/\/|www\.)[^\s<>"']+)/gi;
  const TARGET_SELECTOR = ".sticky-table .create_element_text";
  const NOTES_PATH_RE = /^\/jobs\/[^/]+\/notes\/?$/;

  function isNotesPage() {
    return NOTES_PATH_RE.test(location.pathname);
  }

  function cleanUrl(raw) {
    const trailing = raw.match(/[),.;:!?]+$/)?.[0] || "";
    const text = trailing ? raw.slice(0, -trailing.length) : raw;
    const href = text.startsWith("www.") ? `https://${text}` : text;
    return { text, href, trailing };
  }

  function linkifyTextNode(textNode) {
    const text = textNode.nodeValue;
    URL_RE.lastIndex = 0;
    if (!URL_RE.test(text)) return;
    URL_RE.lastIndex = 0;

    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let match;

    while ((match = URL_RE.exec(text)) !== null) {
      const raw = match[0];
      const start = match.index;

      frag.append(document.createTextNode(text.slice(lastIndex, start)));

      const { text: linkText, href, trailing } = cleanUrl(raw);

      const a = document.createElement("a");
      a.href = href;
      a.textContent = linkText;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.style.color = "#0f62fe";
      a.style.textDecoration = "underline";

      frag.append(a);
      if (trailing) frag.append(document.createTextNode(trailing));

      lastIndex = start + raw.length;
    }

    frag.append(document.createTextNode(text.slice(lastIndex)));
    textNode.parentNode.replaceChild(frag, textNode);
  }

  function linkifyElement(el) {
    if (!el || el.dataset.urlLinkified === "1") return;

    URL_RE.lastIndex = 0;
    if (!URL_RE.test(el.textContent || "")) return;
    URL_RE.lastIndex = 0;

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest("a, textarea, input, button")) {
          return NodeFilter.FILTER_REJECT;
        }

        URL_RE.lastIndex = 0;
        return URL_RE.test(node.nodeValue)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach(linkifyTextNode);
    el.dataset.urlLinkified = "1";
  }

  function run(root = document) {
    if (!isNotesPage()) return;
    root.querySelectorAll?.(TARGET_SELECTOR).forEach(linkifyElement);
  }

  run();

  const observer = new MutationObserver(mutations => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue;

        if (node.matches?.(TARGET_SELECTOR)) {
          linkifyElement(node);
        } else {
          run(node);
        }
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  function handleRouteChange() {
    setTimeout(() => run(), 0);
  }

  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      handleRouteChange();
      return result;
    };
  }

  addEventListener("popstate", handleRouteChange);
})();
