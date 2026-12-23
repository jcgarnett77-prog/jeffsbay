/* Search the guest guide's current published content, across all three stages. */
(function () {
  "use strict";
  var trigger = document.getElementById("guide-search-trigger");
  var dialog = document.getElementById("guide-search-dialog");
  var input = document.getElementById("guide-search-input");
  var status = document.getElementById("guide-search-status");
  var results = document.getElementById("guide-search-results");
  if (!trigger || !dialog || !input || !status || !results || typeof dialog.showModal !== "function" || typeof fetch !== "function") return;

  var stages = [
    { path: "/guide/", label: "Before arrival" },
    { path: "/guide/house/", label: "During your stay" },
    { path: "/guide/explore/", label: "During your stay · Local guide", local: true },
    { path: "/guide/departure/", label: "Before departure" }
  ];
  var aliases = {
    wifi: "wi-fi wifi wireless internet broadband password network connection",
    heating: "radiator thermostat temperature tado central heating",
    ev: "electric vehicle car charger charging connector tesla",
    garage: "garage remote fob door opener",
    recycling: "bins rubbish refuse trash garbage recycling waste bin collections",
    coffee: "coffee espresso beans sage barista",
    technology: "television tv smart tv xbox sonos speaker streaming netflix",
    laundry: "washing machine dryer tumble dryer washing clothes",
    damage: "damage breakage broken accidents",
    guests: "extra additional guests visitors occupancy",
    dogs: "dogs pets dog friendly",
    food: "restaurants pubs eating out dinner lunch takeaway food fish chips",
    "more-food": "restaurants pubs eating out dinner lunch",
    takeaways: "takeaway takeaways delivery fish chips pizza chinese indian kebab",
    beach: "beach sea tide tides swimming surf safety dog walks",
    activities: "rainy day indoor outdoor activities sport attractions",
    shopping: "supermarket groceries food shops butcher",
    "check-in": "arrival checkin access checking in parking car address directions postcode travel navigate maps route satnav",
    packing: "packing what to bring essentials",
    linen: "hair dryer hairdryer beds towels bedding pillows",
    checkout: "checkout check out leaving departure leave keys",
    "extend-stay": "extend extension extra night additional night stay longer availability extend holiday booking extra days one more night",
    feedback: "review reviews guest book feedback google",
    checklist: "share guide before setting off arrival checklist",
    motorists: "petrol fuel garage mechanics public charging",
    transport: "buses bus train taxi rail station"
  };
  var entries = [];
  var cache = new Map();
  var loading = null;
  var loaded = false;
  var unavailable = 0;

  function tidy(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function normalize(text) {
    return tidy((text || "").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\bwi[\s-]*fi\b/g, "wifi")
      .replace(/\bcheck[\s-]+(in|out)\b/g, "check$1")
      .replace(/\bhair[\s-]*dryer\b/g, "hairdryer")
      .replace(/\bwhats[\s-]*app\b/g, "whatsapp")
      .replace(/[^\p{L}\p{N}]+/gu, " "));
  }
  function readableText(node) {
    var clone = node.cloneNode(true);
    clone.querySelectorAll("script, style, noscript, button, input, [hidden]").forEach(function (el) { el.remove(); });
    clone.querySelectorAll("br").forEach(function (el) { el.replaceWith(clone.ownerDocument.createTextNode(" ")); });
    clone.querySelectorAll("p, li, h2, h3, h4, address, summary, div, ol, ul").forEach(function (el) {
      el.appendChild(clone.ownerDocument.createTextNode(" "));
    });
    return tidy(clone.textContent);
  }
  function makeEntry(stage, node, title, body, parent) {
    if (!node.id || !title) return;
    var raw = readableText(body);
    entries.push({
      url: stage.path + "#" + encodeURIComponent(node.id),
      stage: stage.label,
      title: title,
      parent: parent || "",
      body: raw,
      nt: normalize(title),
      nb: normalize(raw),
      na: normalize(aliases[node.id] || "")
    });
  }
  function indexStage(stage, doc) {
    var main = doc.querySelector("#guide-main");
    if (!main) throw new Error("Guide content unavailable");
    main.querySelectorAll(stage.local ? "section[id]" : ".guide-block[id]").forEach(function (section) {
      var h2 = section.querySelector("h2");
      if (!h2) return;
      var title = tidy(h2.textContent);
      var copy = section.cloneNode(true);
      copy.querySelectorAll("details, h2").forEach(function (el) { el.remove(); });
      makeEntry(stage, section, title, copy, "");
      section.querySelectorAll("details[id]").forEach(function (details) {
        var summary = details.querySelector("summary");
        if (!summary) return;
        makeEntry(stage, details, tidy(summary.textContent), details.querySelector(".guide-detail") || details, title);
      });
    });
  }
  function currentPath() {
    var path = location.pathname.replace(/index\.html$/, "");
    if (path === "/guide/arrival/") path = "/guide/";
    return path.endsWith("/") ? path : path + "/";
  }
  function loadIndex() {
    if (loading) return loading;
    if (loaded && !unavailable) return Promise.resolve();
    loaded = false;
    unavailable = 0;
    status.textContent = "Loading guide…";
    var path = currentPath();
    loading = Promise.allSettled(stages.map(function (stage) {
      if (cache.has(stage.path)) return Promise.resolve(cache.get(stage.path));
      var docPromise = stage.path === path ? Promise.resolve(document) :
        fetch(stage.path, { credentials: "same-origin" }).then(function (response) {
          if (!response.ok) throw new Error("Guide unavailable");
          return response.text();
        }).then(function (html) { return new DOMParser().parseFromString(html, "text/html"); });
      return docPromise.then(function (doc) {
        if (!doc.querySelector(stage.local ? "#guide-main section[id]" : "#guide-main .guide-block[id]")) throw new Error("Guide unavailable");
        cache.set(stage.path, doc);
        return doc;
      });
    })).then(function (outcomes) {
      entries = [];
      outcomes.forEach(function (outcome, i) {
        if (outcome.status === "fulfilled") indexStage(stages[i], outcome.value);
        else unavailable++;
      });
      loading = null;
      loaded = true;
      render();
    }).catch(function () {
      loading = null;
      loaded = true;
      unavailable = stages.length;
      render();
    });
    return loading;
  }

  function hasTerm(haystack, term) {
    if (!haystack) return false;
    if (term.length <= 2) return (" " + haystack + " ").includes(" " + term + " ");
    return haystack.includes(term);
  }
  function rank(entry, query, terms) {
    if (!terms.every(function (term) {
      return hasTerm(entry.nt, term) || hasTerm(entry.nb, term) || hasTerm(entry.na, term);
    })) return 0;
    var score = 1;
    if (entry.nt === query) score += 100;
    else if (hasTerm(entry.nt, query)) score += 65;
    if (hasTerm(entry.na, query)) score += 22;
    if (hasTerm(entry.nb, query)) score += 12;
    terms.forEach(function (term) {
      if (hasTerm(entry.nt, term)) score += 18;
      else if (hasTerm(entry.na, term)) score += 6;
      else if (hasTerm(entry.nb, term)) score += 2;
    });
    return score;
  }
  function excerpt(entry, terms) {
    var text = entry.body;
    if (!text) return "";
    var lower = text.toLowerCase();
    var matches = terms.map(function (term) { return lower.indexOf(term); }).filter(function (n) { return n >= 0; });
    var hit = matches.length ? Math.min.apply(null, matches) : 0;
    var start = Math.max(0, hit - 30);
    if (start > 0) { var space = text.indexOf(" ", start); if (space !== -1 && space < hit) start = space + 1; }
    var stop = Math.min(text.length, start + 142);
    if (stop < text.length) { var cut = text.lastIndexOf(" ", stop); if (cut > start + 85) stop = cut; }
    return (start > 0 ? "…" : "") + text.slice(start, stop) + (stop < text.length ? "…" : "");
  }
  function render() {
    results.replaceChildren();
    results.hidden = true;
    var query = normalize(input.value);
    if (query.length < 2) {
      status.textContent = loading ? "Loading guide…" : "Find information across all three stages.";
      return;
    }
    if (!loaded) { status.textContent = "Searching the guide…"; return; }
    var stopWords = new Set(["where", "is", "the", "a", "an", "are", "at", "to", "do", "i", "we", "can", "how", "what", "when", "does", "for", "my", "our", "of", "and", "please", "find", "use"]);
    var words = query.split(" ").filter(Boolean);
    var meaningful = words.filter(function (word) { return !stopWords.has(word); });
    var terms = Array.from(new Set(meaningful.length ? meaningful : words));
    var matches = entries.map(function (entry) { return { entry: entry, score: rank(entry, query, terms) }; })
      .filter(function (match) { return match.score > 0; })
      .sort(function (a, b) { return b.score - a.score; });
    var suffix = unavailable ? " Some sections couldn't be loaded." : "";
    if (!matches.length) {
      status.textContent = (unavailable === stages.length ? "Search couldn't load the guide. Close and reopen to try again." : "No matching topics. Try a different word.") + suffix;
      return;
    }
    var shown = matches.slice(0, 12);
    status.textContent = (shown.length < matches.length ? "Showing " + shown.length + " of " + matches.length : matches.length) + " matching " + (matches.length === 1 ? "topic" : "topics") + "." + suffix;
    shown.forEach(function (match) {
      var e = match.entry;
      var item = document.createElement("li");
      var link = document.createElement("a");
      link.href = e.url;
      var label = document.createElement("span");
      label.className = "guide-search-stage";
      label.textContent = e.stage;
      var title = document.createElement("strong");
      title.textContent = e.title;
      link.append(label, title);
      var preview = excerpt(e, terms);
      if (preview) {
        var snippet = document.createElement("span");
        snippet.className = "guide-search-snippet";
        snippet.textContent = preview;
        link.append(snippet);
      }
      link.addEventListener("click", function (event) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        var targetURL = new URL(link.href, location.href);
        if (targetURL.pathname === location.pathname && targetURL.hash === location.hash) {
          var target = document.getElementById(decodeURIComponent(targetURL.hash.slice(1)));
          if (target) {
            event.preventDefault();
            if (target.tagName === "DETAILS") target.open = true;
            dialog.close();
            requestAnimationFrame(function () { target.scrollIntoView({ block: "start" }); });
            return;
          }
        }
        dialog.close();
      });
      item.append(link);
      results.append(item);
    });
    results.hidden = false;
  }

  trigger.hidden = false;
  trigger.addEventListener("click", function () {
    if (dialog.open) return;
    dialog.showModal();
    trigger.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("guide-search-open");
    input.focus();
    loadIndex();
    render();
  });
  input.addEventListener("input", render);
  input.addEventListener("keydown", function (event) {
    if (event.key === "ArrowDown") {
      var first = results.querySelector("a");
      if (first) { event.preventDefault(); first.focus(); }
    } else if (event.key === "Enter") {
      var match = results.querySelector("a");
      if (match) { event.preventDefault(); match.click(); }
    }
  });
  results.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    var links = Array.from(results.querySelectorAll("a"));
    var i = links.indexOf(document.activeElement);
    if (i === -1) return;
    event.preventDefault();
    if (event.key === "ArrowUp" && i === 0) input.focus();
    else {
      var next = i + (event.key === "ArrowDown" ? 1 : -1);
      if (links[next]) links[next].focus();
    }
  });
  dialog.querySelector(".guide-search-close").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", function () {
    trigger.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("guide-search-open");
    trigger.focus({ preventScroll: true });
  });
}());
