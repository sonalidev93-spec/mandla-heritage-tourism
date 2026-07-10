/* Mandla Heritage & Eco-Tourism — shared client-side enhancements
   Progress tracking, offline caching, accessibility toolbar, share, next-station prompt.
   Include with a single <script src="guide-shared.js"></script> — no build step. */
(function () {
  "use strict";

  var AUDIO_CACHE = "mandla-guide-audio-v1";
  var PROGRESS_KEY = "guide_progress_v1";
  var PREFS_KEY = "guide_prefs_v1";

  var SITE_META = {
    ramnagar:   { total: 7, param: "qr",    player: "station.html",           landing: "ramnagar-landing.html" },
    sita:       { total: 6, param: "track", player: "sita-raptan.html",       landing: "sita-raptan-landing.html" },
    ajgar:      { total: 3, param: "track", player: "ajgar-dadar.html",       landing: "ajgar-dadar-landing.html" },
    mahishmati: { total: 5, param: "track", player: "mahishmati-ghat.html",   landing: "mahishmati-ghat-landing.html" }
  };

  // ── storage helpers (localStorage can throw in private/incognito modes) ──
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function getProgress() {
    return readJSON(PROGRESS_KEY, { ramnagar: [], sita: [], ajgar: [], mahishmati: [] });
  }
  function getPrefs() {
    return readJSON(PREFS_KEY, { fontSize: 0, contrast: false });
  }
  function savePrefs(p) { writeJSON(PREFS_KEY, p); }

  function markVisited(site, num) {
    if (!SITE_META[site]) return;
    var prog = getProgress();
    if (!prog[site]) prog[site] = [];
    if (prog[site].indexOf(num) === -1) prog[site].push(num);
    writeJSON(PROGRESS_KEY, prog);
  }
  function getVisited(site) {
    var prog = getProgress();
    return prog[site] || [];
  }
  function isSiteComplete(site) {
    var meta = SITE_META[site];
    if (!meta) return false;
    return getVisited(site).length >= meta.total;
  }

  // ── inject shared styles once ──
  function injectStyles() {
    if (document.getElementById("guide-shared-style")) return;
    var css = "" +
      ".guide-toolbar{position:fixed;right:14px;bottom:18px;z-index:9999;display:flex;flex-direction:column;gap:8px;align-items:flex-end;transition:bottom 0.2s;}" +
      ".guide-toolbar.guide-toolbar-raised{bottom:92px;}" +
      ".guide-fab{width:40px;height:40px;border-radius:50%;border:0.5px solid var(--border,rgba(184,151,58,0.35));background:rgba(44,36,22,0.92);color:var(--gold-light,#D4AE5A);font-family:'Inter',sans-serif;font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,0.35);backdrop-filter:blur(6px);}" +
      ".guide-fab:active{transform:scale(0.94);}" +
      ".guide-panel{position:fixed;right:14px;bottom:66px;z-index:9999;background:rgba(44,36,22,0.97);border:0.5px solid var(--border,rgba(184,151,58,0.35));border-radius:12px;padding:10px;display:none;flex-direction:column;gap:8px;min-width:170px;box-shadow:0 4px 20px rgba(0,0,0,0.4);backdrop-filter:blur(8px);}" +
      ".guide-panel.open{display:flex;}" +
      ".guide-panel button{font-family:'Inter',sans-serif;font-size:12px;color:var(--cream,#F5EDD8);background:rgba(245,237,216,0.06);border:0.5px solid var(--border,rgba(184,151,58,0.3));border-radius:8px;padding:8px 10px;cursor:pointer;text-align:left;}" +
      ".guide-panel button.active-opt{background:rgba(184,151,58,0.22);color:var(--gold-light,#D4AE5A);}" +
      ".guide-panel .guide-panel-label{font-family:'Inter',sans-serif;font-size:9px;letter-spacing:0.12em;text-transform:uppercase;color:var(--gold,#B8973A);margin:4px 0 -2px;}" +
      ".guide-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(12px);z-index:10000;background:rgba(44,36,22,0.97);color:var(--cream,#F5EDD8);border:0.5px solid var(--border,rgba(184,151,58,0.35));border-radius:10px;padding:10px 16px;font-family:'Inter',sans-serif;font-size:12.5px;opacity:0;transition:opacity 0.25s,transform 0.25s;pointer-events:none;max-width:88vw;text-align:center;box-shadow:0 4px 20px rgba(0,0,0,0.4);}" +
      ".guide-toast.show{opacity:1;transform:translateX(-50%) translateY(0);}" +
      ".guide-next-card{position:fixed;left:12px;right:12px;bottom:14px;z-index:9998;background:rgba(44,36,22,0.97);border:0.5px solid rgba(184,151,58,0.45);border-radius:12px;padding:14px 16px;display:none;align-items:center;gap:12px;box-shadow:0 4px 24px rgba(0,0,0,0.45);backdrop-filter:blur(8px);}" +
      ".guide-next-card.show{display:flex;}" +
      ".guide-next-meta{flex:1;min-width:0;}" +
      ".guide-next-eyebrow{font-family:'Inter',sans-serif;font-size:9px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:var(--gold,#B8973A);margin-bottom:3px;}" +
      ".guide-next-title{font-family:'Cinzel',serif;font-size:14px;color:var(--cream,#F5EDD8);line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}" +
      ".guide-next-go{flex-shrink:0;text-decoration:none;background:var(--gold,#B8973A);color:var(--stone,#2C2416);font-family:'Inter',sans-serif;font-size:12px;font-weight:600;padding:9px 14px;border-radius:8px;}" +
      ".guide-next-close{flex-shrink:0;background:none;border:none;color:var(--muted,rgba(245,237,216,0.6));font-size:16px;cursor:pointer;padding:4px 6px;}" +
      ".guide-progress-summary{font-family:'Inter',sans-serif;font-size:11px;color:var(--muted,rgba(245,237,216,0.6));margin:-8px 0 14px;}" +
      ".guide-visited-chip{display:inline-flex;align-items:center;gap:3px;font-family:'Inter',sans-serif;font-size:10px;font-weight:600;color:var(--gold-light,#D4AE5A);background:rgba(184,151,58,0.16);border-radius:20px;padding:2px 9px;margin-left:8px;}" +
      ".guide-offline-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:12px 0;background:rgba(245,237,216,0.05);border:0.5px solid var(--border,rgba(184,151,58,0.3));border-radius:12px;color:var(--cream,#F5EDD8);font-family:'Inter',sans-serif;font-size:12px;font-weight:500;letter-spacing:0.04em;cursor:pointer;margin-bottom:14px;}" +
      ".guide-offline-btn:disabled{opacity:0.7;cursor:default;}" +
      ".guide-listen-count{display:inline-flex;align-items:center;gap:3px;font-family:'Inter',sans-serif;font-size:10px;font-weight:500;color:var(--muted,rgba(245,237,216,0.6));margin-left:8px;white-space:nowrap;}" +
      ".guide-listen-badge{font-family:'Inter',sans-serif;font-size:10.5px;color:var(--muted,rgba(245,237,216,0.6));margin-top:2px;min-height:13px;}" +
      /* zoom-based text scaling (position:sticky safe, unlike transform:scale) */
      "html.guide-fs-1{zoom:1.12;}" +
      "html.guide-fs-2{zoom:1.26;}" +
      /* high-contrast palette override */
      "body.guide-hc{--stone:#000000;--gold:#FFD34D;--gold-light:#FFE29A;--cream:#FFFFFF;--muted:rgba(255,255,255,0.88);--border:rgba(255,211,77,0.55);}" +
      "body.guide-hc .texture-overlay{display:none !important;}" +
      "body.guide-hc .seg{color:rgba(255,255,255,0.78) !important;}" +
      "body.guide-hc .seg.active{color:#fff !important;}" +
      "@media (max-width:380px){.guide-toolbar{right:10px;bottom:14px;}}";
    var style = document.createElement("style");
    style.id = "guide-shared-style";
    style.textContent = css;
    document.head.appendChild(style);
  }

  // ── PWA manifest + service worker ──
  function injectManifest() {
    if (document.querySelector('link[rel="manifest"]')) return;
    var link = document.createElement("link");
    link.rel = "manifest";
    link.href = "manifest.webmanifest";
    document.head.appendChild(link);
    var meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = "#2C2416";
    document.head.appendChild(meta);
  }
  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  // ── toast ──
  var toastTimer = null;
  function toast(msg, ms) {
    var el = document.getElementById("guide-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "guide-toast";
      el.className = "guide-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, ms || 2600);
  }

  // ── accessibility + share toolbar ──
  function applyPrefs() {
    var prefs = getPrefs();
    document.documentElement.classList.remove("guide-fs-1", "guide-fs-2");
    if (prefs.fontSize === 1) document.documentElement.classList.add("guide-fs-1");
    if (prefs.fontSize === 2) document.documentElement.classList.add("guide-fs-2");
    document.body.classList.toggle("guide-hc", !!prefs.contrast);
  }

  function shareCurrentPage() {
    var shareData = { title: document.title, url: location.href };
    if (navigator.share) {
      navigator.share(shareData).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(function () {
        toast("Link copied to clipboard");
      }).catch(function () {
        toast(location.href, 4000);
      });
    } else {
      toast(location.href, 4000);
    }
  }

  function buildToolbar() {
    if (document.getElementById("guide-toolbar")) return;

    var panel = document.createElement("div");
    panel.className = "guide-panel";
    panel.id = "guide-panel";
    panel.innerHTML =
      '<div class="guide-panel-label">Text size</div>' +
      '<button data-fs="0">Normal</button>' +
      '<button data-fs="1">Large</button>' +
      '<button data-fs="2">Extra large</button>' +
      '<div class="guide-panel-label">Display</div>' +
      '<button data-contrast="1">High contrast</button>';
    document.body.appendChild(panel);

    var toolbar = document.createElement("div");
    toolbar.className = "guide-toolbar";
    toolbar.id = "guide-toolbar";
    var shareIcon =
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>' +
      '<line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/>' +
      '</svg>';
    toolbar.innerHTML =
      '<button class="guide-fab" id="guide-share-fab" aria-label="Share this page" title="Share">' + shareIcon + '</button>' +
      '<button class="guide-fab" id="guide-a11y-fab" aria-label="Display settings" title="Display settings">Aa</button>';
    document.body.appendChild(toolbar);

    function refreshPanelState() {
      var prefs = getPrefs();
      var fsButtons = panel.querySelectorAll("[data-fs]");
      for (var i = 0; i < fsButtons.length; i++) {
        fsButtons[i].classList.toggle("active-opt", parseInt(fsButtons[i].getAttribute("data-fs"), 10) === (prefs.fontSize || 0));
      }
      panel.querySelector("[data-contrast]").classList.toggle("active-opt", !!prefs.contrast);
    }

    panel.addEventListener("click", function (e) {
      var t = e.target;
      if (t.hasAttribute("data-fs")) {
        var prefs = getPrefs();
        prefs.fontSize = parseInt(t.getAttribute("data-fs"), 10);
        savePrefs(prefs);
        applyPrefs();
        refreshPanelState();
      } else if (t.hasAttribute("data-contrast")) {
        var prefs2 = getPrefs();
        prefs2.contrast = !prefs2.contrast;
        savePrefs(prefs2);
        applyPrefs();
        refreshPanelState();
      }
    });

    document.getElementById("guide-a11y-fab").addEventListener("click", function () {
      panel.classList.toggle("open");
      refreshPanelState();
    });
    document.getElementById("guide-share-fab").addEventListener("click", shareCurrentPage);

    document.addEventListener("click", function (e) {
      if (panel.classList.contains("open") && !panel.contains(e.target) && e.target.id !== "guide-a11y-fab") {
        panel.classList.remove("open");
      }
    });

    refreshPanelState();
  }

  // ── offline download button (landing pages) ──
  function currentPageLang() {
    var hiTab = document.getElementById("tab-hi");
    return (hiTab && hiTab.classList.contains("active")) ? "hi" : "en";
  }

  var OFFLINE_STRINGS = {
    en: {
      idle: "⬇ Download audio for offline use",
      downloading: function (done, total) { return "Downloading… " + done + "/" + total; },
      available: "✓ Available offline",
      partial: function (ok, total) { return "✓ " + ok + "/" + total + " tracks saved — rest not recorded yet"; },
      none: "Audio not recorded yet — check back soon",
      failed: "Download failed — check your connection"
    },
    hi: {
      idle: "⬇ ऑफ़लाइन उपयोग हेतु ऑडियो डाउनलोड करें",
      downloading: function (done, total) { return "डाउनलोड हो रहा है… " + done + "/" + total; },
      available: "✓ ऑफ़लाइन उपलब्ध",
      partial: function (ok, total) { return "✓ " + ok + "/" + total + " ट्रैक सहेजे गए — बाकी अभी रिकॉर्ड नहीं हुए"; },
      none: "ऑडियो अभी रिकॉर्ड नहीं हुआ है — जल्द जाँचें",
      failed: "डाउनलोड विफल — अपना कनेक्शन जाँचें"
    }
  };

  function addOfflineButton(site, files, mountAfterSelector) {
    if (!("caches" in window)) return; // unsupported browser — skip silently
    var mounts = document.querySelectorAll(mountAfterSelector || ".lang-switcher");
    mounts.forEach(function (mount) {
      if (mount.dataset.guideOfflineMounted) return;
      mount.dataset.guideOfflineMounted = "1";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "guide-offline-btn";
      mount.parentNode.insertBefore(btn, mount.nextSibling);

      var busy = false;
      var state = { mode: "idle", ok: 0, total: files.length };

      function render() {
        var s = OFFLINE_STRINGS[currentPageLang()];
        if (state.mode === "idle") btn.textContent = s.idle;
        else if (state.mode === "downloading") btn.textContent = s.downloading(state.ok, state.total);
        else if (state.mode === "available") btn.textContent = s.available;
        else if (state.mode === "partial") btn.textContent = s.partial(state.ok, state.total);
        else if (state.mode === "none") btn.textContent = s.none;
        else if (state.mode === "failed") btn.textContent = s.failed;
      }
      render();

      // re-render (in current language) whenever the page's language toggle is used,
      // but never interrupt an in-progress download
      document.addEventListener("click", function (e) {
        if (!busy && e.target.closest && e.target.closest(".lang-tab")) render();
      });

      caches.open(AUDIO_CACHE).then(function (cache) {
        cache.keys().then(function (keys) {
          var cachedNames = keys.map(function (r) { return r.url.split("/").pop(); });
          var ok = files.filter(function (f) { return cachedNames.indexOf(f) !== -1; }).length;
          if (ok === files.length) { state = { mode: "available", ok: ok, total: files.length }; }
          else if (ok > 0) { state = { mode: "partial", ok: ok, total: files.length }; }
          render();
        });
      });

      btn.addEventListener("click", function () {
        if (busy) return;
        busy = true;
        btn.disabled = true;
        var doneCount = 0;
        var okCount = 0;
        caches.open(AUDIO_CACHE).then(function (cache) {
          var tasks = files.map(function (f) {
            return fetch(f, { cache: "reload" }).then(function (res) {
              if (res.ok) { okCount++; return cache.put(f, res); }
            }).catch(function () {}).then(function () {
              doneCount++;
              state = { mode: "downloading", ok: doneCount, total: files.length };
              render();
            });
          });
          Promise.all(tasks).then(function () {
            busy = false;
            btn.disabled = false;
            if (okCount === 0) {
              state = { mode: "none", ok: 0, total: files.length };
            } else if (okCount === files.length) {
              state = { mode: "available", ok: okCount, total: files.length };
              toast(currentPageLang() === "hi" ? "ऑडियो ऑफ़लाइन सुनने के लिए सहेजा गया" : "Audio saved for offline listening");
            } else {
              state = { mode: "partial", ok: okCount, total: files.length };
            }
            render();
          });
        }).catch(function () {
          busy = false;
          btn.disabled = false;
          state = { mode: "failed", ok: 0, total: files.length };
          render();
        });
      });
    });
  }

  // ── station progress badges on landing pages ──
  function renderStationBadges(site) {
    var meta = SITE_META[site];
    if (!meta) return;
    var visited = getVisited(site);
    var total = meta.total;

    // badge each station-card link
    var links = document.querySelectorAll('a.station-card[href*="' + meta.param + '="]');
    links.forEach(function (a) {
      var m = a.getAttribute("href").match(new RegExp(meta.param + "=(\\d+)"));
      if (!m) return;
      var num = parseInt(m[1], 10);
      var existing = a.querySelector(".guide-visited-chip");
      if (visited.indexOf(num) !== -1) {
        if (!existing) {
          var numEl = a.querySelector(".stn-num");
          if (numEl) {
            var chip = document.createElement("span");
            chip.className = "guide-visited-chip";
            chip.textContent = "✓ Heard";
            numEl.appendChild(chip);
          }
        }
      } else if (existing) {
        existing.remove();
      }
    });

    // summary line after each .stations-label
    // (skip labels hidden via their own "lc" toggle class rather than an ancestor —
    // a sibling we insert wouldn't inherit that element's own display:none)
    var labels = document.querySelectorAll(".stations-label");
    labels.forEach(function (lbl) {
      if (lbl.classList.contains("lc") && !lbl.classList.contains("active")) return;
      var next = lbl.nextElementSibling;
      var summary = (next && next.classList.contains("guide-progress-summary")) ? next : null;
      if (!summary) {
        summary = document.createElement("p");
        summary.className = "guide-progress-summary";
        lbl.parentNode.insertBefore(summary, lbl.nextSibling);
      }
      summary.textContent = visited.length + " / " + total + " stations heard";
    });
  }

  // ── site completion badges on index.html ──
  function renderSiteBadges(cardMap) {
    // cardMap: { 'card-fort':'ramnagar', 'card-sita':'sita', ... }
    var completedCount = 0;
    var totalSites = 0;
    Object.keys(cardMap).forEach(function (cardId) {
      var site = cardMap[cardId];
      totalSites++;
      var card = document.getElementById(cardId);
      if (!card) return;
      var meta = card.querySelector(".site-meta");
      if (!meta) return;
      var existing = meta.querySelector(".guide-visited-chip");
      if (isSiteComplete(site)) {
        completedCount++;
        if (!existing) {
          var chip = document.createElement("span");
          chip.className = "guide-visited-chip";
          chip.textContent = "✓ Completed";
          meta.appendChild(chip);
        }
      } else if (existing) {
        existing.remove();
      }
    });
    var labels = document.querySelectorAll(".sites-label");
    labels.forEach(function (lbl) {
      if (lbl.classList.contains("lc") && !lbl.classList.contains("active")) return;
      var next = lbl.nextElementSibling;
      var summary = (next && next.classList.contains("guide-progress-summary")) ? next : null;
      if (!summary) {
        summary = document.createElement("p");
        summary.className = "guide-progress-summary";
        lbl.parentNode.insertBefore(summary, lbl.nextSibling);
      }
      summary.textContent = completedCount + " / " + totalSites + " sites completed";
    });
  }

  // ── next-station prompt (shown after audio ends) ──
  function ensureNextCard() {
    var card = document.getElementById("guide-next-card");
    if (card) return card;
    card = document.createElement("div");
    card.id = "guide-next-card";
    card.className = "guide-next-card";
    card.innerHTML =
      '<div class="guide-next-meta">' +
        '<div class="guide-next-eyebrow" id="guide-next-eyebrow"></div>' +
        '<div class="guide-next-title" id="guide-next-title"></div>' +
      '</div>' +
      '<a class="guide-next-go" id="guide-next-go" href="#"></a>' +
      '<button class="guide-next-close" id="guide-next-close" aria-label="Dismiss">✕</button>';
    document.body.appendChild(card);
    document.getElementById("guide-next-close").addEventListener("click", function () {
      card.classList.remove("show");
      var toolbar = document.getElementById("guide-toolbar");
      if (toolbar) toolbar.classList.remove("guide-toolbar-raised");
    });
    return card;
  }

  function nextStationPrompt(site, currentIndex, lang, nextLabel) {
    var meta = SITE_META[site];
    if (!meta) return;
    var isHi = lang === "hi";
    var card = ensureNextCard();
    var next = currentIndex < meta.total ? currentIndex + 1 : null;

    if (next) {
      var url = meta.player + "?" + meta.param + "=" + next + "&lang=" + lang;
      document.getElementById("guide-next-eyebrow").textContent = isHi ? "आगे सुनें" : "Up next";
      document.getElementById("guide-next-title").innerHTML = nextLabel || (isHi ? "अगला स्टेशन" : "Next station");
      var go = document.getElementById("guide-next-go");
      go.href = url;
      go.textContent = isHi ? "जाएँ" : "Go";
    } else {
      var landingUrl = meta.landing + "?lang=" + lang;
      document.getElementById("guide-next-eyebrow").textContent = isHi ? "पूर्ण" : "Tour complete";
      document.getElementById("guide-next-title").textContent = isHi ? "सभी स्टेशन सुन लिए गए" : "You've heard every station here";
      var go2 = document.getElementById("guide-next-go");
      go2.href = landingUrl;
      go2.textContent = isHi ? "सभी स्टेशन" : "All stations";
    }
    card.classList.add("show");
    var toolbar = document.getElementById("guide-toolbar");
    if (toolbar) toolbar.classList.add("guide-toolbar-raised");
  }

  // ── global listen counts (Netlify Function + Blobs backend at /api/listens) ──
  // Fails silently wherever the backend isn't available (e.g. local static preview,
  // or before the Netlify Functions deploy is set up) — badges just stay blank.
  function renderListenCounts(site) {
    var meta = SITE_META[site];
    if (!meta) return;
    fetch("/api/listens?site=" + site)
      .then(function (res) { if (!res.ok) throw new Error("bad response"); return res.json(); })
      .then(function (counts) {
        var links = document.querySelectorAll('a.station-card[href*="' + meta.param + '="]');
        links.forEach(function (a) {
          var m = a.getAttribute("href").match(new RegExp(meta.param + "=(\\d+)"));
          if (!m) return;
          var count = counts[m[1]] || 0;
          var numEl = a.querySelector(".stn-num");
          if (!numEl) return;
          var chip = numEl.querySelector(".guide-listen-count");
          if (!chip) {
            chip = document.createElement("span");
            chip.className = "guide-listen-count";
            numEl.appendChild(chip);
          }
          chip.textContent = "🎧 " + count;
        });
      })
      .catch(function () {});
  }

  function ensureListenBadge() {
    var el = document.getElementById("guide-listen-badge");
    if (el) return el;
    el = document.createElement("div");
    el.id = "guide-listen-badge";
    el.className = "guide-listen-badge";
    var meta = document.querySelector(".player-meta");
    if (meta) meta.appendChild(el);
    return el;
  }

  function initListenBadge(site, station) {
    var el = ensureListenBadge();
    fetch("/api/listens?site=" + site + "&station=" + station)
      .then(function (res) { if (!res.ok) throw new Error("bad response"); return res.json(); })
      .then(function (data) { el.textContent = "🎧 " + (data.count || 0) + " listens"; })
      .catch(function () { el.textContent = ""; });
  }

  function recordListen(site, station) {
    fetch("/api/listens", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ site: site, station: station })
    })
      .then(function (res) { if (!res.ok) throw new Error("bad response"); return res.json(); })
      .then(function (data) {
        var el = document.getElementById("guide-listen-badge");
        if (el) el.textContent = "🎧 " + (data.count || 0) + " listens";
      })
      .catch(function () {});
  }

  // ── boot ──
  function boot() {
    injectStyles();
    injectManifest();
    registerServiceWorker();
    applyPrefs();
    buildToolbar();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.Guide = {
    markVisited: markVisited,
    getVisited: getVisited,
    isSiteComplete: isSiteComplete,
    renderStationBadges: renderStationBadges,
    renderSiteBadges: renderSiteBadges,
    addOfflineButton: addOfflineButton,
    nextStationPrompt: nextStationPrompt,
    renderListenCounts: renderListenCounts,
    initListenBadge: initListenBadge,
    recordListen: recordListen,
    toast: toast,
    share: shareCurrentPage
  };
})();
