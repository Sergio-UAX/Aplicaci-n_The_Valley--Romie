/* Roomie Map, Marker Clustering, Search-This-Area, Transit Index (Metro & Cercanías) and Nominatim Search */

function buildStationLinesIndex(lines) {
  const index = new Map();
  lines.forEach((line) => {
    line.stations.forEach((name) => {
      if (!index.has(name)) index.set(name, []);
      const arr = index.get(name);
      if (!arr.some((x) => x.id === line.id)) {
        arr.push({ id: line.id, label: line.label, color: line.color });
      }
    });
  });
  return index;
}

const METRO_STATION_LINES = buildStationLinesIndex(METRO_LINES);
const CERCANIAS_STATION_LINES = buildStationLinesIndex(CERCANIAS_LINES);

let isPickingMapPoint = false;
let madridMap = null;
let listingMarkersLayer = null;
let listingMarkersById = new Map();
let metroLayerGroup = null;
let cercaniasLayerGroup = null;
let refPointMarker = null;
let radiusCircle = null;
let routePolyline = null;
let mapBoundsFilter = null;
let isProgrammaticMapMove = false;
let addressSearchTimer = null;
let addressAbortController = null;
let addressResults = [];
let activeSuggestionIndex = -1;
const nominatimCache = new Map();

function haversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function findNearestStation(coords, stationsMap, linesIndex, mode) {
  let bestName = "";
  let bestDist = Infinity;
  for (const [name, pos] of Object.entries(stationsMap)) {
    const d = haversineKm(coords, pos);
    if (d < bestDist) {
      bestDist = d;
      bestName = name;
    }
  }
  const distanceKm = +bestDist.toFixed(2);
  const walkMinutes = Math.max(1, Math.round(bestDist * 15.5));
  const lines = linesIndex.get(bestName) || [];
  return {
    mode,
    icon: mode === "cercanias" ? "🚆" : "🚇",
    name: bestName,
    coords: stationsMap[bestName],
    distanceKm,
    walkMinutes,
    lines
  };
}

function getListingTransitInfo(coords) {
  const nearestMetro = findNearestStation(coords, METRO_STATIONS, METRO_STATION_LINES, "metro");
  const nearestCercanias = findNearestStation(coords, CERCANIAS_STATIONS, CERCANIAS_STATION_LINES, "cercanias");

  if (nearestMetro.distanceKm > 3.5 && nearestCercanias.distanceKm > 3.5) {
    const isVillanuevaArea = haversineKm(coords, [40.449, -3.995]) < 6;
    const isBoadillaArea = haversineKm(coords, [40.405, -3.883]) < 4;
    const isVillaviciosaArea = haversineKm(coords, [40.365, -3.908]) < 5;
    const isParacuellosArea = haversineKm(coords, [40.505, -3.530]) < 4.5;
    let busFallback;
    if (isVillanuevaArea) {
      busFallback = {
        mode: "bus",
        icon: "🚌",
        name: "Bus directo Moncloa / UAX",
        coords,
        distanceKm: 0.2,
        walkMinutes: 3,
        lines: [
          { id: "627", label: "627", color: "#178a44" },
          { id: "581", label: "581", color: "#0b6e4f" }
        ]
      };
    } else if (isBoadillaArea) {
      busFallback = {
        mode: "bus",
        icon: "🚊",
        name: "ML3 / Bus 573 Moncloa",
        coords,
        distanceKm: 0.25,
        walkMinutes: 3,
        lines: [
          { id: "ML3", label: "ML3", color: "#ee2e24" },
          { id: "573", label: "573", color: "#178a44" }
        ]
      };
    } else if (isVillaviciosaArea) {
      busFallback = {
        mode: "bus",
        icon: "🚌",
        name: "Bus directo Príncipe Pío / UEM",
        coords,
        distanceKm: 0.25,
        walkMinutes: 3,
        lines: [
          { id: "518", label: "518", color: "#178a44" },
          { id: "510", label: "510", color: "#0b6e4f" }
        ]
      };
    } else if (isParacuellosArea) {
      busFallback = {
        mode: "bus",
        icon: "🚌",
        name: "Bus 211 / 212 Canillejas",
        coords,
        distanceKm: 0.25,
        walkMinutes: 3,
        lines: [
          { id: "211", label: "211", color: "#178a44" },
          { id: "212", label: "212", color: "#0b6e4f" }
        ]
      };
    } else {
      busFallback = {
        mode: "bus",
        icon: "🚌",
        name: "Bus interurbano Madrid",
        coords,
        distanceKm: 0.3,
        walkMinutes: 4,
        lines: [{ id: "BUS", label: "BUS", color: "#178a44" }]
      };
    }
    return { nearestMetro, nearestCercanias, primaryTransit: busFallback };
  }

  const primary = (nearestMetro.distanceKm <= 1.8 || nearestMetro.distanceKm <= nearestCercanias.distanceKm)
    ? nearestMetro
    : nearestCercanias;
  return { nearestMetro, nearestCercanias, primaryTransit: primary };
}

function renderTransitBadges(lines) {
  return (lines || []).map((l) => {
    const dark = l.id === "L3" || l.id === "C-5" ? " dark-text" : "";
    return `<span class="transit-line-badge${dark}" style="background:${l.color}">${l.label}</span>`;
  }).join("");
}

function setPickingMapPoint(active) {
  isPickingMapPoint = active;
  const btn = $("#pickMapPointBtn");
  if (btn) {
    btn.classList.toggle("active", active);
    btn.textContent = active ? t("map_pick_cancel") : t("map_pick");
  }
  const banner = $("#mapPinBanner");
  if (banner) banner.hidden = !active;
  const mapEl = $("#madridMap");
  if (mapEl) mapEl.classList.toggle("picking-point", active);
}

function setCustomReferencePoint(latlng, label = "", shortLabel = "") {
  const cleanLabel = label || `Punto en mapa (${latlng[0].toFixed(3)}, ${latlng[1].toFixed(3)})`;
  const cleanShort = shortLabel || (label ? label.split(",")[0].trim().slice(0, 18) : "Pin");
  state.referencePoint = {
    mode: "custom",
    presetId: "",
    label: cleanLabel,
    short: cleanShort,
    latlng
  };
  mapBoundsFilter = null;
  syncMapAreaButtons();
  saveState();
  setPickingMapPoint(false);
  setView("search");
  if (madridMap) {
    isProgrammaticMapMove = true;
    madridMap.panTo(latlng);
  }
  showToast(getCurrentLang() === "en" ? `Reference point set: ${cleanLabel}` : `Referencia fijada: ${cleanLabel}`);
}

/* OpenStreetMap Nominatim Address Search (Comunidad de Madrid) */
function searchLocalPlaces(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const matches = [];

  UNIVERSITIES.forEach((u) => {
    if (u.name.toLowerCase().includes(q) || u.short.toLowerCase().includes(q)) {
      matches.push({ title: u.name, subtitle: "Universidad / Campus · Madrid", tag: "Campus", latlng: u.coords, short: u.short });
    }
  });
  Object.values(REFERENCE_PRESETS).forEach((p) => {
    if (p.label.toLowerCase().includes(q) || p.short.toLowerCase().includes(q)) {
      matches.push({ title: p.label, subtitle: p.group, tag: "Zona", latlng: p.latlng, short: p.short });
    }
  });
  Object.entries(METRO_STATIONS).forEach(([name, coords]) => {
    if (name.toLowerCase().includes(q)) {
      const lines = (METRO_STATION_LINES.get(name) || []).map((l) => l.label).join(", ");
      matches.push({ title: `Metro ${name}`, subtitle: `Metro · ${lines}`, tag: "Metro", latlng: coords, short: name });
    }
  });
  Object.entries(CERCANIAS_STATIONS).forEach(([name, coords]) => {
    if (name.toLowerCase().includes(q)) {
      const lines = (CERCANIAS_STATION_LINES.get(name) || []).map((l) => l.label).join(", ");
      matches.push({ title: `Cercanías ${name}`, subtitle: `Renfe · ${lines}`, tag: "Tren", latlng: coords, short: name.split("-")[0] });
    }
  });

  return matches.slice(0, 3);
}

function formatNominatimItem(item) {
  const addr = item.address || {};
  const primary = item.name ||
    [addr.road, addr.house_number].filter(Boolean).join(" ") ||
    (item.display_name || "").split(",")[0].trim();
  const area = addr.suburb || addr.neighbourhood || addr.city_district || addr.city || addr.town || addr.village || "Comunidad de Madrid";
  return {
    title: primary,
    subtitle: `${area} · OpenStreetMap`,
    tag: getCurrentLang() === "en" ? "Street" : "Calle",
    latlng: [parseFloat(item.lat), parseFloat(item.lon)],
    short: primary.slice(0, 18)
  };
}

function hideAddressSuggestions() {
  const box = $("#addressSuggestions");
  const input = $("#addressSearchInput");
  if (box) box.hidden = true;
  if (input) input.setAttribute("aria-expanded", "false");
  activeSuggestionIndex = -1;
}

function renderAddressSuggestions(items, emptyMessage = "") {
  const box = $("#addressSuggestions");
  const input = $("#addressSearchInput");
  if (!box || !input) return;
  addressResults = items;
  activeSuggestionIndex = -1;

  if (!items.length) {
    if (emptyMessage) {
      box.innerHTML = `<div class="address-suggestion-empty">${escapeHtml(emptyMessage)}</div>`;
      box.hidden = false;
      input.setAttribute("aria-expanded", "true");
    } else {
      hideAddressSuggestions();
    }
    return;
  }

  box.innerHTML = items.map((item, idx) => `
    <button type="button" class="address-suggestion-item" role="option" data-addr-idx="${idx}">
      <strong><span class="address-suggestion-tag">${escapeHtml(item.tag)}</span>${escapeHtml(item.title)}</strong>
      <small>${escapeHtml(item.subtitle)}</small>
    </button>
  `).join("");
  box.hidden = false;
  input.setAttribute("aria-expanded", "true");

  box.querySelectorAll("[data-addr-idx]").forEach((btn) => {
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      selectAddressSuggestion(Number(btn.dataset.addrIdx));
    });
  });
}

function selectAddressSuggestion(index) {
  const item = addressResults[index];
  if (!item || !Array.isArray(item.latlng)) return;
  const input = $("#addressSearchInput");
  if (input) input.value = item.title;
  hideAddressSuggestions();
  setCustomReferencePoint(item.latlng, item.title, item.short);
  if (madridMap) {
    isProgrammaticMapMove = true;
    madridMap.setView(item.latlng, 13);
  }
}

async function fetchNominatimMadrid(query) {
  const key = query.trim().toLowerCase();
  if (nominatimCache.has(key)) return nominatimCache.get(key);

  if (addressAbortController) addressAbortController.abort();
  addressAbortController = new AbortController();

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "6");
  url.searchParams.set("countrycodes", "es");
  url.searchParams.set("viewbox", "-4.58,41.16,-3.05,39.88");
  url.searchParams.set("bounded", "1");
  url.searchParams.set("accept-language", getCurrentLang());
  url.searchParams.set("q", query);

  const response = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    signal: addressAbortController.signal
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  const formatted = (Array.isArray(data) ? data : [])
    .filter((d) => d.lat && d.lon)
    .map(formatNominatimItem);
  nominatimCache.set(key, formatted);
  return formatted;
}

function handleAddressInput(rawQuery) {
  const query = rawQuery.trim();
  clearTimeout(addressSearchTimer);
  const spinner = $("#addressSpinner");

  if (query.length < 2) {
    if (spinner) spinner.hidden = true;
    hideAddressSuggestions();
    return;
  }

  const localMatches = searchLocalPlaces(query);
  if (localMatches.length) renderAddressSuggestions(localMatches);

  if (query.length < 3) {
    if (spinner) spinner.hidden = true;
    return;
  }

  addressSearchTimer = setTimeout(async () => {
    if (spinner) spinner.hidden = false;
    try {
      const remote = await fetchNominatimMadrid(query);
      const seen = new Set();
      const merged = [...remote, ...localMatches].filter((item) => {
        const k = item.title.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      }).slice(0, 7);

      if ($("#addressSearchInput")?.value.trim() !== query) return;
      renderAddressSuggestions(
        merged,
        merged.length ? "" : (getCurrentLang() === "en" ? "No matching street found in Madrid region." : "No encontramos esa dirección en la Comunidad de Madrid.")
      );
    } catch (err) {
      if (err && err.name === "AbortError") return;
      if (localMatches.length) renderAddressSuggestions(localMatches);
      else {
        renderAddressSuggestions([], getCurrentLang() === "en"
          ? "Could not reach OpenStreetMap. Pick a preset or pin on the map."
          : "Sin conexión con OpenStreetMap. Prueba un nodo o fija un punto en el mapa.");
      }
    } finally {
      if (spinner) spinner.hidden = true;
    }
  }, 360);
}

/* Map Area Filter Controls */
function syncMapAreaButtons(showSearchBtn = false) {
  const searchBtn = $("#searchMapAreaBtn");
  const clearBtn = $("#clearMapBoundsBtn");
  if (searchBtn) searchBtn.hidden = !showSearchBtn;
  if (clearBtn) clearBtn.hidden = !mapBoundsFilter;
}

function applyCurrentMapBoundsFilter() {
  if (!madridMap) return;
  mapBoundsFilter = madridMap.getBounds();
  syncMapAreaButtons(false);
  if (typeof visibleCardsLimit !== "undefined") visibleCardsLimit = 24;
  setView("search");
  showToast(getCurrentLang() === "en" ? "Filtered to visible map area" : "Filtrado al área visible del mapa");
}

function clearMapBoundsFilter() {
  mapBoundsFilter = null;
  syncMapAreaButtons(false);
  render();
}

/* Leaflet Map Initialization & Clustering */
function initMadridMap() {
  if (typeof L === "undefined" || madridMap || !$("#madridMap")) return;
  const ref = getActiveReferencePoint();
  madridMap = L.map("madridMap", {
    center: ref.latlng,
    zoom: 12,
    minZoom: 9,
    maxZoom: 18,
    zoomControl: false,
    maxBounds: [[39.85, -4.60], [41.15, -3.00]],
    maxBoundsViscosity: 0.8
  });

  const primaryTiles = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: "&copy; Esri, OpenStreetMap"
  }).addTo(madridMap);

  let switchedFallback = false;
  primaryTiles.on("tileerror", () => {
    if (switchedFallback) return;
    switchedFallback = true;
    madridMap.removeLayer(primaryTiles);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(madridMap);
  });

  metroLayerGroup = L.layerGroup().addTo(madridMap);
  cercaniasLayerGroup = L.layerGroup().addTo(madridMap);

  if (typeof L.markerClusterGroup === "function") {
    listingMarkersLayer = L.markerClusterGroup({
      maxClusterRadius: 42,
      spiderfyOnMaxZoom: true,
      showCoverageOnHover: false,
      zoomToBoundsOnClick: true,
      iconCreateFunction: (cluster) => {
        const markers = cluster.getAllChildMarkers();
        const count = markers.length;
        const avgEur = Math.round(
          markers.reduce((sum, m) => sum + (m.options.roomiePrice || 480), 0) / Math.max(1, count)
        );
        return L.divIcon({
          className: "leaflet-div-icon",
          iconSize: [54, 54],
          iconAnchor: [27, 27],
          html: `<div class="roomie-cluster"><strong>${count}</strong><small>~${formatMoney(avgEur)}</small></div>`
        });
      }
    }).addTo(madridMap);
  } else {
    listingMarkersLayer = L.layerGroup().addTo(madridMap);
  }

  madridMap.on("moveend", () => {
    if (isProgrammaticMapMove) {
      isProgrammaticMapMove = false;
      return;
    }
    if (currentView === "search") syncMapAreaButtons(true);
  });

  madridMap.on("click", (e) => {
    if (!isPickingMapPoint) return;
    setCustomReferencePoint([e.latlng.lat, e.latlng.lng]);
  });

  madridMap.on("contextmenu", (e) => {
    setCustomReferencePoint([e.latlng.lat, e.latlng.lng]);
  });
}

function getSelectedKmRadius() {
  const val = $("#proximity").value;
  return val.endsWith("km") ? parseFloat(val) : null;
}

function renderMetroLinesBar() {
  const bar = $("#metroLinesBar");
  const toggleBtn = $("#metroToggleBtn");
  const stateTag = $("#metroStateTag");
  const active = Boolean(state.showMetro);

  if (toggleBtn) {
    toggleBtn.classList.toggle("metro-active", active);
    toggleBtn.setAttribute("aria-pressed", String(active));
  }
  if (stateTag) stateTag.textContent = active ? t("map_state_on") : t("map_state_off");
  if (!bar) return;

  bar.hidden = !active;
  if (!active) return;

  const allLabel = getCurrentLang() === "en" ? "All (1–11)" : "Todas (1–11)";
  const pills = [
    `<button type="button" class="metro-line-pill ${state.activeMetroLine === "all" ? "active" : ""}" data-metro-line="all">${allLabel}</button>`,
    ...METRO_LINES.map((line) =>
      `<button type="button" class="metro-line-pill ${state.activeMetroLine === line.id ? "active" : ""}" data-metro-line="${line.id}"><i style="background:${line.color}"></i>${line.label}</button>`
    )
  ];
  bar.innerHTML = pills.join("");
  bar.querySelectorAll("[data-metro-line]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeMetroLine = btn.dataset.metroLine;
      saveState();
      renderMetroLayer();
    });
  });
}

function renderMetroLayer() {
  renderMetroLinesBar();
  if (!madridMap || !metroLayerGroup) return;
  metroLayerGroup.clearLayers();
  if (!state.showMetro) return;

  const linesToShow = state.activeMetroLine === "all"
    ? METRO_LINES
    : METRO_LINES.filter((l) => l.id === state.activeMetroLine);

  const stationLinesMap = new Map();
  linesToShow.forEach((line) => {
    const coords = line.stations.map((name) => METRO_STATIONS[name]).filter(Boolean);
    if (coords.length >= 2) {
      L.polyline(coords, { color: line.color, weight: 4, opacity: 0.85, lineJoin: "round" }).addTo(metroLayerGroup);
    }
    line.stations.forEach((name) => {
      if (!METRO_STATIONS[name]) return;
      if (!stationLinesMap.has(name)) stationLinesMap.set(name, []);
      const existing = stationLinesMap.get(name);
      if (!existing.some((x) => x.id === line.id)) existing.push(line);
    });
  });

  stationLinesMap.forEach((lines, name) => {
    const pos = METRO_STATIONS[name];
    const primaryColor = lines[0].color;
    const isInterchange = lines.length > 1;
    const icon = L.divIcon({
      className: "leaflet-div-icon",
      iconSize: isInterchange ? [17, 17] : [14, 14],
      iconAnchor: isInterchange ? [8.5, 8.5] : [7, 7],
      html: `<div class="metro-station-pin ${isInterchange ? "interchange" : ""}" style="background:${primaryColor}"></div>`
    });
    const badges = lines.map((l) => `<span style="background:${l.color}">${l.label}</span>`).join("");
    const marker = L.marker(pos, { icon, zIndexOffset: 200 }).addTo(metroLayerGroup);
    marker.bindTooltip(`🚇 ${name} · ${lines.map((l) => l.label).join(", ")}`, { direction: "top", offset: [0, -8] });
    marker.bindPopup(`<div class="metro-popup"><strong>🚇 Metro · ${name}</strong><div class="metro-popup-badges">${badges}</div></div>`);
  });
}

function renderCercaniasLinesBar() {
  const bar = $("#cercaniasLinesBar");
  const toggleBtn = $("#cercaniasToggleBtn");
  const stateTag = $("#cercaniasStateTag");
  const active = Boolean(state.showCercanias);

  if (toggleBtn) {
    toggleBtn.classList.toggle("cercanias-active", active);
    toggleBtn.setAttribute("aria-pressed", String(active));
  }
  if (stateTag) stateTag.textContent = active ? t("map_state_on") : t("map_state_off");
  if (!bar) return;

  bar.hidden = !active;
  if (!active) return;

  const allLabel = getCurrentLang() === "en" ? "All (C-1 to C-10)" : "Todas (C-1 a C-10)";
  const pills = [
    `<button type="button" class="metro-line-pill ${state.activeCercaniasLine === "all" ? "active" : ""}" data-cercanias-line="all">${allLabel}</button>`,
    ...CERCANIAS_LINES.map((line) =>
      `<button type="button" class="metro-line-pill ${state.activeCercaniasLine === line.id ? "active" : ""}" data-cercanias-line="${line.id}"><i style="background:${line.color}"></i>${line.label}</button>`
    )
  ];
  bar.innerHTML = pills.join("");
  bar.querySelectorAll("[data-cercanias-line]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeCercaniasLine = btn.dataset.cercaniasLine;
      saveState();
      renderCercaniasLayer();
    });
  });
}

function renderCercaniasLayer() {
  renderCercaniasLinesBar();
  if (!madridMap || !cercaniasLayerGroup) return;
  cercaniasLayerGroup.clearLayers();
  if (!state.showCercanias) return;

  const linesToShow = state.activeCercaniasLine === "all"
    ? CERCANIAS_LINES
    : CERCANIAS_LINES.filter((l) => l.id === state.activeCercaniasLine);

  const stationLinesMap = new Map();
  linesToShow.forEach((line) => {
    const coords = line.stations.map((name) => CERCANIAS_STATIONS[name]).filter(Boolean);
    if (coords.length >= 2) {
      L.polyline(coords, { color: "#ffffff", weight: 6.5, opacity: 0.72, lineJoin: "round" }).addTo(cercaniasLayerGroup);
      L.polyline(coords, { color: line.color, weight: 4, opacity: 0.92, dashArray: "9 4", lineJoin: "round" }).addTo(cercaniasLayerGroup);
    }
    line.stations.forEach((name) => {
      if (!CERCANIAS_STATIONS[name]) return;
      if (!stationLinesMap.has(name)) stationLinesMap.set(name, []);
      const existing = stationLinesMap.get(name);
      if (!existing.some((x) => x.id === line.id)) existing.push(line);
    });
  });

  stationLinesMap.forEach((lines, name) => {
    const pos = CERCANIAS_STATIONS[name];
    const primaryColor = lines.length > 1 ? "#d62828" : lines[0].color;
    const isInterchange = lines.length > 1;
    const icon = L.divIcon({
      className: "leaflet-div-icon",
      iconSize: isInterchange ? [19, 19] : [15, 15],
      iconAnchor: isInterchange ? [9.5, 9.5] : [7.5, 7.5],
      html: `<div class="cercanias-station-pin ${isInterchange ? "interchange" : ""}" style="background:${primaryColor}">C</div>`
    });
    const badges = lines.map((l) => {
      const darkStyle = l.id === "C-5" ? ";color:#1b221e" : "";
      return `<span style="background:${l.color}${darkStyle}">${l.label}</span>`;
    }).join("");
    const campusNote = CERCANIAS_CAMPUS_NOTES[name]
      ? `<div class="cercanias-popup-campus">🎓 ${CERCANIAS_CAMPUS_NOTES[name]}</div>`
      : "";
    const marker = L.marker(pos, { icon, zIndexOffset: 240 }).addTo(cercaniasLayerGroup);
    marker.bindTooltip(`🚆 ${name} · ${lines.map((l) => l.label).join(", ")}`, { direction: "top", offset: [0, -8] });
    marker.bindPopup(`<div class="metro-popup"><strong>🚆 Cercanías Renfe · ${name}</strong><div class="metro-popup-badges">${badges}</div>${campusNote}</div>`);
  });
}

function highlightListingMarker(listingId) {
  document.querySelectorAll(".price-marker.selected").forEach((el) => el.classList.remove("selected"));
  listingMarkersById.forEach((m) => { if (m.setZIndexOffset) m.setZIndexOffset(0); });
  if (!listingId) return;
  const marker = listingMarkersById.get(listingId);
  if (marker) {
    if (marker.setZIndexOffset) marker.setZIndexOffset(1200);
    const btn = marker.getElement()?.querySelector(".price-marker");
    if (btn) btn.classList.add("selected");
  }
}

function renderMadridMap(list) {
  syncReferencePointUI();
  renderMetroLayer();
  renderCercaniasLayer();
  if (!madridMap) return;

  const ref = getActiveReferencePoint();
  const radiusKm = getSelectedKmRadius();

  if (radiusCircle) {
    madridMap.removeLayer(radiusCircle);
    radiusCircle = null;
  }
  if (radiusKm) {
    radiusCircle = L.circle(ref.latlng, {
      radius: radiusKm * 1000,
      color: "#176b5a",
      weight: 2,
      dashArray: "6 5",
      fillColor: "#176b5a",
      fillOpacity: 0.08
    }).addTo(madridMap);
  }

  const pinIcon = L.divIcon({
    className: "leaflet-div-icon",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `<div class="university-marker ${ref.isCustom ? "custom-pin" : ""}" title="Arrastra para mover el punto de referencia"><span>${ref.isCustom ? "📍" : "🎓"}</span><small>${escapeHtml(ref.short)}</small></div>`
  });

  if (refPointMarker) {
    refPointMarker.setLatLng(ref.latlng);
    refPointMarker.setIcon(pinIcon);
  } else {
    refPointMarker = L.marker(ref.latlng, { icon: pinIcon, draggable: true, zIndexOffset: 500 }).addTo(madridMap);
    refPointMarker.on("dragend", (e) => {
      const pos = e.target.getLatLng();
      setCustomReferencePoint([pos.lat, pos.lng]);
    });
  }

  listingMarkersLayer.clearLayers();
  listingMarkersById.clear();
  const batchMarkers = [];

  list.forEach((l) => {
    const distClass = l.proximity === "medium" ? "medium-dist" : l.proximity === "far" ? "far-dist" : "";
    const privClass = l.public ? "" : "private-marker";
    const icon = L.divIcon({
      className: "leaflet-div-icon",
      iconSize: [58, 28],
      iconAnchor: [29, 14],
      html: `<button type="button" class="price-marker ${distClass} ${privClass}" data-map-id="${l.id}">${formatMoney(l.price)}</button>`
    });
    const marker = L.marker(l.markers, { icon, roomiePrice: l.price });
    marker.on("mouseover", () => {
      highlightListingMarker(l.id);
      drawRouteToListing(l);
    });
    marker.on("mouseout", () => {
      highlightListingMarker(null);
      drawRouteToListing(null);
    });
    marker.on("click", () => {
      highlightListingMarker(l.id);
      drawRouteToListing(l);
      openDetail(l.id);
    });
    listingMarkersById.set(l.id, marker);
    batchMarkers.push(marker);
  });

  if (typeof listingMarkersLayer.addLayers === "function") {
    listingMarkersLayer.addLayers(batchMarkers);
  } else {
    batchMarkers.forEach((m) => m.addTo(listingMarkersLayer));
  }
}

function fitMapToCurrentFilter() {
  if (!madridMap) return;
  isProgrammaticMapMove = true;
  syncMapAreaButtons(false);
  if (radiusCircle) {
    madridMap.fitBounds(radiusCircle.getBounds(), { padding: [24, 24], maxZoom: 13 });
    return;
  }
  const ref = getActiveReferencePoint();
  madridMap.setView(ref.latlng, 12);
}

function drawRouteToListing(listing) {
  if (routePolyline && madridMap) {
    madridMap.removeLayer(routePolyline);
    routePolyline = null;
  }
  if (!listing) {
    $("#mapTooltip").hidden = true;
    return;
  }
  const ref = getActiveReferencePoint();
  if (madridMap) {
    routePolyline = L.polyline([ref.latlng, listing.markers], {
      color: "#ed9a62",
      weight: 3,
      dashArray: "6 5",
      opacity: 0.9
    }).addTo(madridMap);
  }
  const tooltip = $("#mapTooltip");
  const tr = listing.primaryTransit;
  const transitLine = tr ? `<br>${tr.icon} ${escapeHtml(tr.name)} (${tr.walkMinutes} min · ${tr.lines.map((x) => x.label).join(", ")})` : "";
  const fromWord = getCurrentLang() === "en" ? "from" : "desde";
  tooltip.innerHTML = `<strong>${escapeHtml(listing.title)}</strong><br>${listing.distanceKm} km (${listing.commute} min) ${fromWord} ${escapeHtml(ref.short)} · ${formatMoney(listing.price)} · ${listing.compatibility}% ${t("card_compat")}${transitLine}`;
  tooltip.hidden = false;
}

function toggleMetroLayer(forceVal) {
  state.showMetro = typeof forceVal === "boolean" ? forceVal : !state.showMetro;
  saveState();
  renderMetroLayer();
  showToast(state.showMetro
    ? (getCurrentLang() === "en" ? "Metro L1–L11 layer enabled" : "Bocas y rutas de Metro (L1–L11) activadas")
    : (getCurrentLang() === "en" ? "Metro layer hidden" : "Capa de Metro oculta"));
}

function toggleCercaniasLayer(forceVal) {
  state.showCercanias = typeof forceVal === "boolean" ? forceVal : !state.showCercanias;
  saveState();
  renderCercaniasLayer();
  showToast(state.showCercanias
    ? (getCurrentLang() === "en" ? "Cercanías Renfe (C-1 to C-10) enabled" : "Red de Cercanías Renfe (C-1 a C-10) activada")
    : (getCurrentLang() === "en" ? "Cercanías layer hidden" : "Capa de Cercanías oculta"));
}
