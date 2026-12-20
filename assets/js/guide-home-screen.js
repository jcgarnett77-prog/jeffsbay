/* Install or save the guest guide without interrupting the browsing experience. */
(function () {
  "use strict";
  var trigger = document.getElementById("guide-save-home-trigger");
  var dialog = document.getElementById("guide-save-home-dialog");
  var close = document.getElementById("guide-save-home-close");
  if (!trigger || !dialog || !close || typeof dialog.showModal !== "function") return;
  var ua = navigator.userAgent || "";
  var ipad = /iPad/i.test(ua) || (/Mac/i.test(navigator.platform || "") && (navigator.maxTouchPoints || 0) > 1);
  var appleMobile = /iPhone|iPod/i.test(ua) || ipad;
  var android = /Android/i.test(ua);
  // Hide the action when the guide is already running as an installed web app.
  function isInstalled() {
    return navigator.standalone === true ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  }
  if ((!appleMobile && !android) || isInstalled()) return;
  var pendingInstall = null;
  var root = document.documentElement;
  var appleSteps = document.getElementById("guide-save-home-apple");
  var androidSteps = document.getElementById("guide-save-home-android");
  appleSteps.hidden = !appleMobile;
  document.getElementById("guide-save-home-ipad").hidden = !ipad;
  document.getElementById("guide-save-home-iphone").hidden = !appleMobile || ipad;
  androidSteps.hidden = !android;
  trigger.hidden = false;

  window.addEventListener("beforeinstallprompt", function (event) {
    // Only suppress the automatic banner for this optional, guest-initiated action.
    if (!android || isInstalled()) return;
    event.preventDefault();
    pendingInstall = event;
  });

  window.addEventListener("appinstalled", function () {
    pendingInstall = null;
    trigger.hidden = true;
  });

  function instructions() {
    if (dialog.open) return;
    dialog.showModal();
    root.classList.add("guide-search-open");
    close.focus();
  }

  trigger.addEventListener("click", function () {
    if (android && pendingInstall) {
      var install = pendingInstall;
      pendingInstall = null;
      try {
        // The native browser prompt must be called directly from this click.
        var promptResult = install.prompt();
        Promise.resolve(promptResult).then(function (choice) {
          return choice && choice.outcome ? choice : install.userChoice;
        }).then(function (choice) {
          if (choice && choice.outcome === "accepted") trigger.hidden = true;
        }).catch(instructions);
      } catch (error) { instructions(); }
    } else {
      instructions();
    }
  });

  var copy = document.getElementById("guide-save-copy-link");
  var copyStatus = document.getElementById("guide-save-copy-status");
  var copyUrl = document.getElementById("guide-save-copy-url");
  function manualCopy() {
    copyUrl.hidden = false;
    copyUrl.focus();
    copyUrl.select();
    copyStatus.textContent = "Copy this link, then paste it into Safari.";
  }
  if (copy && copyStatus && copyUrl) copy.addEventListener("click", function () {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return manualCopy();
    navigator.clipboard.writeText(copyUrl.value).then(function () {
      copyUrl.hidden = true;
      copyStatus.textContent = "Copied. Open Safari and paste the link.";
    }).catch(manualCopy);
  });

  close.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", function () {
    root.classList.remove("guide-search-open");
    if (!trigger.hidden) trigger.focus({ preventScroll: true });
  });
}());
