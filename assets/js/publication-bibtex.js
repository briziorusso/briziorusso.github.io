(function () {
  "use strict";

  document.querySelectorAll("a[data-bibtex-panel]").forEach(function (link) {
    var panel = document.getElementById(link.dataset.bibtexPanel);
    if (!panel) return;

    var url = link.href;
    var entry = panel.querySelector("code");
    var copy = panel.querySelector(".publication-bibtex__copy");
    var status = panel.querySelector(".publication-bibtex__status");
    var bibtex = null;
    var request = null;
    var feedbackTimer;

    // Keep a working download link when JavaScript is unavailable.
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = link.id;
    toggle.className = link.className;
    toggle.innerHTML = link.innerHTML;
    toggle.setAttribute("aria-label", link.getAttribute("aria-label"));
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", panel.id);
    link.replaceWith(toggle);

    function loadEntry() {
      if (bibtex !== null || request) return;

      panel.setAttribute("aria-busy", "true");
      status.textContent = "Loading BibTeX…";
      request = fetch(url)
        .then(function (response) {
          if (!response.ok) throw new Error("BibTeX request failed");
          return response.text();
        })
        .then(function (text) {
          if (!text.trim()) throw new Error("BibTeX entry is empty");
          bibtex = text;
          entry.textContent = text;
          copy.disabled = false;
          status.textContent = "";
        })
        .catch(function () {
          status.textContent = "Could not load the entry. Download it or reopen to retry.";
        })
        .finally(function () {
          panel.removeAttribute("aria-busy");
          request = null;
        });
    }

    function closePanel() {
      panel.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(expanded));
      panel.hidden = !expanded;
      if (expanded) loadEntry();
    });

    panel.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        toggle.focus();
      }
    });

    copy.addEventListener("click", async function () {
      if (bibtex === null) return;
      clearTimeout(feedbackTimer);

      try {
        if (!navigator.clipboard) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(bibtex);
        status.textContent = "Copied!";
        feedbackTimer = setTimeout(function () {
          status.textContent = "";
        }, 2500);
      } catch (error) {
        // Leave the entry selected if browser permissions prevent copying.
        var selection = window.getSelection();
        var range = document.createRange();
        range.selectNodeContents(entry);
        entry.parentElement.focus();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Press Ctrl+C (or ⌘C) to copy the selected entry.";
      }
    });
  });
})();
