// ==UserScript==
// @name         RoofLink - Usage Receipt Link
// @namespace    i57roof.com
// @version      1.1.3 
// @description  Adds a Link action beside Undo and Edit for completed Usage Receipt steps.
// @match        https://roof.link/*
// @match        https://*.roof.link/*
// @run-at       document-idle
// @grant        none
// @homepageURL  https://github.com/i57daniel/TamperMonkey
// @updateURL    https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Usage%20Receipt%20Link.user.js
// @downloadURL  https://raw.githubusercontent.com/i57daniel/TamperMonkey/main/RoofLink%20-%20Usage%20Receipt%20Link.user.js
// ==/UserScript==

(() => {
    'use strict';

    const undoSelector = 'a[href^="/api/jobs/"][href*="/custom_step_undo/"]';
    const linkRowSelector = '[data-i57-usage-receipt-link-row]';
    const stepName = /^generate_(?:[a-z0-9]+_)*usage_receipt$/i;

    const openReceiptHash = '#i57-open-usage-receipt';
    const receiptFolderId = '1POksDeSfqEzaGihQj11pk8uopuZLRo3g';
    const createdNote = /\bUsage\s+Receipt\s+created\b/i;
    const sheetUrl = /https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?=\/|[?#\s]|$)/;

    function openReceiptFromNotes(jobId) {
        const noteSelector = '.create_element_text';
        let fallbackTimer;

        function findReceipt() {
            for (const note of document.querySelectorAll(noteSelector)) {
                const text = note.textContent;
                const marker = createdNote.exec(text);
                if (!marker) {
                    continue;
                }

                const followingText = text.slice(marker.index + marker[0].length);
                const hrefs = Array.from(note.querySelectorAll('a[href]'), link => link.href);
                const sheet = sheetUrl.exec(followingText) ||
                    hrefs.map(href => sheetUrl.exec(href)).find(Boolean);
                if (sheet) {
                    observer.disconnect();
                    clearTimeout(fallbackTimer);
                    location.replace(`https://docs.google.com/spreadsheets/d/${sheet[1]}/edit`);
                    return true;
                }
            }
            return false;
        }

        const observer = new MutationObserver(findReceipt);
        if (findReceipt()) {
            return;
        }

        observer.observe(document.body, { subtree: true, childList: true, characterData: true });
        fallbackTimer = setTimeout(() => {
            if (findReceipt()) {
                return;
            }

            observer.disconnect();
            location.replace(`https://drive.google.com/drive/search?q=${jobId}%20parent:${receiptFolderId}%20type:spreadsheet`);
        }, 4000);
    }

    function addReceiptLinks() {
        const activeLinks = new Set();

        for (const undo of document.querySelectorAll(undoSelector)) {
            const url = new URL(undo.href);
            const job = /^\/api\/jobs\/(\d+)\/custom_step_undo\/$/.exec(url.pathname);

            if (!job || !stepName.test(url.searchParams.get('step_name') || '') ||
                undo.textContent.trim() !== 'Undo') {
                continue;
            }

            const undoContainer = undo.parentElement;
            const undoWrapper = undoContainer.parentElement;
            const undoRow = undoWrapper.parentElement;
            if (!undoContainer.matches('.list_element_container') ||
                !undoWrapper.matches('.list_element_wrapper') ||
                !undoRow.matches('.list_element_container')) {
                continue;
            }

            let linkRow = undoRow.previousElementSibling;
            if (!linkRow?.matches(linkRowSelector)) {
                linkRow = undoRow.cloneNode(false);
                linkRow.dataset.i57UsageReceiptLinkRow = '';
                const linkWrapper = undoWrapper.cloneNode(false);
                const linkContainer = undoContainer.cloneNode(false);
                const link = undo.cloneNode(true);
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                const label = link.firstElementChild;
                (label.lastElementChild || label).textContent = 'Link';

                linkContainer.append(link);
                linkWrapper.append(linkContainer);
                linkRow.append(linkWrapper);
                undoRow.before(linkRow);
            }

            const link = linkRow.querySelector('a');
            const destination = new URL(`/jobs/${job[1]}/notes${openReceiptHash}`, url.origin).href;
            if (link.href !== destination) {
                link.href = destination;
            }
            activeLinks.add(linkRow);
        }

        for (const linkRow of document.querySelectorAll(linkRowSelector)) {
            if (!activeLinks.has(linkRow)) {
                linkRow.remove();
            }
        }
    }

    const notesJob = /^\/jobs\/(\d+)\/notes\/?$/.exec(location.pathname);
    if (notesJob && location.hash === openReceiptHash) {
        openReceiptFromNotes(notesJob[1]);
        return;
    }

    let scheduled = false;
    const observer = new MutationObserver(() => {
        if (!scheduled) {
            scheduled = true;
            requestAnimationFrame(() => {
                scheduled = false;
                addReceiptLinks();
            });
        }
    });
    observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['href'],
    });
    addReceiptLinks();
})();
