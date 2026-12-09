// ==UserScript==
// @name         ROOF.link - Hard Lock Header Name + Address Title
// @namespace    http://tampermonkey.net/
// @version      5.1.1
// @description  Locks tab title to "<customer heading> - <address heading>" and survives SPA navigation
// @match        https://roof.link/*
// @match        https://www.roof.link/*
// @run-at       document-start
// @grant        none
// @homepageURL  https://github.com/i57daniel/TamperMonkey
// @updateURL    https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/ROOF.link%20-%20Hard%20Lock%20Header%20Name%20%2B%20Address%20Title.user.js
// @downloadURL  https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/ROOF.link%20-%20Hard%20Lock%20Header%20Name%20%2B%20Address%20Title.user.js
// ==/UserScript==

(() => {
  'use strict';

  const JOB_PATH_RE = /^\/jobs\/\d+(\/|$)/i;
  const BLOCK_TITLE_RE = /^(you have new notes\.?|\.\.\.|tools)$/i;

  let lockedTitle = '';
  let lastUrl = location.href;

  const realTitle = Object.getOwnPropertyDescriptor(Document.prototype, 'title');

  Object.defineProperty(document, 'title', {
    configurable: true,
    get() {
      return lockedTitle || realTitle.get.call(document);
    },
    set(v) {
      const t = (v ?? '').toString().trim();
      if (!t || BLOCK_TITLE_RE.test(t)) return;

      if (lockedTitle && JOB_PATH_RE.test(location.pathname)) {
        realTitle.set.call(document, lockedTitle);
        return;
      }

      const boot = t.includes('|') ? t.split('|').pop().trim() : t;
      if (boot && !BLOCK_TITLE_RE.test(boot)) {
        realTitle.set.call(document, boot);
      }
    }
  });

  function clean(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function getNameAndAddressFromHeader() {
    const mapsLink = document.querySelector(
      'a[href^="https://www.google.com/maps/dir/?api=1&destination="]'
    );

    if (!mapsLink) return { name: '', address: '' };

    let container = mapsLink;

    for (let i = 0; i < 5 && container.parentElement; i++) {
      container = container.parentElement;
    }

    const lines = (container.innerText || '')
      .split('\n')
      .map(clean)
      .filter(Boolean)
      .filter(l => !/^copy job$/i.test(l))
      .filter(l => !/^directions$/i.test(l));

    const name = lines[0] || '';
    const address = lines[1] || '';

    if (!name || !address) return { name: '', address: '' };
    if (BLOCK_TITLE_RE.test(name) || BLOCK_TITLE_RE.test(address)) return { name: '', address: '' };

    return { name, address };
  }

  function computeAndLockTitle() {
    if (!JOB_PATH_RE.test(location.pathname)) return;

    const { name, address } = getNameAndAddressFromHeader();
    if (!name || !address) return;

    const full = `${name} - ${address}`;

    if (full !== lockedTitle) {
      lockedTitle = full;
      realTitle.set.call(document, lockedTitle);
    }
  }

  function handleUrlChange() {
    if (location.href === lastUrl) return;

    lastUrl = location.href;
    lockedTitle = '';

    // Let the new page render before grabbing the header
    setTimeout(computeAndLockTitle, 250);
    setTimeout(computeAndLockTitle, 750);
    setTimeout(computeAndLockTitle, 1500);
  }

  setInterval(() => {
    handleUrlChange();
    computeAndLockTitle();
  }, 300);

})();