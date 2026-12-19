/* Keep stage tabs visible, but let guests read without the other header controls or floating contact button. */
(function () {
  "use strict";
  var header = document.querySelector(".guide-header");
  var nav = header && header.querySelector(".guide-stage-nav");
  var contact = document.getElementById("guide-contact-trigger");
  var root = document.documentElement;
  if (!header || !nav || !window.matchMedia) return;
  var compact = window.matchMedia("(max-width: 950px), (hover: none) and (pointer: coarse) and (max-width: 1200px)");
  var timer = 0;
  var distance = 0;
  var lastWidth = window.innerWidth;
  var lastY = Math.max(0, window.scrollY || 0);
  var touchStart = null;
  var keyboardMode = false;

  function show() {
    window.clearTimeout(timer);
    timer = 0;
    header.classList.remove("guide-scroll-compact");
    root.classList.remove("guide-scroll-active");
  }

  function measure() {
    if (!compact.matches) {
      distance = 0;
      show();
      return;
    }
    var gap = window.innerWidth <= 620 ? 4 : 5;
    // Both rectangles move together, so this also works while the header is translated.
    distance = Math.max(0, Math.round(nav.getBoundingClientRect().top - header.getBoundingClientRect().top - gap));
    header.style.setProperty("--guide-scroll-offset", distance + "px");
    if (window.scrollY <= distance + 8) show();
  }

  function modalOpen() {
    return root.classList.contains("guide-search-open") || root.classList.contains("guide-contact-open");
  }

  function collapse(y) {
    if (!compact.matches || distance <= 0 || y <= distance + 8 || modalOpen()) {
      show();
      return;
    }
    // Respect keyboard navigation without letting a lingering focus state after a tap disable touch scrolling.
    var focused = document.activeElement;
    if (keyboardMode && focused && (header.contains(focused) || (contact && contact.contains(focused)))) {
      show();
      return;
    }
    header.classList.add("guide-scroll-compact");
    root.classList.add("guide-scroll-active");
    window.clearTimeout(timer);
    timer = window.setTimeout(show, 650);
  }

  function scroll() {
    var y = Math.max(0, window.scrollY || 0);
    var moved = Math.abs(y - lastY);
    lastY = y;
    if (y <= distance + 8 || !compact.matches || modalOpen()) {
      show();
      return;
    }
    if (moved < 0.5 && !root.classList.contains("guide-scroll-active")) return;
    collapse(y);
  }

  function touchDown(event) {
    keyboardMode = false;
    if (event.touches.length === 1) {
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    } else {
      touchStart = null;
    }
  }

  function touchMove(event) {
    if (!touchStart || event.touches.length !== 1 || modalOpen()) return;
    var touch = event.touches[0];
    var dx = Math.abs(touch.clientX - touchStart.x);
    var dy = Math.abs(touch.clientY - touchStart.y);
    if (dy > 5 && dy > dx) collapse(Math.max(0, window.scrollY || 0));
  }

  function resize() {
    var width = window.innerWidth;
    // Mobile address bars resize the viewport height during scrolling. Don't reveal the controls on those events.
    if (Math.abs(width - lastWidth) > 1) {
      lastWidth = width;
      show();
    }
    measure();
  }

  measure();
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("touchstart", touchDown, { passive: true });
  document.addEventListener("touchmove", touchMove, { passive: true });
  document.addEventListener("touchend", function () { touchStart = null; }, { passive: true });
  document.addEventListener("touchcancel", function () { touchStart = null; }, { passive: true });
  document.addEventListener("pointerdown", function () { keyboardMode = false; }, { passive: true });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Tab") keyboardMode = true;
  });
  header.addEventListener("focusin", show);
  if (contact) contact.addEventListener("focusin", show);
  window.addEventListener("load", measure, { once: true });
  window.addEventListener("pageshow", function () { lastY = Math.max(0, window.scrollY || 0); show(); measure(); });
  if (typeof compact.addEventListener === "function") compact.addEventListener("change", function () { show(); measure(); });
  else if (typeof compact.addListener === "function") compact.addListener(function () { show(); measure(); });
  if (typeof ResizeObserver === "function") new ResizeObserver(measure).observe(header);
}());
