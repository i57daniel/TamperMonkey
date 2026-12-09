// ==UserScript==
// @name         RoofLink - Disable Search Autofill
// @namespace    https://i57roof.com/
// @version      1.0.4
// @description  Disables browser autofill suggestions for the RoofLink desktop search bar only.
// @match        https://roof.link/*
// @match        https://www.roof.link/*
// @match        https://app.roof.link/*
// @match        https://www.app.roof.link/*
// @run-at       document-start
// @grant        none
// @homepageURL  https://github.com/i57daniel/TamperMonkey
// @updateURL    https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Disable%20Search%20Autofill.user.js
// @downloadURL  https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Disable%20Search%20Autofill.user.js
// ==/UserScript==

(function () {
  "use strict";

  const SEARCH_SELECTOR = 'input#search-bar-desktop.bx--search-input[type="text"]';

  function disableAutofill(input) {
    if (!(input instanceof HTMLInputElement)) return false;

    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("data-lpignore", "true");
    input.setAttribute("data-form-type", "other");

    return true;
  }

  function run(root = document) {
    const inputs = root.querySelectorAll
      ? root.querySelectorAll(SEARCH_SELECTOR)
      : [];

    for (const input of inputs) {
      disableAutofill(input);
    }
  }

  function startObserver() {
    if (!document.documentElement) return;

    run(document);

    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof Element)) continue;

          if (node.matches?.(SEARCH_SELECTOR)) {
            disableAutofill(node);
          } else {
            run(node);
          }
        }
      }
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  if (document.documentElement) {
    startObserver();
  } else {
    new MutationObserver((_, observer) => {
      if (!document.documentElement) return;
      observer.disconnect();
      startObserver();
    }).observe(document, { childList: true, subtree: true });
  }
})();
