/* Display the welcome once in each browser, without interrupting repeat visits. */
(function () {
  "use strict";
  var dialog = document.getElementById("guide-welcome-dialog");
  var start = document.getElementById("guide-welcome-start");
  var close = document.getElementById("guide-welcome-close");
  if (!dialog || !start || !close || typeof dialog.showModal !== "function") return;
  // Respect links to specific content and guests opening an installed guide.
  if (window.location.hash || navigator.standalone === true ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)) return;
  var key = "jeffsbay_guide_welcome_seen";
  var storage;
  // If durable storage is unavailable, fall back to the current browser session.
  try {
    storage = window.localStorage;
    if (storage.getItem(key)) return;
    storage.setItem(key, "1");
  } catch (error) {
    try {
      storage = window.sessionStorage;
      if (storage.getItem(key)) return;
      storage.setItem(key, "1");
    } catch (error) { return; }
  }
  var root = document.documentElement;
  start.addEventListener("click", function () { dialog.close(); });
  close.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", function () {
    root.classList.remove("guide-welcome-open");
    var heading = document.querySelector("#guide-main h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({preventScroll:true});
    }
  });
  dialog.showModal();
  root.classList.add("guide-welcome-open");
}());
