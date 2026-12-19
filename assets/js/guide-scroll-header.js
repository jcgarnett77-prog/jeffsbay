/* Keep the three stage tabs visible while scrolling; restore the full header at rest. */
(function () {
  "use strict";
  var header = document.querySelector(".guide-header");
  var nav = header && header.querySelector(".guide-stage-nav");
  if (!header || !nav || !window.matchMedia) return;
  var compact = window.matchMedia("(max-width: 950px)");
  var timer = 0;
  var distance = 0;
  var lastY = Math.max(0, window.scrollY || 0);

  function show() {
    window.clearTimeout(timer);
    timer = 0;
    header.classList.remove("guide-scroll-compact");
    document.documentElement.classList.remove("guide-scroll-active");
  }

  function measure() {
    if (!compact.matches) {
      distance = 0;
      show();
      return;
    }
    var gap = window.innerWidth <= 620 ? 4 : 5;
    distance = Math.max(0, Math.round(nav.getBoundingClientRect().top - header.getBoundingClientRect().top - gap));
    header.style.setProperty("--guide-scroll-offset", distance + "px");
    if (window.scrollY <= distance + 8) show();
  }

  function scroll() {
    var y = Math.max(0, window.scrollY || 0);
    var moved = Math.abs(y - lastY);
    lastY = y;
    if (!compact.matches || distance <= 0 || y <= distance + 8 ||
        document.documentElement.classList.contains("guide-search-open") ||
        document.documentElement.classList.contains("guide-contact-open")) {
      show();
      return;
    }
    if (moved < 1 && !header.classList.contains("guide-scroll-compact")) return;
    // Never hide a navigation control someone is using with the keyboard.
    if (header.contains(document.activeElement) && document.activeElement.matches(":focus-visible")) {
      show();
      return;
    }
    header.classList.add("guide-scroll-compact");
    document.documentElement.classList.add("guide-scroll-active");
    window.clearTimeout(timer);
    timer = window.setTimeout(show, 480);
  }

  measure();
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", function () { show(); measure(); }, { passive: true });
  window.addEventListener("load", measure, { once: true });
  header.addEventListener("focusin", show);
  if (typeof ResizeObserver === "function") new ResizeObserver(measure).observe(header);
}());
