/* ==========================================================================
   BlackGEO — interactive map + archive
   MapLibre GL JS (CDN). Pure static: no build step.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.BLACKGEO;
  // Canonical order: the Inception (unnumbered) first, then the enumerated
  // dissertation sites by their number (01, 02, 03).
  var SITES = DATA.sites.slice().sort(function (a, b) {
    var ak = a.kind === "inception" ? 0 : 1;
    var bk = b.kind === "inception" ? 0 : 1;
    if (ak !== bk) return ak - bk;
    return (a.num || 0) - (b.num || 0);
  });

  /* ---- Base map styles (keyless Esri raster services) ------------------ */
  var ARCGIS = "https://server.arcgisonline.com/ArcGIS/rest/services/";
  function tiles(path) { return [ARCGIS + path + "/MapServer/tile/{z}/{y}/{x}"]; }

  var CARTO_ATTR = "Esri, HERE, Garmin, &copy; OpenStreetMap contributors, and the GIS user community";
  var ESRI_ATTR = "Esri, Vantor, Earthstar Geographics, and the GIS User Community";

  var style = {
    version: 8,
    sources: {
      // Clean cartographic basemap: Esri Light Gray Canvas (base + labels)
      "carto-base": {
        type: "raster", tileSize: 256, maxzoom: 16,
        tiles: tiles("Canvas/World_Light_Gray_Base"),
        attribution: CARTO_ATTR,
      },
      "carto-ref": {
        type: "raster", tileSize: 256, maxzoom: 16,
        tiles: tiles("Canvas/World_Light_Gray_Reference"),
      },
      // Satellite: Esri World Imagery (+ boundaries & places reference)
      esri: {
        type: "raster", tileSize: 256, maxzoom: 19,
        tiles: tiles("World_Imagery"),
        attribution: ESRI_ATTR,
      },
      "esri-ref": {
        type: "raster", tileSize: 256, maxzoom: 19,
        tiles: tiles("Reference/World_Boundaries_and_Places"),
        attribution: ESRI_ATTR,
      },
    },
    layers: [
      { id: "carto-base", type: "raster", source: "carto-base" },
      { id: "carto-ref", type: "raster", source: "carto-ref" },
      { id: "esri", type: "raster", source: "esri", layout: { visibility: "none" } },
      { id: "esri-ref", type: "raster", source: "esri-ref", layout: { visibility: "none" } },
    ],
  };

  var MARKER_COLORS = {
    warm: "#c8973a",
    brick: "#b24a34",
    forest: "#24402e",
    ink: "#2b2a28",
    inception: "#c8973a",
  };

  // Small inline compass-star badge reused in the sidebar, archive card, and placard.
  function inceptionBadgeSVG() {
    return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="10.5" fill="#c8973a" stroke="#f3eee2" stroke-width="1.4"/>' +
      '<path d="M12 3 L13.9 10.1 L21 12 L13.9 13.9 L12 21 L10.1 13.9 L3 12 L10.1 10.1 Z" fill="#f3eee2"/>' +
      '<circle cx="12" cy="12" r="1.9" fill="#c8973a"/></svg>';
  }

  /* ---- State ----------------------------------------------------------- */
  var state = {
    view: "map",
    search: "",
    theme: null,
    era: null,
    stateF: null,
    activeId: null,
    filtered: SITES.slice(),
  };
  var markers = {};
  var map;
  var currentAudio = null;

  /* ---- Helpers --------------------------------------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function uniq(list) { return list.filter(function (v, i) { return list.indexOf(v) === i; }); }
  function fmtCoord(c) {
    var lng = c[0], lat = c[1];
    return Math.abs(lat).toFixed(4) + "° " + (lat >= 0 ? "N" : "S") + ", " +
      Math.abs(lng).toFixed(4) + "° " + (lng >= 0 ? "E" : "W");
  }

  /* ---- Pin element ----------------------------------------------------- */
  function pinSVG(color) {
    return '<svg viewBox="0 0 30 40" aria-hidden="true">' +
      '<path d="M15 39C15 39 27 24.5 27 14.2C27 6.9 21.6 1 15 1C8.4 1 3 6.9 3 14.2C3 24.5 15 39 15 39Z" ' +
      'fill="' + color + '" stroke="#f3eee2" stroke-width="1.6"/>' +
      '<circle cx="15" cy="14" r="8.4" fill="rgba(243,238,226,0.16)"/></svg>';
  }
  function inceptionMarkerHTML() {
    return '<span class="bgi-halo" aria-hidden="true"></span>' +
      '<svg class="bgi-medallion" viewBox="0 0 44 54" aria-hidden="true">' +
        '<path d="M22 53 L14 36 H30 Z" fill="#c8973a" stroke="#f3eee2" stroke-width="1.8"/>' +
        '<circle cx="22" cy="20" r="17" fill="#c8973a" stroke="#f3eee2" stroke-width="2.4"/>' +
        '<circle cx="22" cy="20" r="12" fill="none" stroke="#f3eee2" stroke-width="1" opacity="0.55"/>' +
        '<path d="M22 6 L25 17 L36 20 L25 23 L22 34 L19 23 L8 20 L19 17 Z" fill="#f3eee2"/>' +
        '<circle cx="22" cy="20" r="2.6" fill="#c8973a"/>' +
      "</svg>";
  }
  function buildMarkers() {
    SITES.forEach(function (site) {
      var node, anchor;
      if (site.kind === "inception") {
        node = el("div", "bg-pin bg-inception");
        node.innerHTML = inceptionMarkerHTML();
        anchor = "bottom";
      } else {
        node = el("div", "bg-pin");
        node.innerHTML = pinSVG(MARKER_COLORS[site.marker] || "#c8973a") +
          '<span class="pin-num">' + (site.num || "") + "</span>";
        anchor = "bottom";
      }
      node.setAttribute("role", "button");
      node.setAttribute("tabindex", "0");
      node.setAttribute("aria-label",
        (site.kind === "inception" ? "Inception · " : "Site " + site.num + " · ") +
        site.name + ", " + site.city + ", " + site.stateName);
      node.title = site.name;
      node.addEventListener("click", function (e) { e.stopPropagation(); selectSite(site.id, true); });
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectSite(site.id, true); }
      });
      var m = new maplibregl.Marker({ element: node, anchor: anchor })
        .setLngLat(site.coordinates)
        .addTo(map);
      markers[site.id] = { marker: m, node: node };
    });
  }

  /* ---- Filtering ------------------------------------------------------- */
  function matches(site) {
    if (state.theme && site.themes.indexOf(state.theme) === -1) return false;
    if (state.era && site.eraTag !== state.era) return false;
    if (state.stateF && site.state !== state.stateF) return false;
    if (state.search) {
      var hay = [site.name, site.city, site.stateName, site.subtitle, site.era,
        site.themes.join(" "), site.context, site.whatIMade].join(" ").toLowerCase();
      if (hay.indexOf(state.search.toLowerCase()) === -1) return false;
    }
    return true;
  }
  function applyFilters() {
    state.filtered = SITES.filter(matches);
    var ids = state.filtered.map(function (s) { return s.id; });
    SITES.forEach(function (s) {
      var m = markers[s.id];
      if (m) m.node.style.display = ids.indexOf(s.id) === -1 ? "none" : "";
    });
    renderList();
    renderGrid();
    var n = state.filtered.length;
    $("#rail-count").textContent = n + (n === 1 ? " site" : " sites") +
      " shown · " + SITES.length + " total";
    $("#archive-sub").textContent =
      DATA.project.thesis;
  }

  /* ---- Chips ----------------------------------------------------------- */
  function buildChips(containerId, values, key) {
    var box = $("#" + containerId);
    box.innerHTML = "";
    values.forEach(function (v) {
      var c = el("button", "chip", esc(v));
      c.type = "button";
      c.setAttribute("aria-pressed", "false");
      c.addEventListener("click", function () {
        state[key] = state[key] === v ? null : v;
        syncChips();
        applyFilters();
      });
      c.dataset.value = v;
      box.appendChild(c);
    });
  }
  function syncChips() {
    document.querySelectorAll("#chips-theme .chip").forEach(function (c) {
      c.setAttribute("aria-pressed", state.theme === c.dataset.value ? "true" : "false");
    });
    document.querySelectorAll("#chips-era .chip").forEach(function (c) {
      c.setAttribute("aria-pressed", state.era === c.dataset.value ? "true" : "false");
    });
    document.querySelectorAll("#chips-state .chip").forEach(function (c) {
      c.setAttribute("aria-pressed", state.stateF === c.dataset.value ? "true" : "false");
    });
  }

  /* ---- Rail list ------------------------------------------------------- */
  function renderItem(site) {
    var isIncept = site.kind === "inception";
    var item = el("button", "rail-item" +
      (isIncept ? " rail-item--inception" : "") +
      (site.id === state.activeId ? " is-active" : ""));
    item.type = "button";
    var numHTML = isIncept
      ? '<span class="rail-item-num incept"><span class="rail-incept-star">' +
          inceptionBadgeSVG() + "</span>Inception</span>"
      : '<span class="rail-item-num">' + esc(site.siteLabel) + "</span>";
    item.innerHTML =
      '<span class="rail-thumb-wrap">' +
        '<img class="rail-thumb" src="' + esc(site.heroImage) + '" alt="" loading="lazy" />' +
        (isIncept ? '<span class="rail-thumb-badge">' + inceptionBadgeSVG() + "</span>" : "") +
      "</span>" +
      '<span class="rail-item-body">' +
        numHTML +
        '<span class="rail-item-name">' + esc(site.name) + "</span>" +
        '<span class="rail-item-meta">' +
          "<span>" + esc(site.city) + ", " + esc(site.state) + "</span>" +
          '<span class="dot">·</span><span>' + esc(site.era) + "</span>" +
        "</span>" +
      "</span>";
    item.addEventListener("click", function () { selectSite(site.id, true); });
    return item;
  }
  function renderList() {
    var list = $("#rail-list");
    list.innerHTML = "";
    if (!state.filtered.length) {
      list.appendChild(el("div", "rail-empty", "No sites match these filters."));
      return;
    }
    var incept = state.filtered.filter(function (s) { return s.kind === "inception"; });
    var diss = state.filtered.filter(function (s) { return s.kind !== "inception"; });

    if (incept.length) {
      list.appendChild(el("div", "rail-group", "Inception"));
      incept.forEach(function (s) { list.appendChild(renderItem(s)); });
    }
    if (diss.length) {
      list.appendChild(el("div", "rail-group rail-group--diss", "Dissertation Sites"));
      diss.forEach(function (s) { list.appendChild(renderItem(s)); });
    }
  }

  /* ---- Archive grid ---------------------------------------------------- */
  function renderGrid() {
    var grid = $("#grid");
    grid.innerHTML = "";
    if (!state.filtered.length) {
      grid.appendChild(el("div", "rail-empty", "No sites match these filters."));
      return;
    }
    state.filtered.forEach(function (site) {
      var isIncept = site.kind === "inception";
      var card = el("button", "card" + (isIncept ? " card--inception" : ""));
      card.type = "button";
      var themes = site.themes.map(function (t) {
        return '<span class="theme-tag">' + esc(t) + "</span>";
      }).join("");
      var tag = isIncept
        ? '<span class="card-tag card-tag--inception">' + inceptionBadgeSVG() + "Inception</span>"
        : '<span class="card-tag">' + esc(site.siteLabel) + "</span>";
      card.innerHTML =
        '<span class="card-media">' +
          tag +
          '<img src="' + esc(site.heroImage) + '" alt="" loading="lazy" />' +
        "</span>" +
        '<span class="card-body">' +
          '<span class="card-num">' + esc(site.eraTag) + "</span>" +
          '<span class="card-name">' + esc(site.name) + "</span>" +
          '<span class="card-loc">' + esc(site.city) + ", " + esc(site.stateName) + "</span>" +
          '<span class="card-themes">' + themes + "</span>" +
        "</span>";
      card.addEventListener("click", function () {
        setView("map");
        selectSite(site.id, true);
      });
      grid.appendChild(card);
    });
  }

  /* ---- Soundcestral episode: audio player / Spotify embed / status card -- */
  // Deterministic pseudo-random heights for a stable decorative waveform.
  var WAVE = [];
  (function seedWave() {
    var seed = 7;
    for (var i = 0; i < 52; i++) {
      seed = (seed * 9301 + 49297) % 233280;
      var r = seed / 233280;
      var env = Math.sin((i / 52) * Math.PI); // taper ends
      WAVE.push(Math.max(0.16, (0.25 + r * 0.75) * (0.55 + env * 0.65)));
    }
  })();
  function waveformHTML() {
    return WAVE.map(function (h) {
      return '<i style="height:' + Math.round(h * 100) + '%"></i>';
    }).join("");
  }

  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  // Convert a standard Spotify episode link into its official embed URL.
  function spotifyEmbed(ep) {
    if (ep.spotifyEmbedUrl) return ep.spotifyEmbedUrl;
    var url = ep.spotifyUrl || "";
    var m = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?episode\/([A-Za-z0-9]+)/);
    return m ? "https://open.spotify.com/embed/episode/" + m[1] : "";
  }

  var MIC_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  var SPOTIFY_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 14.43a.62.62 0 0 1-.86.21c-2.35-1.44-5.3-1.76-8.79-.96a.62.62 0 1 1-.28-1.22c3.8-.87 7.08-.5 9.72 1.11.3.18.39.57.21.86Zm1.23-2.74a.78.78 0 0 1-1.07.26c-2.69-1.65-6.79-2.13-9.97-1.17a.78.78 0 1 1-.45-1.49c3.63-1.1 8.15-.56 11.24 1.33.37.23.48.71.25 1.07Zm.11-2.85C14.73 8.98 9.1 8.8 5.9 9.77a.93.93 0 1 1-.54-1.78c3.67-1.11 9.89-.9 13.79 1.42a.93.93 0 1 1-.95 1.6Z"/></svg>';

  function playerHeadHTML(site, ep) {
    return (
      '<div class="player-head">' +
        '<span class="player-badge">' + MIC_SVG + "</span>" +
        '<span class="player-head-text">' +
          '<span class="player-label">' + esc(ep.label || "Oral history") + "</span>" +
          '<span class="player-title">' + esc(ep.title || site.name) +
            (ep.runtime ? " · " + esc(ep.runtime) : "") + "</span>" +
        "</span>" +
        (ep.statusBadge
          ? '<span class="player-pill">' + esc(ep.statusBadge) + "</span>"
          : "") +
      "</div>"
    );
  }

  function stewardNoteHTML(ep) {
    if (!ep.stewardshipNote) return "";
    return (
      '<div class="steward-note">' +
        '<span class="lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v5c0 5 3.4 8.3 8 10 4.6-1.7 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg></span>' +
        '<span class="ct">' + esc(ep.stewardshipNote) + "</span>" +
      "</div>"
    );
  }

  function skipBtnHTML(delta, disabled) {
    var dir = delta < 0 ? "back" : "forward";
    var label = (delta < 0 ? "Back " : "Forward ") + Math.abs(delta) + " seconds";
    return (
      '<button class="player-skip" type="button" data-skip="' + delta + '"' +
        (disabled ? " disabled" : "") + ' aria-label="' + label + '">' +
        '<img class="skip-ic" src="../assets/skip_' + dir + '_10.svg" alt="" aria-hidden="true" />' +
      "</button>"
    );
  }

  var PLAY_SVG =
    '<svg class="ic-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72L19 12 8 5.14z"/></svg>';
  var PAUSE_SVG =
    '<svg class="ic-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3v14H7V5zm7 0h3v14h-3V5z"/></svg>';

  function audioPlayerHTML(site, ep) {
    var chaptersList = "";
    if (ep.chapters && ep.chapters.length) {
      chaptersList =
        '<div class="chapters"><div class="chapters-h">Chapters</div>' +
        ep.chapters.map(function (c) {
          return '<button class="chapter" type="button" data-t="' + c.t + '">' +
            '<span class="ci">' + fmtTime(c.t) + "</span>" +
            '<span class="ch-t">' + esc(c.title) + "</span></button>";
        }).join("") +
        "</div>";
    }
    return (
      '<div class="player player--audio">' +
        '<audio preload="metadata" src="' + esc(ep.audioSrc) + '"></audio>' +
        playerHeadHTML(site, ep) +
        '<div class="waveform" aria-hidden="true">' + waveformHTML() + "</div>" +
        '<div class="player-seek-wrap">' +
          '<div class="player-track" aria-hidden="true">' +
            '<span class="buffered"></span><span class="played"></span>' +
            '<span class="ticks"></span>' +
          "</div>" +
          '<input class="player-seek" type="range" min="0" max="0" value="0" step="any" aria-label="Seek within episode" />' +
        "</div>" +
        '<div class="player-time"><span class="t-cur">0:00</span><span class="t-dur">' +
          esc(ep.runtime || "0:00") + "</span></div>" +
        '<div class="player-transport">' +
          skipBtnHTML(-10, false) +
          '<button class="player-play" type="button" aria-pressed="false" aria-label="Play episode">' +
            PLAY_SVG + PAUSE_SVG + "</button>" +
          skipBtnHTML(10, false) +
        "</div>" +
        stewardNoteHTML(ep) +
        chaptersList +
        '<div class="player-live" aria-live="polite"></div>' +
      "</div>"
    );
  }

  function spotifyPlayerHTML(site, ep) {
    var embed = spotifyEmbed(ep);
    if (!embed) {
      return (
        '<div class="player player--spotify is-pending">' +
          playerHeadHTML(site, ep) +
          '<div class="spotify-pending">' +
            '<span class="sp-ic">' + SPOTIFY_SVG + "</span>" +
            "<div><b>Published on Spotify — ready for episode link.</b>" +
            "<p>Add the episode URL to <code>data.js</code> to embed the player here.</p></div>" +
          "</div>" +
          stewardNoteHTML(ep) +
        "</div>"
      );
    }
    return (
      '<div class="player player--spotify">' +
        playerHeadHTML(site, ep) +
        '<div class="spotify-embed">' +
          '<iframe title="Spotify episode player" src="' + esc(embed) + '" ' +
          'width="100%" height="152" frameborder="0" loading="lazy" ' +
          'allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" ' +
          "allowfullscreen></iframe>" +
        "</div>" +
        '<a class="spotify-open" href="' + esc(ep.spotifyUrl || embed) +
          '" target="_blank" rel="noopener noreferrer">' + SPOTIFY_SVG +
          "Open on Spotify</a>" +
        stewardNoteHTML(ep) +
      "</div>"
    );
  }

  function statusCardHTML(site, ep) {
    return (
      '<div class="player player--status">' +
        playerHeadHTML(site, ep) +
        '<div class="ep-status">' +
          '<span class="ep-dot" aria-hidden="true"></span>' +
          "<span>Episode not yet available for playback — this card is ready for an " +
          "<code>audioSrc</code> or <code>spotifyUrl</code>.</span>" +
        "</div>" +
        '<div class="player-transport player-transport--disabled">' +
          skipBtnHTML(-10, true) +
          '<button class="player-play" type="button" disabled aria-label="Playback unavailable — no audio yet">' +
            PLAY_SVG + "</button>" +
          skipBtnHTML(10, true) +
        "</div>" +
        stewardNoteHTML(ep) +
      "</div>"
    );
  }

  function episodeHTML(site) {
    var ep = site.episode || {};
    if (ep.audioSrc) return audioPlayerHTML(site, ep);
    if (ep.status === "on-spotify" || ep.spotifyUrl || ep.spotifyEmbedUrl) {
      return spotifyPlayerHTML(site, ep);
    }
    return statusCardHTML(site, ep);
  }

  // Attach the working audio transport once the placard HTML is in the DOM.
  function wireAudioPlayer(site) {
    var root = document.querySelector("#pl-body .player--audio");
    if (!root) return;
    var ep = site.episode || {};
    var chapters = ep.chapters || [];
    var audio = root.querySelector("audio");
    var playBtn = root.querySelector(".player-play");
    var seek = root.querySelector(".player-seek");
    var played = root.querySelector(".played");
    var buffered = root.querySelector(".buffered");
    var ticksEl = root.querySelector(".ticks");
    var curEl = root.querySelector(".t-cur");
    var durEl = root.querySelector(".t-dur");
    var live = root.querySelector(".player-live");
    currentAudio = audio;

    function duration() { var d = audio.duration; return isFinite(d) && d > 0 ? d : 0; }
    function pct(t) { var d = duration(); return d ? Math.max(0, Math.min(100, (t / d) * 100)) : 0; }

    function paintTicks() {
      if (!duration()) { ticksEl.innerHTML = ""; return; }
      ticksEl.innerHTML = chapters.map(function (c, i) {
        return i > 0 ? '<i style="left:' + pct(c.t) + '%"></i>' : "";
      }).join("");
    }
    function highlightChapter(t) {
      var cur = -1;
      for (var i = 0; i < chapters.length; i++) { if (t >= chapters[i].t) cur = i; }
      root.querySelectorAll(".chapter").forEach(function (b, i) {
        b.classList.toggle("is-current", i === cur);
      });
    }
    function paintBuffered() {
      var html = "", ranges = audio.buffered, d = duration();
      if (d) {
        for (var i = 0; i < ranges.length; i++) {
          var s = pct(ranges.start(i)), e = pct(ranges.end(i));
          html += '<span style="left:' + s + '%;width:' + (e - s) + '%"></span>';
        }
      }
      buffered.innerHTML = html;
    }
    function paint() {
      var t = seek.dataset.drag ? Number(seek.value) : (audio.currentTime || 0);
      played.style.width = pct(t) + "%";
      curEl.textContent = fmtTime(t);
      paintBuffered();
      highlightChapter(t);
    }
    function applySeek(t) { var d = duration(); if (d) audio.currentTime = Math.max(0, Math.min(d, t)); }
    function skip(delta) {
      applySeek((audio.currentTime || 0) + delta);
      if (!seek.dataset.drag) seek.value = audio.currentTime || 0;
      paint();
    }
    function setPlaying(on) {
      playBtn.classList.toggle("is-playing", on);
      playBtn.setAttribute("aria-pressed", on ? "true" : "false");
      playBtn.setAttribute("aria-label", on ? "Pause episode" : "Play episode");
      if (live) live.textContent = on ? "Playing" : "Paused";
    }

    playBtn.addEventListener("click", function () {
      if (audio.paused) audio.play(); else audio.pause();
    });
    root.querySelectorAll("[data-skip]").forEach(function (btn) {
      btn.addEventListener("click", function () { skip(Number(btn.getAttribute("data-skip"))); });
    });
    root.querySelectorAll(".chapter").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applySeek(Number(btn.getAttribute("data-t")));
        if (!seek.dataset.drag) seek.value = audio.currentTime || 0;
        if (audio.paused) audio.play();
        paint();
      });
    });

    audio.addEventListener("play", function () { setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("ended", function () { setPlaying(false); seek.value = 0; paint(); });
    audio.addEventListener("loadedmetadata", function () {
      seek.max = duration();
      durEl.textContent = fmtTime(duration());
      paintTicks();
      paint();
    });
    audio.addEventListener("timeupdate", function () {
      if (!seek.dataset.drag) seek.value = audio.currentTime || 0;
      paint();
    });
    audio.addEventListener("progress", paintBuffered);

    seek.addEventListener("pointerdown", function () { seek.dataset.drag = "1"; });
    seek.addEventListener("input", function () { paint(); });
    function endDrag() {
      if (!seek.dataset.drag) return;
      delete seek.dataset.drag;
      applySeek(Number(seek.value));
      paint();
    }
    seek.addEventListener("change", endDrag);
    window.addEventListener("pointerup", endDrag);

    if (audio.readyState >= 1) {
      seek.max = duration();
      durEl.textContent = fmtTime(duration());
      paintTicks();
      paint();
    }
  }

  /* ---- Archive gallery + lightbox -------------------------------------- */
  var ZOOM_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2M11 8v6M8 11h6"/></svg>';
  var SLOT_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 15 5-4 4 3 3-2 6 5"/><circle cx="9" cy="9" r="1.4"/></svg>';

  function galleryHTML(site) {
    var imgs = site.images || [];
    if (!imgs.length) return "";
    var target = Math.max(4, Math.ceil(imgs.length / 2) * 2);
    var cells = imgs.map(function (im, i) {
      return (
        '<button class="gal-cell" type="button" data-idx="' + i + '" ' +
          'aria-label="View archive image: ' + esc(im.caption || "") + '">' +
          '<img src="' + esc(im.src) + '" alt="' + esc(im.caption || "") + '" loading="lazy" />' +
          '<span class="gal-zoom" aria-hidden="true">' + ZOOM_SVG + "</span>" +
          '<span class="gal-cap">' + esc(im.caption || "") + "</span>" +
        "</button>"
      );
    }).join("");
    for (var j = imgs.length; j < target; j++) {
      cells +=
        '<div class="gal-cell gal-slot" aria-hidden="true">' +
          '<span class="slot-ic">' + SLOT_SVG + "</span>" +
          '<span class="slot-label">Archive slot</span>' +
        "</div>";
    }
    return (
      '<div class="section-h">Archive Gallery</div>' +
      '<div class="gallery">' + cells + "</div>" +
      '<div class="gallery-note">' +
        imgs.length + (imgs.length === 1 ? " archived photograph" : " archived photographs") +
        " · select a photograph to view it full size. Empty slots fill as more imagery is added." +
      "</div>"
    );
  }

  function wireGallery(site) {
    document.querySelectorAll("#pl-body .gal-cell[data-idx]").forEach(function (cell) {
      cell.addEventListener("click", function () {
        openLightbox(site, Number(cell.getAttribute("data-idx")));
      });
    });
  }

  var lb = { images: [], idx: 0 };
  function openLightbox(site, idx) {
    lb.images = site.images || [];
    lb.credit = site.provenance || "";
    lb.idx = idx;
    renderLightbox();
    $("#lightbox").classList.add("open");
    $("#lb-close").focus();
  }
  function renderLightbox() {
    var im = lb.images[lb.idx];
    if (!im) return;
    $("#lb-img").src = im.src;
    $("#lb-img").alt = im.caption || "";
    $("#lb-cap").textContent = im.caption || "";
    var credit = im.credit || lb.credit || "";
    var cEl = $("#lb-credit");
    cEl.textContent = credit ? "Credit · " + credit : "";
    cEl.style.display = credit ? "" : "none";
    $("#lb-count").textContent = (lb.idx + 1) + " / " + lb.images.length;
    var multi = lb.images.length > 1;
    $("#lb-prev").style.display = multi ? "" : "none";
    $("#lb-next").style.display = multi ? "" : "none";
  }
  function stepLightbox(dir) {
    if (!lb.images.length) return;
    lb.idx = (lb.idx + dir + lb.images.length) % lb.images.length;
    renderLightbox();
  }
  function closeLightbox() { $("#lightbox").classList.remove("open"); }

  /* ---- Placard --------------------------------------------------------- */
  function renderPlacard(site) {
    $("#pl-hero").src = site.heroImage;
    $("#pl-hero").alt = site.name;
    $("#pl-herocap").textContent = site.heroCaption || (site.name + " · " + site.city);

    var themes = site.themes.map(function (t) {
      return '<span class="meta-pill">' + esc(t) + "</span>";
    }).join("");

    var quote = "";
    if (site.quote) {
      quote =
        '<div class="rule"><span>❖</span></div>' +
        '<blockquote class="quote">' + esc(site.quote.text) + "</blockquote>" +
        '<div class="quote-attr">— ' + esc(site.quote.attribution) + "</div>";
    }

    var gallery = galleryHTML(site);

    var ext = "";
    if (site.external) {
      ext =
        '<a class="ext-link" href="' + esc(site.external.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/></svg>' +
        esc(site.external.label) + "</a>";
    }

    var nrhp = site.nrhp ? '<div class="nrhp">' + esc(site.nrhp) + "</div>" : "";
    var note = site.contentNote ? '<div class="contentnote">' + esc(site.contentNote) + "</div>" : "";

    // Stop any audio still playing from a previously open placard.
    if (currentAudio) { try { currentAudio.pause(); } catch (e) {} currentAudio = null; }

    var kicker = site.kind === "inception"
      ? '<div class="placard-kicker placard-kicker--inception">' +
          '<span class="placard-incept-badge">' + inceptionBadgeSVG() + "</span>" +
          "Inception · " + esc(site.subtitle) + "</div>"
      : '<div class="placard-kicker"><span class="seg"></span>' + esc(site.siteLabel) +
          " · " + esc(site.subtitle) + "</div>";

    $("#pl-body").innerHTML =
      kicker +
      '<h2 class="placard-name">' + esc(site.name) + "</h2>" +
      '<div class="placard-sub">' + esc(site.city) + ", " + esc(site.stateName) + "</div>" +

      '<div class="placard-meta">' +
        '<span class="meta-pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8" opacity="0"/><path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18Z"/></svg>' + esc(site.era) + "</span>" +
        themes +
      "</div>" +
      '<div class="meta-coord">⌖ ' + fmtCoord(site.coordinates) + "</div>" +

      '<div class="badge-steward">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v5c0 5 3.4 8.3 8 10 4.6-1.7 8-5 8-10V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>' +
        "<div><b>Community-stewarded</b>" +
          "<p>" + esc(site.provenance || "Held with the community it belongs to.") +
          " · Status: " + esc(site.status) + "</p></div>" +
      "</div>" +

      '<div class="section-h">What was made</div>' +
      '<p class="made">' + esc(site.whatIMade) + "</p>" +

      '<div class="section-h">Historical context</div>' +
      '<p class="context">' + esc(site.context) + "</p>" +
      nrhp + note +

      quote +

      '<div class="section-h">Oral history · Soundcestral Remembrance</div>' +
      episodeHTML(site) +

      gallery +
      ext;

    wireAudioPlayer(site);
    wireGallery(site);

    // prev / next
    var i = SITES.indexOf(site);
    var prev = SITES[(i - 1 + SITES.length) % SITES.length];
    var next = SITES[(i + 1) % SITES.length];
    $("#pl-prev-name").textContent = prev.name;
    $("#pl-next-name").textContent = next.name;
    $("#placard-close").focus();
  }

  function selectSite(id, fly) {
    var site = SITES.filter(function (s) { return s.id === id; })[0];
    if (!site) return;
    state.activeId = id;

    Object.keys(markers).forEach(function (k) {
      markers[k].node.classList.toggle("is-active", k === id);
    });
    document.querySelectorAll(".rail-item").forEach(function (n) { n.classList.remove("is-active"); });
    renderList();

    renderPlacard(site);
    $("#placard").classList.add("open");
    $("#scrim").classList.add("open");

    if (fly && map) {
      map.flyTo({
        center: site.coordinates,
        zoom: 14.5,
        speed: 0.9,
        curve: 1.5,
        essential: true,
      });
    }
    if (window.innerWidth <= 860) $("#rail").classList.add("collapsed");
  }

  function closePlacard() {
    $("#placard").classList.remove("open");
    $("#scrim").classList.remove("open");
    state.activeId = null;
    if (currentAudio) { try { currentAudio.pause(); } catch (e) {} currentAudio = null; }
    Object.keys(markers).forEach(function (k) { markers[k].node.classList.remove("is-active"); });
    renderList();
  }
  function stepPlacard(dir) {
    var cur = SITES.filter(function (s) { return s.id === state.activeId; })[0];
    var i = cur ? SITES.indexOf(cur) : 0;
    var nx = SITES[(i + dir + SITES.length) % SITES.length];
    selectSite(nx.id, true);
    $(".placard-scroll").scrollTop = 0;
  }

  /* ---- View toggle ----------------------------------------------------- */
  function setView(v) {
    state.view = v;
    $("#app").dataset.view = v;
    $("#view-map").setAttribute("aria-pressed", v === "map" ? "true" : "false");
    $("#view-archive").setAttribute("aria-pressed", v === "archive" ? "true" : "false");
    if (v === "map" && map) setTimeout(function () { map.resize(); }, 60);
  }

  /* ---- Base map toggle ------------------------------------------------- */
  function setBase(which) {
    var sat = which === "sat";
    map.setLayoutProperty("carto-base", "visibility", sat ? "none" : "visible");
    map.setLayoutProperty("carto-ref", "visibility", sat ? "none" : "visible");
    map.setLayoutProperty("esri", "visibility", sat ? "visible" : "none");
    map.setLayoutProperty("esri-ref", "visibility", sat ? "visible" : "none");
    $("#base-map").setAttribute("aria-pressed", sat ? "false" : "true");
    $("#base-sat").setAttribute("aria-pressed", sat ? "true" : "false");
  }

  /* ---- About modal ----------------------------------------------------- */
  function renderAbout() {
    var p = DATA.project;
    $("#about-by").textContent = p.author + " · " + p.subtitle;
    $("#about-thesis").textContent = p.thesis;

    var terms = p.keyTerms.map(function (t) {
      return '<div class="term"><b>' + esc(t.term) + "</b><span>" + esc(t.note) + "</span></div>";
    }).join("");

    var steward = p.stewardship.map(function (s) {
      return "<li><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'><path d='M12 3 4 6v5c0 5 3.4 8.3 8 10 4.6-1.7 8-5 8-10V6l-8-3Z'/><path d='m9 12 2 2 4-4'/></svg><span>" +
        esc(s) + "</span></li>";
    }).join("");

    var corridor = p.corridor.stops.map(function (s) { return esc(s); })
      .join(' <span class="arrow">→</span> ');

    $("#modal-body").innerHTML =
      "<h3>The method</h3>" +
      '<div class="terms">' + terms + "</div>" +
      "<h3>How the archive is stewarded</h3>" +
      '<ul class="steward-list">' + steward + "</ul>" +
      "<h3>" + esc(p.corridor.label) + "</h3>" +
      '<div class="corridor">' + corridor + "</div>" +
      "<p style='font-size:13px;color:var(--ink-soft);line-height:1.6;margin:16px 0 0'>" +
        esc(p.author) + " — " + esc(p.authorRole) + ".</p>" +
      '<p class="imagery-note">' + esc(p.imageryNote) + "</p>";
  }
  function openModal() { $("#modal-scrim").classList.add("open"); renderAbout(); }
  function closeModal() { $("#modal-scrim").classList.remove("open"); }

  /* ---- Wire up --------------------------------------------------------- */
  function init() {
    map = new maplibregl.Map({
      container: "map",
      style: style,
      center: [-88.5, 32.2],
      zoom: 4.3,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
      maxZoom: 18,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

    map.on("load", function () {
      buildMarkers();
      // Fit to all sites with padding for the rail.
      var b = new maplibregl.LngLatBounds();
      SITES.forEach(function (s) { b.extend(s.coordinates); });
      map.fitBounds(b, {
        padding: { top: 70, bottom: 70, left: window.innerWidth <= 860 ? 50 : 360, right: 90 },
        maxZoom: 6.2,
        duration: 0,
      });
    });

    // Chips
    buildChips("chips-theme", uniq([].concat.apply([], SITES.map(function (s) { return s.themes; }))).sort(), "theme");
    buildChips("chips-era", uniq(SITES.map(function (s) { return s.eraTag; })), "era");
    buildChips("chips-state", uniq(SITES.map(function (s) { return s.stateName; }))
      .map(function (name) { return name; }), "stateF");
    // state chips filter by abbreviation; store full name->abbrev
    document.querySelectorAll("#chips-state .chip").forEach(function (c) {
      var site = SITES.filter(function (s) { return s.stateName === c.dataset.value; })[0];
      c.dataset.value = site ? site.state : c.dataset.value;
      c.textContent = site ? site.stateName : c.textContent;
    });

    applyFilters();

    // Search
    $("#search").addEventListener("input", function (e) {
      state.search = e.target.value.trim();
      applyFilters();
    });

    // View toggle
    $("#view-map").addEventListener("click", function () { setView("map"); });
    $("#view-archive").addEventListener("click", function () { setView("archive"); });

    // Base map
    $("#base-map").addEventListener("click", function () { setBase("map"); });
    $("#base-sat").addEventListener("click", function () { setBase("sat"); });

    // Placard
    $("#placard-close").addEventListener("click", closePlacard);
    $("#scrim").addEventListener("click", closePlacard);
    $("#pl-prev").addEventListener("click", function () { stepPlacard(-1); });
    $("#pl-next").addEventListener("click", function () { stepPlacard(1); });

    // Lightbox (archive gallery viewer)
    $("#lb-close").addEventListener("click", closeLightbox);
    $("#lb-prev").addEventListener("click", function () { stepLightbox(-1); });
    $("#lb-next").addEventListener("click", function () { stepLightbox(1); });
    $("#lightbox").addEventListener("click", function (e) {
      if (e.target === $("#lightbox") || e.target.classList.contains("lb-figure")) closeLightbox();
    });

    // Brand + about
    $("#brand").addEventListener("click", openModal);
    $("#about-btn").addEventListener("click", openModal);
    $("#modal-close").addEventListener("click", closeModal);
    $("#modal-scrim").addEventListener("click", function (e) {
      if (e.target === $("#modal-scrim")) closeModal();
    });

    // Rail collapse (mobile)
    $("#rail-collapse").addEventListener("click", function () {
      var r = $("#rail");
      var col = r.classList.toggle("collapsed");
      this.setAttribute("aria-expanded", col ? "false" : "true");
    });

    // Keyboard
    document.addEventListener("keydown", function (e) {
      // Lightbox captures keys first while it is open.
      if ($("#lightbox").classList.contains("open")) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowRight") { e.preventDefault(); stepLightbox(1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); stepLightbox(-1); }
        return;
      }
      if (e.key === "Escape") {
        if ($("#modal-scrim").classList.contains("open")) closeModal();
        else if ($("#placard").classList.contains("open")) closePlacard();
      } else if ($("#placard").classList.contains("open")) {
        // Don't steal arrow keys from the audio scrubber / player controls.
        if (e.target.closest && e.target.closest(".player")) return;
        if (e.key === "ArrowRight") stepPlacard(1);
        else if (e.key === "ArrowLeft") stepPlacard(-1);
      }
    });

    window.addEventListener("resize", function () {
      if (map && state.view === "map") map.resize();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
