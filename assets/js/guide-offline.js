/* Register the offline guide without adding a separate app or changing public pages. */
(function () {
  "use strict";
  var banner = document.getElementById("guide-offline-banner");
  var registration;
  var preparation;
  function connectionChanged() {
    if (banner) banner.hidden = navigator.onLine !== false;
  }
  connectionChanged();
  window.addEventListener("offline", connectionChanged);
  window.addEventListener("online", connectionChanged);
  if (!("serviceWorker" in navigator) || !("caches" in window)) return;
  function queryStatus(worker) {
    return new Promise(function (resolve) {
      var channel = new MessageChannel();
      var timer = setTimeout(function () {
        channel.port1.close(); resolve(false);
      }, 15000);
      channel.port1.onmessage = function (event) {
        clearTimeout(timer);
        channel.port1.close();
        resolve(!!event.data && event.data.ready === true);
      };
      try { worker.postMessage({ type: "JB_GUIDE_OFFLINE_STATUS" }, [channel.port2]); }
      catch (_) { clearTimeout(timer); channel.port1.close(); resolve(false); }
    });
  }
  function verifyReady() {
    if (preparation) return preparation;
    preparation = (async function () {
      try {
        registration = await navigator.serviceWorker.register("/guide/sw.js", {
          scope: "/guide/", updateViaCache: "none"
        }).catch(function () { return navigator.serviceWorker.getRegistration("/guide/"); });
        if (!registration) return;
        var worker = registration.active;
        if (!worker) {
          worker = (await Promise.race([
            navigator.serviceWorker.ready,
            new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 25000); })
          ]))?.active;
        }
        // Keep the cache verification and repair process silent.
        if (worker) await queryStatus(worker);
      } catch (_) { /* Offline setup will retry when connectivity returns. */ }
    })().finally(function () { preparation = null; });
    return preparation;
  }
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (preparation) preparation.then(verifyReady); else verifyReady();
  });
  window.addEventListener("online", function () {
    if (registration) registration.update().catch(function () {});
    verifyReady();
  });
  verifyReady();
}());
