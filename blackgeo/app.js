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

  /* ---- Consent-gated Soundcestral player ------------------------------- */
  var WAVE = [];
  (function seedWave() {
    // deterministic pseudo-random heights for a stable waveform look
    var seed = 7;
    for (var i = 0; i < 52; i++) {
      seed = (seed * 9301 + 49297) % 233280;
      var r = seed / 233280;
      var env = Math.sin((i / 52) * Math.PI); // taper ends
      WAVE.push(Math.max(0.16, (0.25 + r * 0.75) * (0.55 + env * 0.65)));
    }
  })();
  function waveformHTML() {
    return WAVE.map(function (h, i) {
      var dim = i > Math.round(WAVE.length * 0.18) ? " dim" : "";
      return '<i class="' + (dim ? "dim" : "") + '" style="height:' + Math.round(h * 100) + '%"></i>';
    }).join("");
  }
  function playerHTML(site) {
    var ep = site.episode || {};
    var stateNote;
    if (ep.state === "consent-review") {
      stateNote =
        '<div class="consent-gate">' +
          '<span class="lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>' +
          '<span class="ct"><b>Playback held pending participant consent.</b> ' + esc(ep.note) + "</span>" +
        "</div>";
    } else {
      stateNote =
        '<div class="consent-gate">' +
          '<span class="lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg></span>' +
          '<span class="ct"><b>Preview only.</b> ' + esc(ep.note) +
          " Community oral histories are governed by participant consent.</span>" +
        "</div>";
    }

    var chapters = "";
    if (ep.chapters && ep.chapters.length) {
      chapters =
        '<div class="chapters"><div class="chapters-h">Chapters</div>' +
        ep.chapters.map(function (c, i) {
          return '<div class="chapter"><span class="ci">' +
            String(i + 1).padStart(2, "0") + "</span><span>" + esc(c) + "</span></div>";
        }).join("") +
        "</div>";
    }

    return (
      '<div class="player">' +
        '<div class="player-head">' +
          '<span class="player-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span>' +
          '<span class="player-head-text">' +
            '<span class="player-label">' + esc(ep.label || "Oral history") + "</span>" +
            '<span class="player-title">' + esc(ep.title || site.name) +
              (ep.runtime ? " · " + esc(ep.runtime) : "") + "</span>" +
          "</span>" +
        "</div>" +
        '<div class="waveform" aria-hidden="true">' + waveformHTML() + "</div>" +
        '<div class="player-seek"><div class="player-track"><span class="played"></span></div>' +
          '<div class="player-time"><span>0:00</span><span>' + esc(ep.runtime || "—") + "</span></div></div>" +
        '<div class="player-transport">' +
          '<button class="player-skip" type="button" disabled aria-label="Back 15 seconds">−15</button>' +
          '<button class="player-play" type="button" disabled aria-label="Playback disabled — consent gated">' +
            '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72L19 12 8 5.14z"/></svg></button>' +
          '<button class="player-skip" type="button" disabled aria-label="Forward 30 seconds">+30</button>' +
        "</div>" +
        stateNote +
        chapters +
      "</div>"
    );
  }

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

    var gallery = "";
    if (site.images && site.images.length) {
      var cls = site.images.length === 1 ? "gallery single" : "gallery";
      gallery =
        '<div class="section-h">Imagery from the archive</div>' +
        '<div class="' + cls + '">' +
        site.images.map(function (im) {
          return '<figure><img src="' + esc(im.src) + '" alt="' + esc(im.caption) +
            '" loading="lazy" /><figcaption>' + esc(im.caption) + "</figcaption></figure>";
        }).join("") +
        "</div>";
    }

    var ext = "";
    if (site.external) {
      ext =
        '<a class="ext-link" href="' + esc(site.external.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/></svg>' +
        esc(site.external.label) + "</a>";
    }

    var nrhp = site.nrhp ? '<div class="nrhp">' + esc(site.nrhp) + "</div>" : "";
    var note = site.contentNote ? '<div class="contentnote">' + esc(site.contentNote) + "</div>" : "";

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

      '<div class="section-h">Oral history · Soundcestral</div>' +
      playerHTML(site) +

      gallery +
      ext;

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
      if (e.key === "Escape") {
        if ($("#modal-scrim").classList.contains("open")) closeModal();
        else if ($("#placard").classList.contains("open")) closePlacard();
      } else if ($("#placard").classList.contains("open")) {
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
