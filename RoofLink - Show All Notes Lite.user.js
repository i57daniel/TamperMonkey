// ==UserScript==
// @name         RoofLink - Show All Notes Lite
// @namespace    https://i57roof.com/
// @version      1.0.1
// @description  Requests up to 1000 RoofLink job notes at once.
// @match        https://roof.link/*
// @match        https://www.roof.link/*
// @run-at       document-start
// @grant        none
// @homepageURL  https://github.com/i57daniel/TamperMonkey
// @updateURL    https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Show%20All%20Notes%20Lite.user.js
// @downloadURL  https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Show%20All%20Notes%20Lite.user.js
// ==/UserScript==

(() => {
  "use strict";

  const keys = "limit,pageSize,page_size,perPage,per_page,itemsPerPage,items_per_page,size,take,rows,count,first,page[limit]".split(",");

  function fix(url) {
    try {
      const u = new URL(url, location.href);
      if (!/^\/jobs\/\d+(\/|$)/.test(location.pathname) || !/notes?/i.test(u.pathname + u.search)) return url;
      let changed = false;
      keys.forEach((key) => {
        if (u.searchParams.has(key)) {
          u.searchParams.set(key, "1000");
          changed = true;
        }
      });
      return changed ? u.href : url;
    } catch (e) {
      return url;
    }
  }

  const fetch_ = fetch;
  fetch = (input, init) =>
    fetch_(typeof input === "string" ? fix(input) : input instanceof Request ? new Request(fix(input.url), input) : input, init);

  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    arguments[1] = fix(url);
    return open.apply(this, arguments);
  };
})();
