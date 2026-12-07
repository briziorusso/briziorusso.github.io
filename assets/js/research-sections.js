(function () {
  "use strict";

  function expandLinkedSection() {
    var id;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch (error) {
      return;
    }

    var target = document.getElementById(id);
    var section = target && target.closest("details.research-section");
    if (!section) return;

    section.open = true;
    requestAnimationFrame(function () {
      target.scrollIntoView({ block: "start" });
    });
  }

  expandLinkedSection();
  window.addEventListener("hashchange", expandLinkedSection);
})();
