/* Roomie Core App: State, 148 Listings Pagination, Roommates Tab, Budget Planner, Share/URL State, Fav Tracker, Verification & Host Pro */

const DEFAULT_STATE = {
  lang: "es",
  currency: "EUR",
  university: "complutense",
  referencePoint: { mode: "university", presetId: "sol", label: "", short: "", latlng: null },
  showMetro: false,
  activeMetroLine: "all",
  showCercanias: false,
  activeCercaniasLine: "all",
  favorites: [1, 3],
  favMeta: {},
  compareIds: null,
  groupMateIds: [],
  budgetPrefs: { transit: 20, food: 220 },
  unlockedPrivateIds: [],
  customListings: [],
  customReviews: {},
  checklist: { video_check: true },
  visits: [],
  hostSubscription: "pro",
  profile: {
    name: "Ana Martín",
    initials: "AM",
    universityLabel: "Estudiante verificada · UCM",
    anonymousMode: false,
    photo: true,
    university: true,
    contact: false,
    schedule: "balanced",
    cleanliness: "high",
    vibe: "balanced",
    pets: "ok",
    smoking: "no",
    houseEnv: "any",
    languages: ["ES", "EN"],
    verification: {
      verified: true,
      method: "email",
      email: "ana.martin@ucm.es",
      docName: "",
      institution: "UCM"
    }
  },
  threads: {
    1: {
      listingId: 1,
      host: INITIAL_LISTINGS[0].host,
      listingTitle: INITIAL_LISTINGS[0].title,
      unread: 1,
      messages: [
        { sender: "received", text: "¡Hola! Vi que te interesa la habitación en Moncloa. ¿Acabas de llegar a Madrid o ya estás por aquí?", time: "Hoy, 10:32" }
      ]
    },
    3: {
      listingId: 3,
      host: INITIAL_LISTINGS[2].host,
      listingTitle: INITIAL_LISTINGS[2].title,
      unread: 0,
      messages: [
        { sender: "sent", text: "Hola Sofía, ¿el balcón da a calle tranquila?", time: "Ayer, 18:15" },
        { sender: "received", text: "¡Sí! Es semipeatonal y apenas hay ruido por la noche. Si quieres hacemos videollamada o visita.", time: "Ayer, 18:21" }
      ]
    }
  }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    const mergedProfile = {
      ...DEFAULT_STATE.profile,
      ...(parsed.profile || {}),
      languages: Array.isArray(parsed.profile?.languages) ? parsed.profile.languages : [...DEFAULT_STATE.profile.languages],
      verification: { ...DEFAULT_STATE.profile.verification, ...(parsed.profile?.verification || {}) }
    };
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      referencePoint: { ...DEFAULT_STATE.referencePoint, ...(parsed.referencePoint || {}) },
      favMeta: parsed.favMeta || {},
      groupMateIds: Array.isArray(parsed.groupMateIds) ? parsed.groupMateIds : [],
      budgetPrefs: { ...DEFAULT_STATE.budgetPrefs, ...(parsed.budgetPrefs || {}) },
      checklist: { ...DEFAULT_STATE.checklist, ...(parsed.checklist || {}) },
      visits: Array.isArray(parsed.visits) ? parsed.visits : [],
      profile: mergedProfile,
      threads: parsed.threads || structuredClone(DEFAULT_STATE.threads)
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

let state = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast(getCurrentLang() === "en"
      ? "Local storage full: try fewer or smaller photos."
      : "Almacenamiento local lleno: reduce el número o tamaño de fotos.");
  }
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

const $ = (s) => document.querySelector(s);
const grid = $("#listingGrid");

let currentView = "search";
let visibleCardsLimit = 24;
let activeDetailId = null;
let activePhotoIndex = 0;
let activeThreadId = null;
let activeVisitListingId = null;
let matesCampusScope = "all";
let matesOriginFilter = "all";
let mobileMapMode = false;
let videoTimer = null;
let videoStep = 0;
let videoPlaying = false;
let compareCollapsed = false;
let uploadedPublishPhotos = [];
const translatedMessages = new Set();

/* Data Enrichment, International Meta & Rich Compatibility */
function getAllListings() {
  const combined = [...state.customListings, ...INITIAL_LISTINGS];
  return combined.map(enrichListing);
}

function getSelectedUniversity() {
  return UNIVERSITIES.find((u) => u.id === state.university) || UNIVERSITIES[0];
}

function getListingCoords(listing) {
  const m = listing.markers;
  if (Array.isArray(m) && m.length === 2 && m[0] >= 39 && m[0] <= 42 && m[1] >= -5 && m[1] <= -2) {
    return m;
  }
  return ZONE_COORDS[listing.zone] || [40.4168, -3.7038];
}

function getActiveReferencePoint() {
  const rp = state.referencePoint || DEFAULT_STATE.referencePoint;
  if (rp.mode === "preset" && REFERENCE_PRESETS[rp.presetId]) {
    const preset = REFERENCE_PRESETS[rp.presetId];
    return { ...preset, mode: "preset", presetId: rp.presetId, isCustom: true };
  }
  if (rp.mode === "custom" && Array.isArray(rp.latlng) && rp.latlng.length === 2) {
    const [lat, lng] = rp.latlng;
    const label = rp.label || `Punto fijado (${lat.toFixed(3)}, ${lng.toFixed(3)})`;
    const short = rp.short || (rp.label ? rp.label.split(",")[0].slice(0, 18) : "Pin");
    return { label, short, latlng: rp.latlng, mode: "custom", isCustom: true };
  }
  const uni = getSelectedUniversity();
  return { label: uni.name, short: uni.short, latlng: uni.coords, mode: "university", isCustom: false };
}

function computeCommute(listing, refPoint) {
  const coords = getListingCoords(listing);
  const distanceKm = +haversineKm(coords, refPoint.latlng).toFixed(1);
  const minutes = Math.max(5, Math.min(70, Math.round(4 + distanceKm * 2.8)));
  const proximity = minutes <= 15 ? "near" : minutes <= 25 ? "medium" : "far";
  return { commute: minutes, distanceKm, proximity };
}

function getListingStayMeta(listing) {
  const availStr = (listing.specs?.available || "").toLowerCase();
  const availabilityType = listing.availabilityType ||
    (availStr.includes("sept") || availStr.includes("agosto") || availStr.includes("octub") ? "september" : "now");

  let minStayMonths = Number(listing.minStayMonths);
  if (!Number.isFinite(minStayMonths) || minStayMonths <= 0) {
    const match = String(listing.conditions?.minStay || "").match(/(\d+)/);
    minStayMonths = match ? Number(match[1]) : 5;
  }
  const acceptsSemester = minStayMonths <= 5;
  const availabilityLabel = availabilityType === "now"
    ? (getCurrentLang() === "en" ? "Available now" : "Disponible ya")
    : (getCurrentLang() === "en" ? "Sept / Fall" : (listing.specs?.available || "Septiembre"));
  return { availabilityType, minStayMonths, acceptsSemester, availabilityLabel };
}

function isInternationalReady(listing) {
  return Boolean(listing.empadronamiento && listing.englishHost && listing.noGuarantor);
}

function computeCompatibility(listing) {
  const p = state.profile;
  const lp = listing.profile || { schedule: "balanced", cleanliness: "medium", vibe: "balanced", pets: "ok", smoking: "no", houseEnv: "mixed", languages: ["ES"] };
  const userLangs = Array.isArray(p.languages) && p.languages.length ? p.languages : ["ES"];
  const listingLangs = listing.languages || lp.languages || ["ES"];
  const sharedLangs = userLangs.filter((l) => listingLangs.includes(l));

  let score = 68;
  if (listing.housingType === "solo") {
    score += p.vibe === "quiet" ? 16 : 10;
    if (listing.bills) score += 4;
    if (listing.verified) score += 4;
    if (sharedLangs.length) score += 4;
    if (p.smoking === "no" && (listing.smoking || "no") === "no") score += 3;
    return Math.min(99, score);
  }

  if (p.schedule === lp.schedule) score += 7;
  else if (p.schedule === "balanced" || lp.schedule === "balanced") score += 3;
  if (p.cleanliness === lp.cleanliness) score += 7;
  else if (p.cleanliness === "medium" || lp.cleanliness === "medium") score += 3;
  if (p.vibe === lp.vibe) score += 5;
  else if (p.vibe === "balanced" || lp.vibe === "balanced") score += 2;
  if (p.pets === lp.pets || lp.pets === "ok") score += 3;

  const lSmoke = listing.smoking || lp.smoking || "no";
  if (p.smoking === lSmoke) score += 4;
  else if (p.smoking === "no" && lSmoke === "ok") score -= 5;
  else score += 1;

  const lEnv = listing.houseEnv || lp.houseEnv || "mixed";
  if (p.houseEnv === "any" || p.houseEnv === lEnv || lEnv === "mixed") score += 3;

  if (sharedLangs.length >= 2) score += 5;
  else if (sharedLangs.length === 1) score += 3;

  return Math.min(99, Math.max(60, score));
}

function computeRoommateMatch(seeker) {
  const p = state.profile;
  const userLangs = Array.isArray(p.languages) && p.languages.length ? p.languages : ["ES"];
  const sharedLangs = userLangs.filter((l) => (seeker.languages || ["ES"]).includes(l));
  let score = 69;
  if (seeker.universityId === state.university) score += 8;
  if (p.schedule === seeker.schedule) score += 6;
  else if (p.schedule === "balanced" || seeker.schedule === "balanced") score += 3;
  if (p.cleanliness === seeker.cleanliness) score += 6;
  if (p.vibe === seeker.vibe) score += 4;
  if (p.pets === seeker.pets || seeker.pets === "ok") score += 2;
  if (p.smoking === seeker.smoking) score += 4;
  if (sharedLangs.length >= 2) score += 5;
  else if (sharedLangs.length === 1) score += 3;
  return Math.min(99, Math.max(62, score));
}

function getCompatibilityReasons(listing) {
  const en = getCurrentLang() === "en";
  if (listing.housingType === "solo") {
    return [
      en ? "✓ Full privacy (entire studio)" : "✓ Privacidad total sin compartir",
      listing.bills ? (en ? "✓ All bills included" : "✓ Gastos cerrados") : (en ? "✓ Transparent contract" : "✓ Contrato transparente"),
      listing.empadronamiento ? (en ? "✓ Empadronamiento included" : "✓ Empadronamiento garantizado") : (en ? "✓ Verified host" : "✓ Host verificado")
    ];
  }
  const p = state.profile;
  const lp = listing.profile || {};
  const reasons = [];
  if (p.schedule === lp.schedule || lp.schedule === "balanced") reasons.push(en ? "✓ Matching schedule" : "✓ Horario compatible");
  if (p.cleanliness === lp.cleanliness || lp.cleanliness === "medium") reasons.push(en ? "✓ Similar tidiness" : "✓ Orden similar");
  if (p.vibe === lp.vibe || lp.vibe === "balanced") reasons.push(en ? "✓ Matching house vibe" : "✓ Ambiente afín");
  if ((p.smoking || "no") === (listing.smoking || "no")) reasons.push(en ? "✓ Smoking preference match" : "✓ Preferencia tabaco afín");
  const userLangs = p.languages || ["ES"];
  const shared = userLangs.filter((l) => (listing.languages || ["ES"]).includes(l));
  if (shared.length) reasons.push(en ? `✓ Shared languages (${shared.join("/")})` : `✓ Idiomas en común (${shared.join("/")})`);
  return reasons.length ? reasons : [en ? "✓ Verified student profile" : "✓ Perfil estudiantil verificado"];
}

function enrichListing(raw) {
  const ref = getActiveReferencePoint();
  const coords = getListingCoords(raw);
  const { commute, distanceKm, proximity } = computeCommute(raw, ref);
  const { nearestMetro, nearestCercanias, primaryTransit } = getListingTransitInfo(coords);
  const stayMeta = getListingStayMeta(raw);
  const compatibility = computeCompatibility(raw);
  const extraReviews = state.customReviews[raw.id] || [];
  const reviews = [...extraReviews, ...(raw.reviews || [])];
  const unlocked = raw.public || raw.isMine || state.unlockedPrivateIds.includes(raw.id);
  return {
    ...raw,
    empadronamiento: Boolean(raw.empadronamiento),
    bilingualContract: Boolean(raw.bilingualContract),
    englishHost: Boolean(raw.englishHost),
    noGuarantor: Boolean(raw.noGuarantor),
    languages: raw.languages || ["ES"],
    smoking: raw.smoking || "no",
    houseEnv: raw.houseEnv || "mixed",
    internationalReady: isInternationalReady(raw),
    markers: coords,
    commute,
    distanceKm,
    proximity,
    nearestMetro,
    nearestCercanias,
    primaryTransit,
    stayMeta,
    compatibility,
    reviews,
    unlocked
  };
}

function getMonthlyCostInfo(listing) {
  const estimatedBills = listing.bills ? 0 : 45;
  const totalMonthly = listing.price + estimatedBills;
  const summaryLabel = listing.bills
    ? t("card_bills_incl")
    : t("card_bills_est", { bills: formatMoney(estimatedBills), total: formatMoney(totalMonthly) });
  return { estimatedBills, totalMonthly, summaryLabel };
}

function getBookingFee(listing) {
  const en = getCurrentLang() === "en";
  if (listing.pro) {
    return { rate: 0, amount: 0, label: en ? `${formatMoney(0)} (included in Host Pro)` : `${formatMoney(0)} (incluida en Host Pro)` };
  }
  const amount = Math.round(listing.price * 0.04);
  return { rate: 0.04, amount, label: en ? `${formatMoney(amount)} (4% Roomie escrow)` : `${formatMoney(amount)} (4% protección Roomie)` };
}

function getFavMeta(listingId) {
  const meta = (state.favMeta && state.favMeta[listingId]) || {};
  return { status: meta.status || "todo", note: meta.note || "" };
}

function getFavStatusLabel(statusKey) {
  const map = {
    todo: t("fav_status_todo"),
    contacted: t("fav_status_contacted"),
    visit: t("fav_status_visit"),
    finalist: t("fav_status_finalist"),
    discarded: t("fav_status_discarded")
  };
  return map[statusKey] || map.todo;
}

/* Locale & Currency Synchronization (100% ES / EN) */
function updateBudgetOptions() {
  const sel = $("#budget");
  if (!sel) return;
  const current = sel.value || "1200";
  const tiers = [1200, 420, 480, 550, 650, 800, 1000];
  sel.innerHTML = tiers.map((v) =>
    v === 1200
      ? `<option value="1200">${t("budget_any")}</option>`
      : `<option value="${v}">${t("budget_upto", { price: formatMoney(v) })}</option>`
  ).join("");
  sel.value = current;
}

function renderAiSuggestions() {
  const box = $("#aiSuggestions");
  if (!box) return;
  const en = getCurrentLang() === "en";
  const chips = en
    ? [
        { q: "Moving from abroad, need empadronamiento & English host", l: "🌍 Moving from abroad" },
        { q: "Looking for Erasmus 4-5 month flat", l: "🎓 Erasmus 4–5 mo" },
        { q: "Find roommates for my campus", l: "👥 Find roommates" },
        { q: "Entire studio without sharing", l: "Solo studio" },
        { q: "Cheap flat with bills included", l: "Budget & bills incl." }
      ]
    : [
        { q: "Vengo del extranjero y busco empadronamiento e inglés", l: "🌍 Vengo del extranjero" },
        { q: "Busco piso Erasmus 4-5 meses", l: "🎓 Erasmus 4–5m" },
        { q: "Quiero encontrar compañeros de piso para formar grupo", l: "👥 Buscar compañeros" },
        { q: "Quiero vivir sin compartir, ¿qué estudios hay?", l: "Sin compartir" },
        { q: "Busco algo barato con gastos incluidos por dinero", l: "Barato y gastos incl." }
      ];
  box.innerHTML = chips.map((c) => `<button type="button" data-ai="${escapeHtml(c.q)}">${escapeHtml(c.l)}</button>`).join("");
  box.querySelectorAll("[data-ai]").forEach((b) => b.addEventListener("click", () => handleAiQuery(b.dataset.ai)));
}

function applyLocaleUI() {
  document.documentElement.lang = getCurrentLang();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.dataset.i18nPlaceholder;
    if (key) el.placeholder = t(key);
  });
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    const active = btn.dataset.lang === getCurrentLang();
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  if ($("#currencySelect")) $("#currencySelect").value = getCurrentCurrency();
  const budgetPill = document.querySelector('[data-quick-filter="budget480"]');
  if (budgetPill) budgetPill.textContent = getCurrentLang() === "en" ? `Up to ${formatMoney(480)}/mo` : `Hasta ${formatMoney(480)}/mes`;
  if ($("#mobileMapToggle")) {
    $("#mobileMapToggle").textContent = mobileMapMode ? t("mobile_show_list") : t("mobile_show_map");
  }

  updateBudgetOptions();
  populateReferencePoints();
  renderChatQuickReplies();
  renderAiSuggestions();
  updatePublishPlanPerk($("#publishHostPlan")?.value || "free");
  if ($("#aiMessages") && !$("#aiMessages").children.length) {
    appendAiMessage(t("ai_greeting", { n: getAllListings().length }));
  }
}

function setLanguage(lang) {
  state.lang = lang === "en" ? "en" : "es";
  saveState();
  applyLocaleUI();
  render();
  if (!$("#detailBackdrop").hidden && activeDetailId) openDetail(activeDetailId);
  if (!$("#hostPanelBackdrop").hidden) renderHostPanel();
  if (!$("#arrivalBackdrop").hidden) renderMadridChecklist();
  if (!$("#chatBackdrop").hidden && activeThreadId) openThread(activeThreadId);
  if (!$("#shareBackdrop").hidden && activeDetailId) openShareModal(activeDetailId);
  showToast(state.lang === "en" ? "Language switched to English" : "Idioma cambiado a Español");
}

function setCurrency(code) {
  state.currency = CURRENCY_CONFIG[code] ? code : "EUR";
  saveState();
  applyLocaleUI();
  render();
  if (!$("#detailBackdrop").hidden && activeDetailId) openDetail(activeDetailId);
  if (!$("#hostPanelBackdrop").hidden) renderHostPanel();
  if (!$("#shareBackdrop").hidden && activeDetailId) openShareModal(activeDetailId);
  showToast(getCurrentLang() === "en" ? `Prices shown in ${state.currency} (approx.)` : `Precios orientativos en ${state.currency}`);
}

/* Populate Dropdowns */
function buildUniversityOptions() {
  const groups = {};
  UNIVERSITIES.forEach((u) => {
    if (!groups[u.group]) groups[u.group] = [];
    groups[u.group].push(u);
  });
  return Object.entries(groups).map(([group, items]) =>
    `<optgroup label="${group}">${items.map((u) => `<option value="${u.id}">${u.name}</option>`).join("")}</optgroup>`
  ).join("");
}

function populateUniversities() {
  const markup = buildUniversityOptions();
  $("#university").innerHTML = markup;
  $("#university").value = state.university;
  const arrivalSelect = $("#arrivalUniversity");
  if (arrivalSelect) {
    arrivalSelect.innerHTML = markup;
    arrivalSelect.value = state.university;
  }
}

function populateReferencePoints() {
  const groups = {};
  Object.entries(REFERENCE_PRESETS).forEach(([id, item]) => {
    if (!groups[item.group]) groups[item.group] = [];
    groups[item.group].push({ id, ...item });
  });
  const en = getCurrentLang() === "en";
  const groupHtml = Object.entries(groups).map(([group, items]) =>
    `<optgroup label="${group}">${items.map((p) => `<option value="${p.id}">📍 ${p.label}</option>`).join("")}</optgroup>`
  ).join("");
  $("#refPointSelect").innerHTML =
    `<option value="university">🎓 ${en ? "Selected campus" : "Campus seleccionado"}</option>` +
    groupHtml +
    `<option value="pick-on-map">🗺️ ${en ? "Pin point on map..." : "Fijar punto en el mapa..."}</option>`;
  syncReferencePointUI();
}

function syncReferencePointUI() {
  const ref = getActiveReferencePoint();
  const select = $("#refPointSelect");
  if (!select) return;
  let customOpt = select.querySelector('option[value="custom"]');
  if (ref.mode === "custom") {
    if (!customOpt) {
      customOpt = document.createElement("option");
      customOpt.value = "custom";
      select.insertBefore(customOpt, select.querySelector('option[value="pick-on-map"]'));
    }
    customOpt.textContent = `📌 ${ref.label}`;
    select.value = "custom";
  } else {
    if (customOpt) customOpt.remove();
    select.value = ref.mode === "preset" ? ref.presetId : "university";
  }
  $("#resetMapPointBtn").hidden = !ref.isCustom;
}

/* Filtering, Sorting & Comparator */
function proximityLabel(value) {
  if (value === "near") return `<span class="prox-dot near">${t("prox_dot_near")}</span>`;
  if (value === "medium") return `<span class="prox-dot medium">${t("prox_dot_medium")}</span>`;
  return `<span class="prox-dot far">${t("prox_dot_far")}</span>`;
}

function getFilteredListings() {
  const all = getAllListings();
  const favorites = new Set(state.favorites);
  if (currentView === "favorites") {
    return sortListings(all.filter((l) => favorites.has(l.id)));
  }

  const proximity = $("#proximity").value;
  const maxKm = proximity.endsWith("km") ? parseFloat(proximity) : null;
  const maxPrice = Number($("#budget").value);
  const availability = $("#filterAvailability")?.value || "all";
  const stay = $("#filterStay")?.value || "all";
  const checked = [...document.querySelectorAll("#filters input[value]:checked")].map((i) => i.value);

  const filtered = all.filter((l) => {
    if (mapBoundsFilter && currentView === "search" && !mapBoundsFilter.contains(l.markers)) return false;
    if (maxKm !== null && l.distanceKm > maxKm) return false;
    if (maxKm === null && proximity !== "all" && l.proximity !== proximity) return false;
    if (l.price > maxPrice) return false;
    if (availability !== "all" && l.stayMeta.availabilityType !== availability) return false;
    if (stay === "semester" && !l.stayMeta.acceptsSemester) return false;
    if (stay === "full-year" && l.stayMeta.minStayMonths < 6) return false;
    if (checked.includes("shared") && !checked.includes("solo") && l.housingType !== "shared") return false;
    if (checked.includes("solo") && !checked.includes("shared") && l.housingType !== "solo") return false;
    if (checked.includes("verified") && !l.verified) return false;
    if (checked.includes("public") && !checked.includes("private") && !l.public) return false;
    if (checked.includes("private") && !checked.includes("public") && l.public) return false;
    if (checked.includes("bills") && !l.bills) return false;
    if (checked.includes("video") && !l.video) return false;
    if (checked.includes("empadronamiento") && !l.empadronamiento) return false;
    if (checked.includes("bilingual") && !l.bilingualContract) return false;
    if (checked.includes("englishHost") && !l.englishHost) return false;
    if (checked.includes("noGuarantor") && !l.noGuarantor) return false;
    if (checked.includes("noSmoking") && l.smoking !== "no") return false;
    return true;
  });

  return sortListings(filtered);
}

function sortListings(list) {
  const mode = $("#sortBy").value;
  const copy = [...list];
  if (mode === "price-asc") return copy.sort((a, b) => a.price - b.price);
  if (mode === "price-desc") return copy.sort((a, b) => b.price - a.price);
  if (mode === "commute") return copy.sort((a, b) => a.distanceKm - b.distanceKm);
  return copy.sort((a, b) => b.compatibility - a.compatibility);
}

function syncCompareIds(favList) {
  const validIds = new Set(favList.map((l) => l.id));
  if (!Array.isArray(state.compareIds)) {
    state.compareIds = favList.slice(0, Math.min(3, favList.length)).map((l) => l.id);
    return;
  }
  state.compareIds = state.compareIds.filter((id) => validIds.has(id)).slice(0, 3);
}

function toggleCompareListing(id) {
  const current = Array.isArray(state.compareIds) ? [...state.compareIds] : [];
  const idx = current.indexOf(id);
  if (idx >= 0) {
    current.splice(idx, 1);
    state.compareIds = current;
  } else {
    if (current.length >= 3) {
      showToast(getCurrentLang() === "en" ? "You can compare up to 3 listings at once" : "Puedes comparar un máximo de 3 pisos a la vez");
      return;
    }
    state.compareIds = [...current, id];
  }
  saveState();
  render();
}

function copyTextToClipboard(text, okMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => showToast(okMsg));
  } else {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.append(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
    showToast(okMsg);
  }
}

function copyComparisonSummary(selectedListings) {
  const ref = getActiveReferencePoint();
  const en = getCurrentLang() === "en";
  const lines = [
    en ? `🏠 Roomie Madrid Comparison (from ${ref.short}):` : `🏠 Comparativa Roomie Madrid (desde ${ref.short}):`,
    ...selectedListings.map((l, i) => {
      const c = getMonthlyCostInfo(l);
      const tr = l.primaryTransit;
      return `${i + 1}. ${l.title} — ${formatMoney(c.totalMonthly)}/${en ? "mo" : "mes"} (${l.distanceKm} km, ${tr.icon} ${tr.name} ${tr.walkMinutes}m, ${l.compatibility}% match${l.empadronamiento ? ", Empadronamiento" : ""})`;
    })
  ];
  copyTextToClipboard(lines.join("\n"), en ? "Comparison summary copied for WhatsApp!" : "Resumen comparativo copiado para WhatsApp");
}

function renderFavoritesComparator(favList) {
  const panel = $("#comparePanel");
  if (!panel) return;
  if (currentView !== "favorites" || favList.length === 0) {
    panel.hidden = true;
    panel.innerHTML = "";
    return;
  }

  syncCompareIds(favList);
  panel.hidden = false;

  if (favList.length < 2) {
    panel.innerHTML = `
      <div class="compare-header">
        <div>
          <h3>${t("compare_title", { n: favList.length })}</h3>
          <p>${t("compare_sub", { ref: escapeHtml(getActiveReferencePoint().short) })}</p>
        </div>
      </div>
      <div class="compare-hint-box">
        <span>${t("compare_hint_one")}</span>
        <button type="button" class="secondary-button" id="compareExploreBtn">${t("compare_explore")}</button>
      </div>`;
    $("#compareExploreBtn")?.addEventListener("click", () => setView("search"));
    return;
  }

  const ref = getActiveReferencePoint();
  const selectedListings = state.compareIds.map((id) => favList.find((l) => l.id === id)).filter(Boolean);

  const selectorPills = favList.map((l) => {
    const active = state.compareIds.includes(l.id);
    const shortTitle = escapeHtml(l.title.length > 26 ? `${l.title.slice(0, 26)}…` : l.title);
    return `<button type="button" class="compare-pill ${active ? "selected" : ""}" data-compare-pill="${l.id}">${active ? "✓" : "+"} ${shortTitle} (${formatMoney(l.price)})</button>`;
  }).join("");

  let bodyHtml = "";
  if (compareCollapsed) {
    bodyHtml = "";
  } else if (selectedListings.length < 2) {
    bodyHtml = `<div class="compare-hint-box"><span>${t("compare_hint_select")}</span></div>`;
  } else {
    const costs = selectedListings.map((l) => getMonthlyCostInfo(l));
    const minTotalCost = Math.min(...costs.map((c) => c.totalMonthly));
    const minDist = Math.min(...selectedListings.map((l) => l.distanceKm));
    const maxCompat = Math.max(...selectedListings.map((l) => l.compatibility));
    const en = getCurrentLang() === "en";

    const headerCols = selectedListings.map((l) => `
      <th>
        <div class="compare-col-head">
          <div class="compare-thumb" style="background-image:url('${l.images[0]}')">
            <button type="button" class="compare-remove" data-compare-remove="${l.id}" aria-label="Quitar">×</button>
          </div>
          <span class="compare-col-title">${escapeHtml(l.title)}</span>
          <span class="compare-col-sub">${escapeHtml(l.unlocked ? l.district : ZONE_LABELS[l.zone] || l.district)}</span>
        </div>
      </th>`).join("");

    const costCols = selectedListings.map((l, idx) => {
      const c = costs[idx];
      const best = c.totalMonthly === minTotalCost;
      return `<td class="${best ? "compare-best" : ""}">
        <strong>${formatMoney(c.totalMonthly)}/${en ? "mo" : "mes"}</strong><br>
        <small style="color:var(--muted)">${formatMoney(l.price)} ${l.bills ? (en ? "· bills incl." : "· gastos incl.") : `+ ~${formatMoney(c.estimatedBills)}`}</small>
        ${best ? `<br><span class="compare-best-tag">${t("compare_best_price")}</span>` : ""}
      </td>`;
    }).join("");

    const distCols = selectedListings.map((l) => {
      const best = l.distanceKm === minDist;
      return `<td class="${best ? "compare-best" : ""}">
        <strong>${l.distanceKm} km · ${l.commute} min</strong><br>
        ${proximityLabel(l.proximity)}
        ${best ? `<br><span class="compare-best-tag">${t("compare_best_dist")}</span>` : ""}
      </td>`;
    }).join("");

    const transitCols = selectedListings.map((l) => {
      const tr = l.primaryTransit;
      return `<td>
        <strong>${tr.icon} ${escapeHtml(tr.name)}</strong><br>
        <small style="color:var(--muted)">${tr.walkMinutes} min ${en ? "walk" : "a pie"}</small>
        <div class="transit-badges" style="margin-top:4px">${renderTransitBadges(tr.lines)}</div>
      </td>`;
    }).join("");

    const intlCols = selectedListings.map((l) => {
      const tags = [
        l.empadronamiento ? `<span class="intl-tag emp">${t("card_empadron")}</span>` : "",
        l.englishHost ? `<span class="intl-tag">${t("card_en_host")}</span>` : "",
        l.bilingualContract ? `<span class="intl-tag">${t("card_bilingual")}</span>` : "",
        l.noGuarantor ? `<span class="intl-tag nog">${t("card_no_guarantor")}</span>` : ""
      ].filter(Boolean).join(" ");
      return `<td><div class="card-intl-strip" style="margin:0">${tags || '<small style="color:var(--muted)">ES</small>'}</div></td>`;
    }).join("");

    const stayCols = selectedListings.map((l) => `
      <td><strong>${escapeHtml(l.stayMeta.availabilityLabel)}</strong><br><small style="color:var(--muted)">${en ? "Min." : "Mín."} ${l.stayMeta.minStayMonths} ${en ? "mo" : "meses"}</small></td>`).join("");

    const depositCols = selectedListings.map((l) => {
      const fee = getBookingFee(l);
      return `<td><strong>${escapeHtml(l.conditions?.deposit || "1 mes")}</strong><br><small style="color:var(--muted)">${escapeHtml(fee.label)}</small></td>`;
    }).join("");

    const statusCols = selectedListings.map((l) => {
      const meta = getFavMeta(l.id);
      return `<td><strong>${escapeHtml(getFavStatusLabel(meta.status))}</strong>${meta.note ? `<br><small style="color:var(--muted)">"${escapeHtml(meta.note)}"</small>` : ""}</td>`;
    }).join("");

    const compatCols = selectedListings.map((l) => {
      const best = l.compatibility === maxCompat;
      return `<td class="${best ? "compare-best" : ""}">
        <strong>${l.compatibility}% ${t("card_compat")}</strong><br>
        <small style="color:var(--muted)">${(l.languages || ["ES"]).join(" / ")}</small>
        ${best ? `<br><span class="compare-best-tag">${t("compare_best_match")}</span>` : ""}
      </td>`;
    }).join("");

    const actionCols = selectedListings.map((l) => `
      <td><div class="compare-actions-cell">
        <button type="button" class="secondary-button" data-compare-detail="${l.id}">${t("btn_view_detail")}</button>
        <button type="button" class="primary-button" style="width:auto;height:auto" data-compare-chat="${l.id}">${t("btn_chat")}</button>
      </div></td>`).join("");

    bodyHtml = `
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead><tr><th>${t("compare_col_criteria")}</th>${headerCols}</tr></thead>
          <tbody>
            <tr><th>${t("compare_row_cost")}</th>${costCols}</tr>
            <tr><th>${t("compare_row_dist", { ref: escapeHtml(ref.short) })}</th>${distCols}</tr>
            <tr><th>${t("compare_row_transit")}</th>${transitCols}</tr>
            <tr><th>${t("compare_row_intl")}</th>${intlCols}</tr>
            <tr><th>${t("compare_row_stay")}</th>${stayCols}</tr>
            <tr><th>${t("compare_row_deposit")}</th>${depositCols}</tr>
            <tr><th>${t("compare_row_status")}</th>${statusCols}</tr>
            <tr><th>${t("compare_row_compat")}</th>${compatCols}</tr>
            <tr><th>${t("compare_row_action")}</th>${actionCols}</tr>
          </tbody>
        </table>
      </div>`;
  }

  panel.innerHTML = `
    <div class="compare-header">
      <div>
        <h3>${t("compare_title", { n: selectedListings.length })}</h3>
        <p>${t("compare_sub", { ref: escapeHtml(ref.short) })}</p>
      </div>
      <div class="compare-header-actions">
        ${selectedListings.length >= 2 ? `<button type="button" class="secondary-button" id="shareCompareBtn">${t("compare_share")}</button>` : ""}
        <button type="button" class="secondary-button" id="toggleCompareCollapse">${compareCollapsed ? t("compare_show") : t("compare_hide")}</button>
      </div>
    </div>
    <div class="compare-selector">${selectorPills}</div>
    ${bodyHtml}`;

  $("#shareCompareBtn")?.addEventListener("click", () => copyComparisonSummary(selectedListings));
  $("#toggleCompareCollapse")?.addEventListener("click", () => {
    compareCollapsed = !compareCollapsed;
    renderFavoritesComparator(favList);
  });
  panel.querySelectorAll("[data-compare-pill]").forEach((btn) => btn.addEventListener("click", () => toggleCompareListing(Number(btn.dataset.comparePill))));
  panel.querySelectorAll("[data-compare-remove]").forEach((btn) => btn.addEventListener("click", () => toggleCompareListing(Number(btn.dataset.compareRemove))));
  panel.querySelectorAll("[data-compare-detail]").forEach((btn) => btn.addEventListener("click", () => openDetail(Number(btn.dataset.compareDetail))));
  panel.querySelectorAll("[data-compare-chat]").forEach((btn) => btn.addEventListener("click", () => openThread(Number(btn.dataset.compareChat))));
}

/* Roommates View ("Compañeros / Encuentra a tu gente") */
function toggleGroupMate(rmId) {
  const idx = state.groupMateIds.indexOf(rmId);
  if (idx >= 0) {
    state.groupMateIds.splice(idx, 1);
  } else {
    if (state.groupMateIds.length >= 3) {
      showToast(getCurrentLang() === "en" ? "Max 4 people in a group (you + 3)" : "Máximo 4 personas en un grupo (tú + 3)");
      return;
    }
    state.groupMateIds.push(rmId);
  }
  saveState();
  renderRoommatesBoard();
}

function openRoommateThread(rmId) {
  const seeker = SEEKING_ROOMMATES.find((r) => r.id === rmId);
  if (!seeker) return;
  const threadKey = `rm_${rmId}`;
  if (!state.threads[threadKey]) {
    state.threads[threadKey] = {
      listingId: threadKey,
      isRoommateThread: true,
      host: { name: seeker.name, initials: seeker.initials, online: true, status: seeker.origin, response: "5 min" },
      listingTitle: `${seeker.degree} · ${seeker.preferredZones.join(", ")}`,
      unread: 0,
      messages: [
        {
          sender: "received",
          text: getCurrentLang() === "en"
            ? `Hi! I'm ${seeker.name} (${seeker.origin}). I'm looking to team up for a flat near ${seeker.preferredZones[0]} — want to search together?`
            : `¡Hola! Soy ${seeker.name} (${seeker.origin}). Estoy buscando compañeros para alquilar juntos por ${seeker.preferredZones[0]}, ¿nos organizamos?`,
          time: getCurrentLang() === "en" ? "Now" : "Ahora"
        }
      ]
    };
    saveState();
  }
  openThread(threadKey);
}

function renderRoommatesBoard() {
  const board = $("#roommatesBoard");
  if (!board) return;
  const en = getCurrentLang() === "en";
  const uni = getSelectedUniversity();

  const enriched = SEEKING_ROOMMATES.map((s) => ({
    ...s,
    match: computeRoommateMatch(s),
    uniObj: UNIVERSITIES.find((u) => u.id === s.universityId)
  })).filter((s) => {
    if (matesCampusScope === "mine" && s.universityId !== state.university) return false;
    if (matesOriginFilter === "intl" && !s.isInternational) return false;
    if (matesOriginFilter === "national" && s.isInternational) return false;
    return true;
  }).sort((a, b) => b.match - a.match);

  if ($("#roommatesNavCount")) $("#roommatesNavCount").textContent = SEEKING_ROOMMATES.length;

  const groupMembers = SEEKING_ROOMMATES.filter((s) => state.groupMateIds.includes(s.id));
  let groupBanner = "";
  if (groupMembers.length) {
    const avgBudget = Math.round(groupMembers.reduce((sum, m) => sum + m.budgetMax, 520) / (groupMembers.length + 1));
    const combinedBudget = avgBudget * (groupMembers.length + 1);
    groupBanner = `
      <div class="mates-group-banner">
        <div>
          <strong>${t("mates_group_title", { n: groupMembers.length + 1 })}</strong>
          <small>${groupMembers.map((m) => escapeHtml(m.name)).join(" · ")} — ${t("mates_group_budget", { budget: formatMoney(combinedBudget) })}</small>
        </div>
        <div class="mates-group-actions">
          <button type="button" class="group-cta" id="searchForGroupBtn">${t("mates_group_search")}</button>
          <button type="button" class="group-clear" id="clearGroupBtn">${t("mates_group_clear")}</button>
        </div>
      </div>`;
  }

  const cardsHtml = enriched.length
    ? enriched.map((s) => {
        const teamed = state.groupMateIds.includes(s.id);
        return `<article class="mate-seeker-card ${teamed ? "teamed" : ""}">
          <div class="mate-seeker-head">
            <span class="mate-seeker-avatar">${escapeHtml(s.initials)}</span>
            <div>
              <strong>${escapeHtml(s.name)}, ${s.age}</strong>
              <small>${s.isInternational ? "🌍" : "🇪🇸"} ${escapeHtml(s.origin)} · ${escapeHtml(s.degree)}</small>
            </div>
            <span class="mate-match-pill">${s.match}% ${t("card_compat")}</span>
          </div>
          <p class="mate-seeker-bio">${escapeHtml(en ? s.bio_en : s.bio_es)}</p>
          <div class="mate-seeker-meta">
            <span>💶 ≤ ${formatMoney(s.budgetMax)}/${en ? "mo" : "mes"}</span>
            <span>📅 ${s.moveIn === "now" ? t("filter_now") : t("filter_sept")} · ${s.stayMonths} m</span>
            <span>💬 ${s.languages.join(" / ")}</span>
            <span>📍 ${escapeHtml(s.preferredZones.join(", "))}</span>
          </div>
          <div class="mate-seeker-actions">
            <button type="button" class="${teamed ? "primary-button" : "secondary-button"}" data-team-mate="${s.id}">${teamed ? t("mates_btn_teamed") : t("mates_btn_team")}</button>
            <button type="button" class="secondary-button" data-msg-mate="${s.id}">${t("mates_btn_msg")}</button>
          </div>
        </article>`;
      }).join("")
    : `<div class="compare-hint-box"><span>${en ? "No students match this filter yet. Try switching to All campuses." : "No hay perfiles con este filtro en ese campus. Prueba «Todos los campus»."}</span></div>`;

  board.innerHTML = `
    <div class="mates-toolbar">
      <div>
        <h2>${t("mates_title")}</h2>
        <p>${t("mates_sub")}</p>
      </div>
      <div class="mates-filters-row">
        <select class="sort-select" id="matesCampusSelect" aria-label="Filtrar campus">
          <option value="all" ${matesCampusScope === "all" ? "selected" : ""}>${t("mates_filter_all_unis")}</option>
          <option value="mine" ${matesCampusScope === "mine" ? "selected" : ""}>${t("mates_filter_my_uni", { uni: escapeHtml(uni.short) })}</option>
        </select>
        <select class="sort-select" id="matesOriginSelect" aria-label="Filtrar origen">
          <option value="all" ${matesOriginFilter === "all" ? "selected" : ""}>${t("mates_filter_all_origin")}</option>
          <option value="intl" ${matesOriginFilter === "intl" ? "selected" : ""}>${t("mates_filter_intl")}</option>
          <option value="national" ${matesOriginFilter === "national" ? "selected" : ""}>${t("mates_filter_national")}</option>
        </select>
      </div>
    </div>
    ${groupBanner}
    <div class="mates-grid">${cardsHtml}</div>`;

  $("#matesCampusSelect")?.addEventListener("change", (e) => { matesCampusScope = e.target.value; renderRoommatesBoard(); });
  $("#matesOriginSelect")?.addEventListener("change", (e) => { matesOriginFilter = e.target.value; renderRoommatesBoard(); });
  $("#clearGroupBtn")?.addEventListener("click", () => { state.groupMateIds = []; saveState(); renderRoommatesBoard(); });
  $("#searchForGroupBtn")?.addEventListener("click", () => {
    const avg = Math.round(groupMembers.reduce((sum, m) => sum + m.budgetMax, 520) / (groupMembers.length + 1));
    const tier = [420, 480, 550, 650, 800, 1000, 1200].find((v) => v >= avg) || 1200;
    resetAllFilters();
    $("#budget").value = String(tier);
    const sharedCb = document.querySelector('#filters input[value="shared"]');
    if (sharedCb) sharedCb.checked = true;
    setView("search");
    showToast(en ? `Showing shared flats for your group of ${groupMembers.length + 1}!` : `Mostrando pisos para tu grupo de ${groupMembers.length + 1} personas`);
  });
  board.querySelectorAll("[data-team-mate]").forEach((btn) => btn.addEventListener("click", () => toggleGroupMate(btn.dataset.teamMate)));
  board.querySelectorAll("[data-msg-mate]").forEach((btn) => btn.addEventListener("click", () => openRoommateThread(btn.dataset.msgMate)));
}

/* Listing Card & Main Render */
function listingCard(listing) {
  const fav = state.favorites.includes(listing.id);
  const inCompare = (state.compareIds || []).includes(listing.id);
  const photoCount = (listing.images || [listing.image]).length;
  const cost = getMonthlyCostInfo(listing);
  const tr = listing.primaryTransit;
  const en = getCurrentLang() === "en";

  const transitMarkup = tr
    ? `<div class="card-transit-row">
        <span class="card-transit-text">${tr.icon} ${escapeHtml(tr.name)} · ${tr.walkMinutes} min</span>
        <span class="transit-badges">${renderTransitBadges(tr.lines)}</span>
      </div>`
    : "";

  const intlTags = [
    listing.empadronamiento ? `<span class="intl-tag emp">${t("card_empadron")}</span>` : "",
    listing.englishHost ? `<span class="intl-tag">${t("card_en_host")}</span>` : "",
    listing.bilingualContract ? `<span class="intl-tag">${t("card_bilingual")}</span>` : "",
    listing.noGuarantor ? `<span class="intl-tag nog">${t("card_no_guarantor")}</span>` : ""
  ].filter(Boolean).slice(0, 3);
  const intlStrip = intlTags.length ? `<div class="card-intl-strip">${intlTags.join("")}</div>` : "";

  const matesMarkup = listing.housingType === "solo"
    ? `<div class="card-mates-strip"><small>${t("card_solo_strip")} · ${escapeHtml(listing.stayMeta.availabilityLabel)} · <span style="white-space:nowrap">${en ? "min." : "mín."} ${listing.stayMeta.minStayMonths} m</span></small></div>`
    : `<div class="card-mates-strip">
        <div class="mate-mini-avatars">${(listing.mates || []).slice(0, 3).map((m) => `<span>${escapeHtml(m.initials)}</span>`).join("")}</div>
        <small>${listing.roommates} ${en ? "mates" : "comp."} · ${(listing.languages || ["ES"]).slice(0, 2).join("/")} · ${escapeHtml(listing.stayMeta.availabilityLabel)} · <span style="white-space:nowrap">${en ? "min." : "mín."} ${listing.stayMeta.minStayMonths} m</span></small>
      </div>`;

  let favExtrasMarkup = "";
  if (currentView === "favorites") {
    const meta = getFavMeta(listing.id);
    favExtrasMarkup = `
      <div class="fav-tracker" data-stop-card="1">
        <select class="fav-status-select" data-fav-status="${listing.id}" aria-label="Estado de seguimiento">
          <option value="todo" ${meta.status === "todo" ? "selected" : ""}>${t("fav_status_todo")}</option>
          <option value="contacted" ${meta.status === "contacted" ? "selected" : ""}>${t("fav_status_contacted")}</option>
          <option value="visit" ${meta.status === "visit" ? "selected" : ""}>${t("fav_status_visit")}</option>
          <option value="finalist" ${meta.status === "finalist" ? "selected" : ""}>${t("fav_status_finalist")}</option>
          <option value="discarded" ${meta.status === "discarded" ? "selected" : ""}>${t("fav_status_discarded")}</option>
        </select>
        <input type="text" class="fav-note-input" data-fav-note="${listing.id}" value="${escapeHtml(meta.note)}" placeholder="${escapeHtml(t("fav_note_placeholder"))}">
      </div>
      <button type="button" class="card-compare-toggle ${inCompare ? "selected" : ""}" data-compare-toggle="${listing.id}">${inCompare ? t("compare_added") : t("compare_add")}</button>`;
  }

  return `<article class="card" data-id="${listing.id}">
    <div class="card-image" style="background-image:url('${listing.images[0]}')">
      <div class="badge-row">
        ${listing.sponsored ? `<span class="badge sponsored">${t("card_sponsored")}</span>` : ""}
        ${listing.pro ? '<span class="badge pro">★ Host Pro</span>' : ""}
        ${listing.verified ? `<span class="badge">${t("card_verified")}</span>` : ""}
        ${listing.public ? `<span class="badge">${t("card_public")}</span>` : `<span class="badge private">${t("card_private")}</span>`}
        ${listing.housingType === "solo" ? `<span class="badge solo">${t("card_solo")}</span>` : ""}
        ${listing.video ? `<span class="badge video">${t("card_video")}</span>` : ""}
        ${listing.isMine ? `<span class="badge mine">${t("card_mine")}</span>` : ""}
      </div>
      <span class="card-photo-cta">${listing.unlocked ? t("card_open_photos", { n: photoCount }) : t("card_open_private")}</span>
      <button type="button" class="favorite ${fav ? "active" : ""}" data-favorite="${listing.id}" aria-label="Guardar piso">
        <svg viewBox="0 0 24 24"><path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.4 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>
      </button>
    </div>
    <div class="card-body">
      <div class="card-title-row"><h3>${escapeHtml(listing.title)}</h3><div class="price">${formatMoney(listing.price)}<small>/${en ? "mo" : "mes"}</small></div></div>
      <p class="location">${escapeHtml(listing.unlocked ? listing.district : `${ZONE_LABELS[listing.zone] || listing.district} (${en ? "approx. area" : "zona aprox."})`)}</p>
      <p class="card-cost-note">${cost.summaryLabel}</p>
      ${transitMarkup}
      ${intlStrip}
      ${matesMarkup}
      <div class="card-meta">
        <div class="commute"><svg viewBox="0 0 24 24"><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 15V7h14v8M8 7l2-4h4l2 4"/></svg>${listing.distanceKm} km · ${listing.commute} min · ${proximityLabel(listing.proximity)}</div>
        <button type="button" class="compatibility" data-detail="${listing.id}" aria-label="Ver detalles"><span>${listing.compatibility}%</span> ${t("card_compat")}</button>
      </div>
      ${favExtrasMarkup}
    </div>
  </article>`;
}

function partnerAdMarkup() {
  const ad = PARTNER_ADS[getCurrentLang()] || PARTNER_ADS.es;
  return `<aside class="partner-ad-card" aria-label="Publicidad">
    <div class="partner-ad-copy">
      <span class="partner-ad-tag">${ad.tag}</span>
      <h3>${ad.title}</h3>
      <p>${ad.description}</p>
    </div>
    <button type="button" class="secondary-button partner-ad-btn" id="partnerAdBtn">${ad.cta}</button>
  </aside>`;
}

function syncQuickPills() {
  const checked = new Set([...document.querySelectorAll("#filters input[value]:checked")].map((i) => i.value));
  const maxPrice = Number($("#budget").value);
  const avail = $("#filterAvailability")?.value || "all";
  const stay = $("#filterStay")?.value || "all";
  const intlActive = checked.has("empadronamiento") && checked.has("englishHost") && checked.has("noGuarantor");
  const noneActive = checked.size === 0 && maxPrice === 1200 && avail === "all" && stay === "all" && !mapBoundsFilter;

  document.querySelectorAll("[data-quick-filter]").forEach((btn) => {
    const key = btn.dataset.quickFilter;
    let isActive = false;
    if (key === "all") isActive = noneActive;
    else if (key === "budget480") isActive = maxPrice <= 480;
    else if (key === "avail-now") isActive = avail === "now";
    else if (key === "stay-semester") isActive = stay === "semester";
    else if (key === "intl-ready") isActive = intlActive;
    else isActive = checked.has(key);
    btn.classList.toggle("active", isActive);
  });
}

function render() {
  const isMates = currentView === "roommates";
  $("#listingsHeading").hidden = isMates;
  $("#quickPills").hidden = isMates;
  $("#filters").hidden = isMates;
  $("#roommatesBoard").hidden = !isMates;
  grid.hidden = isMates;

  $("#favoriteCount").textContent = state.favorites.length;
  if ($("#roommatesNavCount")) $("#roommatesNavCount").textContent = SEEKING_ROOMMATES.length;
  updateUnreadBadge();
  updateProfileAppearance();

  if (isMates) {
    $("#comparePanel").hidden = true;
    $("#loadMoreWrap").hidden = true;
    $("#emptyState").hidden = true;
    renderRoommatesBoard();
    renderMadridMap(getAllListings());
    return;
  }

  const list = getFilteredListings();
  const ref = getActiveReferencePoint();
  const radiusKm = getSelectedKmRadius();
  syncQuickPills();

  if (currentView === "favorites") syncCompareIds(list);
  renderFavoritesComparator(list);

  const visibleList = currentView === "search" ? list.slice(0, visibleCardsLimit) : list;
  const remaining = Math.max(0, list.length - visibleList.length);
  const cards = visibleList.map(listingCard);
  if (currentView === "search" && cards.length >= 2) {
    const insertAt = Math.min(4, cards.length);
    cards.splice(insertAt, 0, partnerAdMarkup());
  }
  grid.innerHTML = cards.join("");

  const loadMoreWrap = $("#loadMoreWrap");
  const loadMoreBtn = $("#loadMoreBtn");
  if (loadMoreWrap && loadMoreBtn) {
    loadMoreWrap.hidden = remaining === 0;
    if (remaining > 0) loadMoreBtn.textContent = t("load_more", { n: remaining });
  }

  if (currentView === "favorites") {
    $("#resultsTitle").textContent = t("results_fav_title");
    $("#resultsCount").textContent = t("results_fav_count", { n: list.length, ref: ref.short });
    $("#emptyTitle").textContent = t("results_fav_empty_title");
    $("#emptyDesc").textContent = t("results_fav_empty_desc");
  } else {
    const radiusLabel = mapBoundsFilter
      ? (getCurrentLang() === "en" ? " (map area)" : " (zona del mapa)")
      : radiusKm ? ` (≤ ${radiusKm} km)` : "";
    $("#resultsTitle").textContent = t("results_search_title", { ref: ref.short, radius: radiusLabel });
    const publicCount = list.filter((l) => l.public).length;
    const soloCount = list.filter((l) => l.housingType === "solo").length;
    const intlCount = list.filter((l) => l.internationalReady).length;
    $("#resultsCount").textContent = t("results_search_count", { n: list.length, pub: publicCount, solo: soloCount, intl: intlCount });
    $("#emptyTitle").textContent = t("results_empty_title");
    $("#emptyDesc").textContent = t("results_empty_desc");
  }

  $("#emptyState").hidden = list.length !== 0;

  const extraSelects = ($("#filterAvailability")?.value !== "all" ? 1 : 0) + ($("#filterStay")?.value !== "all" ? 1 : 0) + (mapBoundsFilter ? 1 : 0);
  const checkedCount = document.querySelectorAll("#filters input[value]:checked").length + extraSelects;
  $("#activeFilterCount").textContent = checkedCount;
  $("#activeFilterCount").hidden = checkedCount === 0;
  $("#clearFilters").hidden = checkedCount === 0;

  renderMadridMap(list);
  bindCardAndMapActions();
}

function bindCardAndMapActions() {
  const partnerBtn = $("#partnerAdBtn");
  if (partnerBtn) {
    const ad = PARTNER_ADS[getCurrentLang()] || PARTNER_ADS.es;
    partnerBtn.addEventListener("click", () => showToast(ad.toast));
  }

  document.querySelectorAll("[data-stop-card]").forEach((el) => {
    el.addEventListener("click", (e) => e.stopPropagation());
  });

  document.querySelectorAll("[data-fav-status]").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      e.stopPropagation();
      const id = Number(sel.dataset.favStatus);
      state.favMeta[id] = { ...getFavMeta(id), status: sel.value };
      saveState();
      renderFavoritesComparator(getFilteredListings());
    });
  });

  document.querySelectorAll("[data-fav-note]").forEach((inp) => {
    inp.addEventListener("change", (e) => {
      e.stopPropagation();
      const id = Number(inp.dataset.favNote);
      state.favMeta[id] = { ...getFavMeta(id), note: inp.value.trim() };
      saveState();
      renderFavoritesComparator(getFilteredListings());
    });
  });

  document.querySelectorAll("[data-favorite]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    const id = Number(b.dataset.favorite);
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      if (Array.isArray(state.compareIds)) state.compareIds = state.compareIds.filter((x) => x !== id);
      showToast(getCurrentLang() === "en" ? "Removed from favorites" : "Quitado de favoritos");
    } else {
      state.favorites.push(id);
      if (Array.isArray(state.compareIds) && state.compareIds.length < 3 && !state.compareIds.includes(id)) {
        state.compareIds.push(id);
      }
      showToast(getCurrentLang() === "en" ? "Saved to favorites" : "Guardado en favoritos");
    }
    saveState();
    render();
  }));

  document.querySelectorAll("[data-compare-toggle]").forEach((btn) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleCompareListing(Number(btn.dataset.compareToggle));
  }));

  document.querySelectorAll(".card").forEach((c) => {
    const id = Number(c.dataset.id);
    c.addEventListener("click", () => openDetail(id));
    c.addEventListener("mouseenter", () => {
      const listing = getAllListings().find((x) => x.id === id);
      highlightListingMarker(id);
      drawRouteToListing(listing);
    });
    c.addEventListener("mouseleave", () => {
      highlightListingMarker(null);
      drawRouteToListing(null);
    });
  });
}

/* Detail Modal: Gallery, Video, Transit, Budget Planner, Neighborhood Guide & Share */
function stopVideoTour() {
  clearInterval(videoTimer);
  videoPlaying = false;
}

function renderGallery(listing) {
  const images = listing.images && listing.images.length ? listing.images : [listing.image];
  if (activePhotoIndex >= images.length) activePhotoIndex = 0;

  $("#detailGallery").hidden = false;
  $("#detailVideoStage").hidden = true;
  stopVideoTour();

  $("#detailGallery").style.backgroundImage = `url('${images[activePhotoIndex]}')`;
  $("#galleryThumbs").innerHTML = images.map((img, i) =>
    `<button type="button" class="gallery-thumb ${i === activePhotoIndex ? "active" : ""}" style="background-image:url('${img}')" data-thumb="${i}" aria-label="Foto ${i + 1}"></button>`
  ).join("");

  document.querySelectorAll("[data-thumb]").forEach((btn) => btn.addEventListener("click", () => {
    activePhotoIndex = Number(btn.dataset.thumb);
    renderGallery(listing);
  }));

  $("#videoToggle").hidden = !listing.video;
}

function startVideoTour(listing) {
  const images = listing.images && listing.images.length ? listing.images : [listing.image];
  const en = getCurrentLang() === "en";
  const captions = en
    ? ["Tour 1/3 · Main bedroom & natural light", "Tour 2/3 · Shared living room & kitchen", "Tour 3/3 · Neighborhood & transit to campus"]
    : ["Recorrido 1/3 · Habitación principal y luz natural", "Recorrido 2/3 · Zonas comunes y cocina equipada", "Recorrido 3/3 · Entorno y conexión al campus"];
  $("#detailGallery").hidden = true;
  $("#detailVideoStage").hidden = false;

  videoStep = 0;
  videoPlaying = true;
  const updateScene = () => {
    const idx = videoStep % images.length;
    $("#videoScene").style.backgroundImage = `url('${images[idx]}')`;
    $("#videoCaption").textContent = captions[idx % captions.length];
    $("#videoProgressFill").style.width = `${Math.round(((idx + 1) / images.length) * 100)}%`;
  };
  updateScene();
  clearInterval(videoTimer);
  videoTimer = setInterval(() => {
    if (!videoPlaying) return;
    videoStep += 1;
    updateScene();
  }, 2800);
  $("#videoPlayBtn").textContent = en ? "⏸ Pause tour" : "⏸ Pausar tour";
}

function renderBudgetPlanner(listing) {
  const box = $("#detailBudgetPlanner");
  if (!box) return;
  const en = getCurrentLang() === "en";
  const cost = getMonthlyCostInfo(listing);
  const transitCost = Number(state.budgetPrefs?.transit || 20);
  const foodCost = Number(state.budgetPrefs?.food || 220);
  const totalLife = cost.totalMonthly + transitCost + foodCost;

  box.innerHTML = `
    <div class="budget-planner-head">
      <strong>${t("budget_planner_title")}</strong>
    </div>
    <div class="budget-controls">
      <select id="plannerTransitSelect" aria-label="Abono transporte">
        <option value="20" ${transitCost === 20 ? "selected" : ""}>${t("budget_transit_youth")}</option>
        <option value="55" ${transitCost === 55 ? "selected" : ""}>${t("budget_transit_adult")}</option>
      </select>
      <select id="plannerFoodSelect" aria-label="Comida mensual">
        <option value="180" ${foodCost === 180 ? "selected" : ""}>${t("budget_food_tight")}</option>
        <option value="220" ${foodCost === 220 ? "selected" : ""}>${t("budget_food_std")}</option>
        <option value="290" ${foodCost === 290 ? "selected" : ""}>${t("budget_food_comfort")}</option>
      </select>
    </div>
    <div class="budget-breakdown">
      <div class="budget-row"><span>${en ? "Rent + utilities" : "Alquiler + gastos est."}</span><strong>${formatMoney(cost.totalMonthly)}</strong></div>
      <div class="budget-row"><span>${en ? "Madrid public transit pass" : "Abono Transporte Madrid"}</span><strong>${formatMoney(transitCost)}</strong></div>
      <div class="budget-row"><span>${en ? "Groceries & basics" : "Compra y básicos orientativos"}</span><strong>${formatMoney(foodCost)}</strong></div>
    </div>
    <div class="budget-total-row">
      <span>${t("budget_total_label")}</span>
      <span>${formatMoney(totalLife)}/${en ? "mo" : "mes"}${formatMoneySecondary(totalLife)}</span>
    </div>`;

  $("#plannerTransitSelect")?.addEventListener("change", (e) => {
    state.budgetPrefs.transit = Number(e.target.value);
    saveState();
    renderBudgetPlanner(listing);
  });
  $("#plannerFoodSelect")?.addEventListener("change", (e) => {
    state.budgetPrefs.food = Number(e.target.value);
    saveState();
    renderBudgetPlanner(listing);
  });
}

function renderNeighborhoodGuide(listing) {
  const box = $("#detailNeighborhood");
  if (!box) return;
  const guide = NEIGHBORHOOD_GUIDES[listing.zone];
  if (!guide) {
    box.hidden = true;
    return;
  }
  const en = getCurrentLang() === "en";
  const refAvg = listing.housingType === "solo" ? Math.round(guide.avgPrice * 1.38) : guide.avgPrice;
  const diffPct = Math.round(((listing.price - refAvg) / refAvg) * 100);
  let thermoClass = "avg";
  let thermoText = t("hood_at_avg", { zone: guide.name, avg: formatMoney(refAvg) });
  if (diffPct <= -5) {
    thermoClass = "below";
    thermoText = t("hood_below_avg", { pct: Math.abs(diffPct), zone: guide.name, avg: formatMoney(refAvg) });
  } else if (diffPct >= 8) {
    thermoClass = "above";
    thermoText = t("hood_above_avg", { pct: diffPct, zone: guide.name, avg: formatMoney(refAvg) });
  }

  box.hidden = false;
  box.innerHTML = `
    <div class="hood-head">
      <strong>🗺️ ${t("hood_title")} · ${escapeHtml(guide.name)}</strong>
      <span class="hood-thermo ${thermoClass}">${thermoText}</span>
    </div>
    <p>${escapeHtml(en ? guide.vibe_en : guide.vibe_es)}</p>
    <div class="hood-metrics">
      <span>${t("hood_airport")}: ${guide.airportMin}</span>
      <span>${t("hood_center")}: ${guide.centerMin}</span>
      <span>${t("hood_campuses")}: ${escapeHtml(guide.campuses)}</span>
    </div>`;
}

function buildSharePayload(listing) {
  const en = getCurrentLang() === "en";
  const ref = getActiveReferencePoint();
  const cost = getMonthlyCostInfo(listing);
  const tr = listing.primaryTransit;
  const urlObj = new URL(window.location.href);
  urlObj.searchParams.set("piso", String(listing.id));
  urlObj.searchParams.set("uni", state.university);
  urlObj.searchParams.set("lang", getCurrentLang());
  urlObj.searchParams.set("cur", getCurrentCurrency());
  const directUrl = urlObj.toString();

  const summary = en
    ? `🏠 ${listing.title} (${listing.district})\n💶 Monthly cost: ${formatMoney(cost.totalMonthly)}/mo (${listing.bills ? "all bills included" : "incl. ~€45 est. bills"}) · €0 agency commission\n📍 Commute: ${listing.distanceKm} km (${listing.commute} min) from ${ref.short} · ${tr.icon} ${tr.name} (${tr.walkMinutes} min)\n🛡️ Safety: Roomie Anti-Scam Shield (payment held 24h after move-in)${listing.empadronamiento ? " · Empadronamiento included" : ""}\n🔗 View flat: ${directUrl}`
    : `🏠 ${listing.title} (${listing.district})\n💶 Coste real: ${formatMoney(cost.totalMonthly)}/mes (${listing.bills ? "gastos incluidos" : "con ~45 € gastos est."}) · 0 € comisión de agencia\n📍 Ubicación: a ${listing.distanceKm} km (${listing.commute} min) de ${ref.short} · ${tr.icon} ${tr.name} (${tr.walkMinutes} min)\n🛡️ Seguridad: Escudo Roomie (pago retenido 24 h tras entrar)${listing.empadronamiento ? " · Empadronamiento garantizado" : ""}\n🔗 Ver ficha: ${directUrl}`;

  return { directUrl, summary };
}

function openShareModal(listingId) {
  const listing = getAllListings().find((l) => l.id === listingId);
  if (!listing) return;
  const { directUrl, summary } = buildSharePayload(listing);
  $("#sharePreviewBox").textContent = summary;
  $("#shareWhatsappLink").href = `https://wa.me/?text=${encodeURIComponent(summary)}`;
  $("#copyParentSummaryBtn").onclick = () => copyTextToClipboard(summary, getCurrentLang() === "en" ? "Parent summary copied!" : "Resumen para padres copiado");
  $("#copyDirectLinkBtn").onclick = () => copyTextToClipboard(directUrl, getCurrentLang() === "en" ? "Direct link copied!" : "Enlace directo copiado");
  $("#shareBackdrop").hidden = false;
}

function openDetail(id) {
  const listing = getAllListings().find((l) => l.id === id);
  if (!listing) return;
  activeDetailId = id;
  activePhotoIndex = 0;
  renderGallery(listing);

  const en = getCurrentLang() === "en";
  const ref = getActiveReferencePoint();
  $("#detailVisibility").textContent = listing.public
    ? (en
      ? `Public listing · ${listing.housingType === "solo" ? "Entire studio" : "Shared flat"}`
      : `Publicación pública · ${listing.housingType === "solo" ? "Vivienda individual (sin compartir)" : "Piso compartido"}`)
    : (en ? "🔒 Private listing · invite only" : "🔒 Publicación privada · acceso por invitación");
  $("#detailPrice").textContent = `${formatMoney(listing.price)}/${en ? "mo" : "mes"}${formatMoneySecondary(listing.price)}`;
  $("#detailTitle").textContent = listing.title;
  $("#detailLocation").textContent = `${listing.unlocked ? listing.district : `${ZONE_LABELS[listing.zone]} (${en ? "protected address" : "dirección protegida"})`} · ${listing.distanceKm} km (${listing.commute} min) ${en ? "from" : "de"} ${ref.label}`;

  const transitItems = [];
  if (listing.primaryTransit && listing.primaryTransit.mode === "bus") {
    const b = listing.primaryTransit;
    transitItems.push(`<div class="detail-transit-item"><span>${b.icon} ${escapeHtml(b.name)} · ${b.walkMinutes} min</span><span class="transit-badges">${renderTransitBadges(b.lines)}</span></div>`);
  } else {
    if (listing.nearestMetro && (listing.nearestMetro.distanceKm <= 3 || listing.nearestMetro.distanceKm <= listing.nearestCercanias.distanceKm)) {
      const m = listing.nearestMetro;
      transitItems.push(`<div class="detail-transit-item"><span>🚇 Metro ${escapeHtml(m.name)} · ${m.walkMinutes} min</span><span class="transit-badges">${renderTransitBadges(m.lines)}</span></div>`);
    }
    if (listing.nearestCercanias && (listing.nearestCercanias.distanceKm <= 2.8 || listing.nearestMetro.distanceKm > 1.8)) {
      const c = listing.nearestCercanias;
      transitItems.push(`<div class="detail-transit-item cercanias"><span>🚆 Cercanías ${escapeHtml(c.name)} · ${c.walkMinutes} min</span><span class="transit-badges">${renderTransitBadges(c.lines)}</span></div>`);
    }
  }
  $("#detailTransit").innerHTML = transitItems.join("");
  $("#detailTransit").hidden = transitItems.length === 0;

  const intlHtml = [
    listing.empadronamiento ? `<span class="intl-tag emp">${t("card_empadron")}</span>` : "",
    listing.bilingualContract ? `<span class="intl-tag">${t("card_bilingual")}</span>` : "",
    listing.englishHost ? `<span class="intl-tag">🗣️ ${en ? "English-speaking host" : "Host habla inglés"}</span>` : "",
    listing.noGuarantor ? `<span class="intl-tag nog">${t("card_no_guarantor")}</span>` : "",
    `<span class="intl-tag">💬 ${(listing.languages || ["ES"]).join(" / ")}</span>`
  ].filter(Boolean).join("");
  $("#detailIntlBadges").innerHTML = intlHtml;

  $("#detailDescription").textContent = listing.unlocked
    ? listing.description
    : (en
      ? "Full description, roommates, and reviews unlock after entering the invite code (try VALLEY24) or requesting host approval."
      : "La descripción completa, las fotos interiores detalladas y los perfiles de compañeros se desbloquean al validar tu invitación o tras la aceptación del host.");

  const specs = listing.specs || { size: "13 m²", bed: "Cama 135 cm", floor: "3ª planta", available: "Disponible ya" };
  $("#detailSpecs").innerHTML = [specs.size, specs.bed, specs.floor, listing.stayMeta.availabilityLabel]
    .map((s) => `<span>${escapeHtml(s)}</span>`).join("");

  const cond = listing.conditions || { deposit: "1 mes", minStay: "5 meses", contract: "Contrato verificado", rules: listing.bills ? "Gastos incluidos" : "Gastos aparte" };
  const cost = getMonthlyCostInfo(listing);
  const fee = getBookingFee(listing);
  const moveInTotal = listing.price * 2 + fee.amount;
  $("#detailConditions").innerHTML = `
    <div><strong>${en ? "Deposit" : "Fianza"}</strong><span>${escapeHtml(cond.deposit)}</span></div>
    <div><strong>${en ? "Min. stay" : "Estancia mínima"}</strong><span>${escapeHtml(cond.minStay)}</span></div>
    <div><strong>${en ? "Contract & Visa" : "Seguridad / Contrato"}</strong><span>${escapeHtml(cond.contract)}</span></div>
    <div><strong>${en ? "Real monthly cost" : "Coste real / mes"}</strong><span>${formatMoney(cost.totalMonthly)}/${en ? "mo" : "mes"} (${listing.bills ? (en ? "all incl." : "todo incl.") : (en ? "incl. est. bills" : "con gastos est.")})</span></div>
    <div><strong>${en ? "Upfront move-in" : "Desembolso entrada"}</strong><span>${formatMoney(moveInTotal)} (${en ? "1st mo + deposit · €0 agency" : "1er mes + fianza · 0€ agencia"})</span></div>
    <div><strong>${en ? "Booking fee" : "Comisión reserva"}</strong><span>${escapeHtml(fee.label)}</span></div>`;

  renderBudgetPlanner(listing);
  renderNeighborhoodGuide(listing);

  $("#detailAmenities").innerHTML = `<div class="amenities">
    <span>${listing.compatibility}% ${t("card_compat")}</span>
    <span>${listing.bills ? t("filter_bills") : (en ? "Bills separate" : "Gastos aparte")}</span>
    ${(listing.amenities || []).map((a) => `<span>${escapeHtml(a)}</span>`).join("")}
  </div>`;

  $("#privateGate").hidden = listing.unlocked;
  $("#inviteCodeInput").value = "";

  $("#hostAvatar").textContent = listing.host.initials;
  $("#hostName").textContent = listing.host.name + (listing.pro ? " · ★ Pro" : "");
  $("#hostStatus").textContent = listing.host.status;
  $("#hostActivity").textContent = listing.host.activity || "Cuenta verificada";
  $("#hostResponse").textContent = listing.host.response;
  $("#hostRating").textContent = listing.host.rating === "Nuevo" ? "Nuevo" : `${listing.host.rating} ★`;

  const isFav = state.favorites.includes(listing.id);
  $("#toggleFavDetail").textContent = isFav ? t("btn_fav_saved") : t("btn_fav_save");
  $("#deleteListingBtn").hidden = !listing.isMine;

  $("#mateProfileCard").hidden = true;
  if (!listing.unlocked) {
    $("#roommatesSection").hidden = true;
    $("#reviewsSection").hidden = true;
  } else {
    $("#roommatesSection").hidden = false;
    $("#reviewsSection").hidden = false;

    if (listing.housingType === "solo") {
      $("#roommateList").innerHTML = `<div class="mate-profile-card" style="margin-top:0"><strong>${en ? "Entire private studio" : "Vivienda sin compartir"}</strong><p style="margin:4px 0 0;color:#596760">${en ? "Full apartment for yourself with complete privacy." : "Tendrás el apartamento completo para ti, con total privacidad e independencia."}</p></div>`;
    } else {
      $("#roommateList").innerHTML = `<div class="roommate-list">${(listing.mates || []).map((m, idx) =>
        `<button type="button" class="roommate" data-mate-idx="${idx}"><span>${escapeHtml(m.initials)}</span><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.info)}</small></button>`
      ).join("")}</div>`;

      document.querySelectorAll("[data-mate-idx]").forEach((btn) => btn.addEventListener("click", () => {
        document.querySelectorAll("[data-mate-idx]").forEach((x) => x.classList.remove("active"));
        btn.classList.add("active");
        const mate = listing.mates[Number(btn.dataset.mateIdx)];
        const reasons = getCompatibilityReasons(listing);
        const card = $("#mateProfileCard");
        card.innerHTML = `
          <div class="mate-profile-top">
            <strong>${escapeHtml(mate.name)}${mate.age ? `, ${mate.age}` : ""} · ${escapeHtml(mate.info)}</strong>
            <span class="badge">✓ ${listing.compatibility}% match</span>
          </div>
          <p style="margin:0;color:#4a5852">${escapeHtml(mate.bio || "Estudiante verificado en Roomie.")}</p>
          <div class="mate-compat-chips">${reasons.map((r) => `<span>${escapeHtml(r)}</span>`).join("")}</div>
          <div class="mate-tags">${(mate.tags || ["Ordenado", "Respetuoso"]).map((tg) => `<span>${escapeHtml(tg)}</span>`).join("")}</div>
          <div class="mate-actions"><button type="button" class="text-link-btn" id="askAboutMateBtn">${en ? "Ask about flatmate life →" : "Preguntar sobre convivencia →"}</button></div>`;
        card.hidden = false;
        $("#askAboutMateBtn").addEventListener("click", () => {
          closeModal($("#detailBackdrop"));
          openThread(listing.id);
          sendChatMessage(en
            ? `Hi ${listing.host.name}, I'd love to know how flatmate life is with ${mate.name}.`
            : `Hola ${listing.host.name}, me gustaría saber qué tal es la convivencia con ${mate.name}.`);
        });
      }));
    }

    $("#reviewForm").hidden = true;
    $("#reviewCount").textContent = `(${listing.reviews.length})`;
    $("#reviewList").innerHTML = listing.reviews.length
      ? listing.reviews.map((r) => `<div class="review-item"><div class="review-head"><strong>${escapeHtml(r.rating)} ★ · ${escapeHtml(r.name)}</strong><span>${escapeHtml(r.stay || "Estancia verificada")}</span></div><p>${escapeHtml(r.text)}</p></div>`).join("")
      : `<p style="color:#718078;font-size:12px">${en ? "No reviews yet. Be the first to share your stay!" : "Todavía no hay reseñas. ¡Sé el primero en compartir tu experiencia!"}</p>`;
  }

  $("#detailBackdrop").hidden = false;
}

/* Schedule Video Call / Visit Modal */
function openVisitModal(listingId) {
  const listing = getAllListings().find((l) => l.id === listingId);
  if (!listing) return;
  activeVisitListingId = listing.id;
  const en = getCurrentLang() === "en";
  $("#visitSummary").innerHTML = `
    <h4>${escapeHtml(listing.title)}</h4>
    <div class="reserve-breakdown">
      <div class="reserve-row"><span>Host</span><strong>${escapeHtml(listing.host.name)} (${listing.englishHost ? "ES / EN" : "ES"})</strong></div>
      <div class="reserve-row"><span>${en ? "Typical response" : "Respuesta media"}</span><strong>${escapeHtml(listing.host.response)}</strong></div>
    </div>
    <p class="reserve-shield">✓ ${en ? "Live video tours let you inspect the real flat before paying." : "Con la videollamada compruebas el piso real antes de reservar desde otra ciudad o país."}</p>`;
  const dateInput = $("#visitForm").date;
  if (!dateInput.value) dateInput.value = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  $("#visitBackdrop").hidden = false;
}

/* Chat, Inbox & Instant ES/EN Translation */
function renderChatQuickReplies() {
  const box = $("#chatQuickReplies");
  if (!box) return;
  const replies = getCurrentLang() === "en"
    ? [
        { q: "Is the room still available?", l: "Still available?" },
        { q: "Can we do a live video tour?", l: "Video tour" },
        { q: "Is empadronamiento included in the contract?", l: "Empadronamiento?" },
        { q: "Are utility bills included in the price?", l: "Bills included?" }
      ]
    : [
        { q: "¿Sigue disponible la habitación?", l: "¿Sigue disponible?" },
        { q: "¿Podemos hacer una videollamada esta semana?", l: "Pedir videollamada" },
        { q: "¿Incluye empadronamiento y contrato bilingüe?", l: "Empadronamiento" },
        { q: "¿Están los gastos incluidos en el precio?", l: "Consultar gastos" }
      ];
  box.innerHTML = replies.map((r) => `<button type="button" data-quick="${escapeHtml(r.q)}">${escapeHtml(r.l)}</button>`).join("");
  box.querySelectorAll("[data-quick]").forEach((b) => b.addEventListener("click", () => sendChatMessage(b.dataset.quick)));
}

function updateUnreadBadge() {
  const unreadTotal = Object.values(state.threads).reduce((sum, th) => sum + (th.unread || 0), 0);
  const badge = $("#unreadCount");
  badge.textContent = unreadTotal;
  badge.hidden = unreadTotal === 0;
}

function openInbox() {
  activeThreadId = null;
  $("#chatBackBtn").hidden = true;
  $("#chatThread").hidden = true;
  $("#chatInbox").hidden = false;
  $("#chatAvatar").textContent = "✉";
  $("#chatTitle").textContent = t("chat_title");
  $("#chatSubtitle").innerHTML = t("chat_sub");

  const entries = Object.entries(state.threads);
  $("#chatInbox").innerHTML = entries.map(([id, th]) => {
    const last = th.messages[th.messages.length - 1] || { text: "...", time: "" };
    return `<button type="button" class="inbox-item" data-thread-id="${escapeHtml(id)}">
      <span class="mini-avatar">${escapeHtml(th.host.initials)}</span>
      <div class="inbox-meta">
        <div class="inbox-top"><strong>${escapeHtml(th.host.name)}</strong><small>${escapeHtml(th.host.response)}</small></div>
        <div class="inbox-listing">${escapeHtml(th.listingTitle)}</div>
        <div class="inbox-last">${last.sender === "sent" ? (getCurrentLang() === "en" ? "You: " : "Tú: ") : ""}${escapeHtml(last.text)}</div>
      </div>
      ${th.unread ? '<span class="inbox-unread" aria-label="Sin leer"></span>' : ""}
    </button>`;
  }).join("");

  document.querySelectorAll("[data-thread-id]").forEach((btn) => btn.addEventListener("click", () => {
    const rawId = btn.dataset.threadId;
    openThread(rawId.startsWith("rm_") ? rawId : Number(rawId));
  }));

  $("#chatBackdrop").hidden = false;
}

function openThread(threadKey) {
  const isMate = typeof threadKey === "string" && threadKey.startsWith("rm_");
  const listing = isMate ? null : getAllListings().find((l) => l.id === threadKey);
  if (!state.threads[threadKey] && listing) {
    state.threads[threadKey] = {
      listingId: threadKey,
      host: listing.host,
      listingTitle: listing.title,
      unread: 0,
      messages: [
        {
          sender: "received",
          text: getCurrentLang() === "en" && listing.englishHost
            ? `Hi! I'm ${listing.host.name}. What would you like to know about "${listing.title}"?`
            : `¡Hola! Soy ${listing.host.name}. ¿Qué te gustaría saber sobre "${listing.title}"?`,
          time: getCurrentLang() === "en" ? "Now" : "Ahora"
        }
      ]
    };
  }
  const thread = state.threads[threadKey];
  if (!thread) return;

  activeThreadId = threadKey;
  thread.unread = 0;
  saveState();
  updateUnreadBadge();

  $("#chatBackBtn").hidden = false;
  $("#chatInbox").hidden = true;
  $("#chatThread").hidden = false;

  $("#chatAvatar").textContent = thread.host.initials;
  $("#chatTitle").textContent = thread.host.name;
  const dotClass = thread.host.online ? "" : "away";
  $("#chatSubtitle").innerHTML = `<i class="${dotClass}"></i> ${escapeHtml(thread.host.status)} · ${escapeHtml(thread.host.response)}`;

  if (thread.isRoommateThread) {
    $("#chatContextBar").innerHTML = `<span><strong>${escapeHtml(thread.listingTitle)}</strong></span>`;
  } else {
    $("#chatContextBar").innerHTML = `
      <span><strong>${escapeHtml(thread.listingTitle)}</strong></span>
      <div class="chat-context-actions">
        <button type="button" class="text-link-btn" id="scheduleFromChat">${t("chat_schedule_btn")}</button>
        <button type="button" class="text-link-btn" id="openFromChat">${t("btn_view_detail")}</button>
      </div>`;
    $("#scheduleFromChat").addEventListener("click", () => openVisitModal(threadKey));
    $("#openFromChat").addEventListener("click", () => {
      closeModal($("#chatBackdrop"));
      openDetail(threadKey);
    });
  }

  renderThreadMessages(thread);
  $("#chatBackdrop").hidden = false;
  $("#chatInput").focus();
}

function renderThreadMessages(thread) {
  const container = $("#chatMessages");
  container.innerHTML = thread.messages.map((m, idx) => {
    const key = `${thread.listingId}:${idx}`;
    const isTranslated = translatedMessages.has(key);
    const looksEnglish = /\b(hi|hello|yes|available|video tour|bills|deposit|flat|roommates|team up)\b/i.test(m.text) && !/[¡¿áéíóúñ]/i.test(m.text);
    const transLang = looksEnglish ? "es" : "en";
    const btnText = isTranslated
      ? (getCurrentLang() === "en" ? "Hide translation" : "Ocultar traducción")
      : (transLang === "en" ? "🌐 Traducir a EN" : "🌐 Translate to ES");
    const translationHtml = isTranslated
      ? `<div class="msg-translation"><small>${t("chat_translated_label")} (${transLang.toUpperCase()})</small>${escapeHtml(translateChatMessage(m.text, transLang))}</div>`
      : "";
    return `
      <div class="message-wrap ${m.sender}">
        <div class="message ${m.sender}">${escapeHtml(m.text)}</div>
        ${translationHtml}
        <button type="button" class="msg-translate-btn" data-translate-msg="${escapeHtml(key)}">${btnText}</button>
      </div>
      <span class="chat-time">${escapeHtml(m.time)}</span>`;
  }).join("");

  container.querySelectorAll("[data-translate-msg]").forEach((btn) => btn.addEventListener("click", () => {
    const k = btn.dataset.translateMsg;
    if (translatedMessages.has(k)) translatedMessages.delete(k);
    else translatedMessages.add(k);
    renderThreadMessages(thread);
  }));
  container.scrollTop = container.scrollHeight;
}

function sendChatMessage(text) {
  if (!activeThreadId || !text.trim()) return;
  const thread = state.threads[activeThreadId];
  const listing = thread.isRoommateThread ? null : getAllListings().find((l) => l.id === activeThreadId);
  const now = new Date();
  const timeStr = `${getCurrentLang() === "en" ? "Today" : "Hoy"}, ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  thread.messages.push({ sender: "sent", text: text.trim(), time: timeStr });
  saveState();
  renderThreadMessages(thread);

  const typingEl = document.createElement("div");
  typingEl.className = "message typing";
  typingEl.textContent = `${thread.host.name} ${getCurrentLang() === "en" ? "is typing..." : "está escribiendo..."}`;
  $("#chatMessages").append(typingEl);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;

  setTimeout(() => {
    typingEl.remove();
    const lower = text.toLowerCase();
    const replyEn = getCurrentLang() === "en" && (thread.isRoommateThread || listing?.englishHost);
    let reply = thread.isRoommateThread
      ? (replyEn
        ? "Sounds awesome! Let's check 2–3 flats together in Favoritos and compare prices."
        : "¡Me encanta el plan! Guardemos 2 o 3 pisos en Favoritos para compararlos juntos.")
      : (replyEn
        ? "Sounds great! We can do a live video tour or an in-person visit this week."
        : "¡Perfecto! Podemos agendar una visita presencial o hacer videollamada en directo esta semana.");

    if (!thread.isRoommateThread) {
      if (lower.includes("visita") || lower.includes("videollamada") || lower.includes("video tour") || lower.includes("schedule")) {
        reply = replyEn
          ? "Confirmed! I've noted your preferred time slot and will send the video call link right here in Roomie."
          : "¡Genial, queda anotado! Te confirmo la franja horaria y te paso el enlace de videollamada por este chat.";
      } else if (lower.includes("empadron") || lower.includes("visado") || lower.includes("visa") || lower.includes("biling")) {
        reply = listing?.empadronamiento
          ? (replyEn
            ? "Yes! Empadronamiento is 100% included and we provide a signed ES/EN contract valid for TIE/student visa."
            : "¡Sí! El empadronamiento está garantizado y firmamos contrato legal (bilingüe ES/EN) válido para NIE/TIE.")
          : "Este anuncio es de estancia corta sin empadronamiento, pero te envío contrato legal completo.";
      } else if (lower.includes("disponible") || lower.includes("available") || lower.includes("libre")) {
        reply = replyEn
          ? `Yes, it's still available (${listing ? listing.stayMeta.availabilityLabel : "now"}). Would you like to book a video tour?`
          : `Sí, sigue disponible (${listing ? listing.stayMeta.availabilityLabel.toLowerCase() : "disponible ya"}). ¿Quieres agendar videollamada o visita?`;
      } else if (lower.includes("gasto") || lower.includes("bill") || lower.includes("fianza")) {
        reply = listing && listing.bills
          ? (replyEn
            ? `Water, electricity and 1Gb fiber are all included in the ${formatMoney(listing.price)}/mo rent with €0 agency fee.`
            : `Agua, luz y fibra 1Gb están incluidos en los ${formatMoney(listing.price)}/mes, con contrato legal sin comisión de agencia.`)
          : `El alquiler es de ${listing ? formatMoney(listing.price) : ""}/mes y los gastos son aprox. 45 €/mes. Todo por contrato.`;
      }
    }
    thread.messages.push({ sender: "received", text: reply, time: getCurrentLang() === "en" ? "Just now" : "Justo ahora" });
    saveState();
    if (activeThreadId === thread.listingId && !$("#chatBackdrop").hidden) renderThreadMessages(thread);
  }, 750);
}

/* Profile, University Verification & Rich Habits */
const UNIVERSITY_DOMAINS = {
  "ucm.es": "UCM",
  "uc3m.es": "UC3M",
  "upm.es": "UPM",
  "uam.es": "UAM",
  "urjc.es": "URJC",
  "uah.es": "UAH",
  "comillas.edu": "Comillas",
  "ie.edu": "IE University",
  "student.ie.edu": "IE University",
  "thevalley.es": "The Valley",
  "cunef.edu": "CUNEF",
  "nebrija.es": "Nebrija",
  "ceu.es": "CEU San Pablo",
  "uax.es": "UAX",
  "myuax.com": "UAX",
  "universidadeuropea.es": "Univ. Europea",
  "ufv.es": "UFV",
  "esic.edu": "ESIC",
  "ucjc.edu": "UCJC"
};

function detectInstitutionFromEmail(email) {
  const clean = String(email || "").trim().toLowerCase();
  if (!clean.includes("@")) return null;
  const domain = clean.split("@")[1];
  if (UNIVERSITY_DOMAINS[domain]) return UNIVERSITY_DOMAINS[domain];
  for (const [key, inst] of Object.entries(UNIVERSITY_DOMAINS)) {
    if (domain.endsWith("." + key)) return inst;
  }
  if (domain.endsWith(".edu") || domain.endsWith(".ac.uk") || domain.includes(".edu.")) {
    return domain.split(".")[0].toUpperCase();
  }
  return null;
}

function renderVerificationStatus() {
  const v = state.profile.verification || DEFAULT_STATE.profile.verification;
  const line = $("#verifyStatusLine");
  const emailInput = $("#verifyEmailInput");
  const docName = $("#verifyDocName");
  if (emailInput && !emailInput.value && v.email) emailInput.value = v.email;
  if (docName) docName.textContent = v.docName ? `✓ ${v.docName}` : "";
  if (!line) return;

  if (v.verified) {
    line.textContent = getCurrentLang() === "en"
      ? `✓ Verified student (${v.institution || "University"}) · ${v.method === "doc" ? v.docName : v.email}`
      : `✓ Estudiante verificado/a (${v.institution || "Universidad"}) · ${v.method === "doc" ? v.docName : v.email}`;
  } else {
    line.textContent = getCurrentLang() === "en"
      ? "Not verified yet — validate your university email or upload admission letter."
      : "Sin verificar aún — valida tu correo universitario o sube tu carné / matrícula.";
  }
}

function updateProfileAppearance() {
  const p = state.profile;
  const v = p.verification || {};
  const anon = p.anonymousMode;
  const headerAvatar = $("#profileButton");
  const previewAvatar = $("#profilePreviewAvatar");
  const initials = anon || !p.photo ? "••" : p.initials;

  headerAvatar.textContent = initials;
  headerAvatar.classList.toggle("discreet", anon || !p.photo);
  previewAvatar.textContent = initials;
  previewAvatar.classList.toggle("discreet", anon || !p.photo);

  $("#profilePreviewName").textContent = anon ? "Estudiante anónimo/a" : p.name;
  const inst = v.institution || "UCM";
  $("#profilePreviewSub").textContent = anon
    ? "Modo discreto activo · no compartes datos personales"
    : p.university
      ? (v.verified ? `✓ Verificada · ${inst} · ${(p.languages || ["ES"]).join("/")}` : `Estudiante · ${inst}`)
      : "Universidad oculta por privacidad";
}

function syncProfileForm() {
  const f = $("#profileForm");
  f.anonymousMode.checked = state.profile.anonymousMode;
  f.photo.checked = state.profile.photo;
  f.university.checked = state.profile.university;
  f.contact.checked = state.profile.contact;
  f.schedule.value = state.profile.schedule;
  f.cleanliness.value = state.profile.cleanliness;
  f.vibe.value = state.profile.vibe;
  f.pets.value = state.profile.pets;
  if (f.smoking) f.smoking.value = state.profile.smoking || "no";
  if (f.houseEnv) f.houseEnv.value = state.profile.houseEnv || "any";
  const langs = new Set(state.profile.languages || ["ES", "EN"]);
  document.querySelectorAll('#profileLangChips input[name="lang"]').forEach((cb) => {
    cb.checked = langs.has(cb.value);
  });
  renderVerificationStatus();
}

/* Host Pro Dashboard */
function renderHostPanel() {
  const body = $("#hostPanelBody");
  if (!body) return;
  const en = getCurrentLang() === "en";
  const all = getAllListings();
  const mine = all.filter((l) => l.isMine);
  const managed = mine.length ? mine : [all[0], all[2]];
  const isDemo = mine.length === 0;
  const isPro = state.hostSubscription === "pro";

  const totalViews = managed.reduce((s, l) => s + (l.views || 85), 0);
  const totalFavs = managed.reduce((s, l) => s + (state.favorites.includes(l.id) ? 1 : 0) + (l.isMine ? 2 : 11), 0);
  const totalMsgs = Object.keys(state.threads).length + (isDemo ? 6 : 1);
  const totalVisits = state.visits.length + (isDemo ? 4 : 0);
  const monthlySavings = Math.round(managed.reduce((s, l) => s + l.price * 0.04, 0));

  body.innerHTML = `
    <div class="host-plan-banner">
      <div>
        <strong>${isPro ? "★ Plan Host Pro activo (19 €/mes · 0% comisión)" : (en ? "Standard Plan (Free · 4% booking fee)" : "Plan Estándar (Gratis · 4% comisión por reserva)")}</strong>
        <p>${isPro
          ? (en ? `Saving ~${formatMoney(monthlySavings)} in booking commissions + priority placement.` : `Ahorro estimado de ~${formatMoney(monthlySavings)} en comisiones + prioridad en búsquedas.`)
          : (en ? "Upgrade to Host Pro for €0 booking fee, verified badge & international boost." : "Pasa a Host Pro para 0% comisión, insignia destacada y visibilidad Erasmus.")}</p>
      </div>
      <button type="button" id="toggleHostPlanBtn">${isPro ? (en ? "Switch to Standard" : "Cambiar a Estándar") : (en ? "Activate Host Pro" : "Activar Host Pro")}</button>
    </div>
    <div class="host-kpi-grid">
      <div class="host-kpi-card"><small>${en ? "Total views" : "Visitas totales"}</small><strong>${totalViews}</strong></div>
      <div class="host-kpi-card"><small>${en ? "Favorites" : "Guardados"}</small><strong>${totalFavs}</strong></div>
      <div class="host-kpi-card"><small>${en ? "Chats" : "Conversaciones"}</small><strong>${totalMsgs}</strong></div>
      <div class="host-kpi-card"><small>${en ? "Video / Visits" : "Visitas agend."}</small><strong>${totalVisits}</strong></div>
    </div>
    <div>
      <div class="section-subhead" style="margin-bottom:8px">
        <h3>${isDemo ? (en ? "Managed listings (demo preview)" : "Tus anuncios (vista demo)") : (en ? "Your published listings" : "Tus anuncios publicados")}</h3>
        <button type="button" class="text-link-btn" id="hostQuickPublish">+ ${en ? "Publish new flat" : "Publicar nuevo piso"}</button>
      </div>
      <div class="host-listings-list">
        ${managed.map((l) => `
          <div class="host-listing-row">
            <div class="host-listing-info">
              <strong>${escapeHtml(l.title)} ${l.pro ? '<span class="badge pro" style="margin-left:4px">★ Pro</span>' : ""}</strong>
              <small>${escapeHtml(l.district)} · ${formatMoney(l.price)}/${en ? "mo" : "mes"} · ${l.internationalReady ? "🌍 International-Ready" : "ES"}</small>
            </div>
            <div class="host-listing-stats">
              <span>👁 ${l.views || 85}</span>
              <span>♥ ${state.favorites.includes(l.id) ? 12 : 9}</span>
              <button type="button" class="text-link-btn" data-host-open="${l.id}">${t("btn_view_detail")}</button>
            </div>
          </div>`).join("")}
      </div>
    </div>`;

  $("#toggleHostPlanBtn")?.addEventListener("click", () => {
    state.hostSubscription = isPro ? "free" : "pro";
    saveState();
    renderHostPanel();
    showToast(state.hostSubscription === "pro" ? "Host Pro activado (19 €/mes · 0% comisión)" : "Plan cambiado a Estándar");
  });
  $("#hostQuickPublish")?.addEventListener("click", () => { closeModal($("#hostPanelBackdrop")); openPublishModal(); });
  body.querySelectorAll("[data-host-open]").forEach((btn) => btn.addEventListener("click", () => {
    closeModal($("#hostPanelBackdrop"));
    openDetail(Number(btn.dataset.hostOpen));
  }));
}

function openHostPanel() {
  renderHostPanel();
  $("#hostPanelBackdrop").hidden = false;
}

/* Arrival Modal Tabs & Madrid Relocation Checklist */
function switchArrivalTab(tab) {
  document.querySelectorAll("[data-arrival-tab]").forEach((b) => b.classList.toggle("active", b.dataset.arrivalTab === tab));
  $("#arrivalTabSearch").hidden = tab !== "search";
  $("#arrivalTabChecklist").hidden = tab !== "checklist";
  if (tab === "checklist") renderMadridChecklist();
}

function renderMadridChecklist() {
  const listEl = $("#madridChecklistList");
  const textEl = $("#checklistProgressText");
  const barEl = $("#checklistBarFill");
  if (!listEl) return;

  const en = getCurrentLang() === "en";
  const total = MADRID_CHECKLIST_ITEMS.length;
  const doneCount = MADRID_CHECKLIST_ITEMS.filter((item) => Boolean(state.checklist[item.id])).length;
  const pct = Math.round((doneCount / total) * 100);

  if (textEl) textEl.textContent = en ? `${doneCount} / ${total} steps completed (${pct}%)` : `${doneCount} / ${total} pasos completados (${pct}%)`;
  if (barEl) barEl.style.width = `${pct}%`;

  listEl.innerHTML = MADRID_CHECKLIST_ITEMS.map((item) => {
    const checked = Boolean(state.checklist[item.id]);
    return `<label class="checklist-item ${checked ? "done" : ""}">
      <input type="checkbox" data-checklist-id="${item.id}" ${checked ? "checked" : ""}>
      <div>
        <strong>${escapeHtml(en ? item.title_en : item.title_es)} ${item.intlOnly ? '<span class="intl-tag" style="margin-left:4px">🌍 Intl</span>' : ""}</strong>
        <small>${escapeHtml(en ? item.desc_en : item.desc_es)}</small>
      </div>
    </label>`;
  }).join("");

  listEl.querySelectorAll("[data-checklist-id]").forEach((cb) => cb.addEventListener("change", () => {
    state.checklist[cb.dataset.checklistId] = cb.checked;
    saveState();
    renderMadridChecklist();
  }));
}

/* AI Assistant */
function appendAiMessage(html, isUser = false, actionIds = [], extraButtons = []) {
  const box = $("#aiMessages");
  const msg = document.createElement("div");
  msg.className = `ai-message ${isUser ? "user" : ""}`;
  msg.innerHTML = html;

  if (!isUser && (actionIds.length || extraButtons.length)) {
    const actions = document.createElement("div");
    actions.className = "ai-action-links";
    actionIds.forEach((id) => {
      const l = getAllListings().find((x) => x.id === id);
      if (!l) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${l.title.split(" ").slice(0, 3).join(" ")} (${formatMoney(l.price)})`;
      btn.addEventListener("click", () => openDetail(l.id));
      actions.append(btn);
    });
    extraButtons.forEach(({ label, onClick }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = label;
      btn.addEventListener("click", onClick);
      actions.append(btn);
    });
    msg.append(actions);
  }

  box.append(msg);
  box.scrollTop = box.scrollHeight;
}

function applyQuickFilter(key) {
  visibleCardsLimit = 24;
  const filterChecks = [...document.querySelectorAll("#filters input[value]")];
  if (key === "all") { resetAllFilters(); return; }
  if (key === "budget480") { $("#budget").value = Number($("#budget").value) <= 480 ? "1200" : "480"; setView("search"); return; }
  if (key === "avail-now") { const sel = $("#filterAvailability"); if (sel) sel.value = sel.value === "now" ? "all" : "now"; setView("search"); return; }
  if (key === "stay-semester") { const sel = $("#filterStay"); if (sel) sel.value = sel.value === "semester" ? "all" : "semester"; setView("search"); return; }
  if (key === "intl-ready") {
    const keys = ["empadronamiento", "englishHost", "noGuarantor"];
    const allChecked = keys.every((k) => filterChecks.find((i) => i.value === k)?.checked);
    keys.forEach((k) => { const el = filterChecks.find((i) => i.value === k); if (el) el.checked = !allChecked; });
    setView("search");
    return;
  }
  const target = filterChecks.find((i) => i.value === key);
  if (!target) return;
  target.checked = !target.checked;
  if (key === "shared" && target.checked) { const solo = filterChecks.find((i) => i.value === "solo"); if (solo) solo.checked = false; }
  else if (key === "solo" && target.checked) { const shared = filterChecks.find((i) => i.value === "shared"); if (shared) shared.checked = false; }
  else if (key === "public" && target.checked) { const priv = filterChecks.find((i) => i.value === "private"); if (priv) priv.checked = false; }
  else if (key === "private" && target.checked) { const pub = filterChecks.find((i) => i.value === "public"); if (pub) pub.checked = false; }
  setView("search");
}

function handleAiQuery(query) {
  const q = query.toLowerCase();
  const uni = getSelectedUniversity();
  const all = getAllListings();
  const en = getCurrentLang() === "en" || q.includes("english") || q.includes("abroad") || q.includes("roommate");

  appendAiMessage(escapeHtml(query), true);

  if (q.includes("compañero") || q.includes("grupo") || q.includes("gente") || q.includes("roommate")) {
    appendAiMessage(
      en
        ? `We have <b>${SEEKING_ROOMMATES.length} verified students</b> looking to team up and rent together across Madrid campuses!`
        : `Tenemos <b>${SEEKING_ROOMMATES.length} estudiantes verificados</b> buscando compañeros para formar grupo y alquilar piso juntos en Madrid.`,
      false,
      [],
      [{ label: en ? "Open Roommates tab" : "Abrir pestaña Compañeros", onClick: () => { setView("roommates"); toggleAi(false); } }]
    );
    return;
  }

  if (q.includes("extranjer") || q.includes("internac") || q.includes("abroad") || q.includes("foreign") || q.includes("empadron") || q.includes("visa") || q.includes("nie") || q.includes("ingl") || q.includes("english")) {
    const intl = all.filter((l) => l.internationalReady).sort((a, b) => a.commute - b.commute);
    const top = intl[0] || all[0];
    appendAiMessage(
      en
        ? `Found <b>${intl.length} International-Ready flats</b> with empadronamiento, English-speaking hosts & no Spanish guarantor. Closest to ${uni.short}: <b>${escapeHtml(top.title)}</b> (${formatMoney(top.price)}/mo).`
        : `Tenemos <b>${intl.length} pisos International-Ready</b> con empadronamiento, host que habla inglés y sin aval español. El más cercano a ${uni.short} es <b>${escapeHtml(top.title)}</b> (${formatMoney(top.price)}/mes).`,
      false,
      intl.slice(0, 2).map((x) => x.id),
      [
        { label: en ? "Filter International-Ready" : "Filtrar International-Ready", onClick: () => { resetAllFilters(); applyQuickFilter("intl-ready"); } },
        { label: en ? "Open Madrid Checklist" : "Abrir Checklist Madrid", onClick: () => { $("#arrivalBackdrop").hidden = false; switchArrivalTab("checklist"); } }
      ]
    );
    return;
  }

  if (q.includes("erasmus") || q.includes("cuatrimestre") || q.includes("semestre") || q.includes("semester") || q.includes("4-5")) {
    const erasmusList = all.filter((l) => l.stayMeta.acceptsSemester).sort((a, b) => a.commute - b.commute);
    appendAiMessage(
      en
        ? `Found <b>${erasmusList.length} Erasmus / semester flats (≤ 5 months)</b>. Closest to ${uni.short}: <b>${escapeHtml(erasmusList[0].title)}</b> (${formatMoney(erasmusList[0].price)}/mo).`
        : `Encontré <b>${erasmusList.length} pisos aptos para Erasmus / cuatrimestre (≤ 5 meses)</b>. Destaca <b>${escapeHtml(erasmusList[0].title)}</b> (${formatMoney(erasmusList[0].price)}/mes).`,
      false,
      erasmusList.slice(0, 2).map((x) => x.id),
      [{ label: en ? "Filter Erasmus (≤ 5 mo)" : "Filtrar Erasmus (≤ 5 m)", onClick: () => { resetAllFilters(); $("#filterStay").value = "semester"; setView("search"); } }]
    );
    return;
  }

  if (q.includes("chalet") || q.includes("jardin") || q.includes("jardín") || q.includes("periferia") || q.includes("villa")) {
    const chalets = all.filter((l) => /chalet|jardín/i.test(`${l.title} ${l.specs?.floor || ""} ${l.description}`)).sort((a, b) => a.price - b.price);
    const sample = chalets.slice(0, 2);
    appendAiMessage(
      en
        ? `We have <b>${chalets.length} shared chalets & garden villas</b> in Madrid's outer ring (Rivas, Arganda, Tres Cantos, Valdemoro, Boadilla, Colmenar…). Best value: <b>${escapeHtml(sample[0].title)}</b> at ${formatMoney(sample[0].price)}/mo.`
        : `Tenemos <b>${chalets.length} chalets con jardín/piscina</b> repartidos por la periferia de Madrid (Rivas, Arganda, Tres Cantos, Valdemoro, Boadilla, Colmenar…). Destaca <b>${escapeHtml(sample[0].title)}</b> por ${formatMoney(sample[0].price)}/mes.`,
      false,
      sample.map((s) => s.id),
      [{
        label: en ? "Show ≤ 30 km from Sol" : "Ver radio 30 km desde Sol",
        onClick: () => {
          resetAllFilters();
          state.referencePoint = { mode: "preset", presetId: "sol", label: REFERENCE_PRESETS.sol.label, short: REFERENCE_PRESETS.sol.short, latlng: null };
          $("#proximity").value = "30km";
          $("#sortBy").value = "price-asc";
          saveState();
          setView("search");
          fitMapToCurrentFilter();
        }
      }]
    );
    return;
  }

  if (q.includes("sin compartir") || q.includes("solo") || q.includes("estudio") || q.includes("studio")) {
    const solos = all.filter((l) => l.housingType === "solo").sort((a, b) => a.price - b.price);
    appendAiMessage(
      en
        ? `We have <b>${solos.length} entire studios</b>. Most affordable: <b>${escapeHtml(solos[0].title)}</b> at ${formatMoney(solos[0].price)}/mo.`
        : `Tenemos <b>${solos.length} estudios sin compartir</b>. El más económico es <b>${escapeHtml(solos[0].title)}</b> por ${formatMoney(solos[0].price)}/mes.`,
      false,
      solos.slice(0, 2).map((s) => s.id),
      [{ label: t("pill_solo"), onClick: () => { resetAllFilters(); applyQuickFilter("solo"); } }]
    );
    return;
  }

  if (q.includes("barato") || q.includes("econ") || q.includes("dinero") || q.includes("cheap") || q.includes("budget") || q.includes("gasto")) {
    const pool = q.includes("gasto") || q.includes("bill") ? all.filter((l) => l.bills) : all;
    const cheap = [...(pool.length ? pool : all)].sort((a, b) => getMonthlyCostInfo(a).totalMonthly - getMonthlyCostInfo(b).totalMonthly).slice(0, 2);
    appendAiMessage(
      en
        ? `Lowest real monthly cost: <b>${escapeHtml(cheap[0].title)}</b> at <b>${formatMoney(cheap[0].price)}/mo</b> (${getMonthlyCostInfo(cheap[0]).summaryLabel}).`
        : `La opción más económica en coste real mensual es <b>${escapeHtml(cheap[0].title)}</b>: <b>${formatMoney(cheap[0].price)}/mes</b> (${getMonthlyCostInfo(cheap[0]).summaryLabel}).`,
      false,
      cheap.map((c) => c.id),
      [{ label: `≤ ${formatMoney(480)}/mes`, onClick: () => { resetAllFilters(); $("#budget").value = "480"; setView("search"); } }]
    );
    return;
  }

  const near = [...all].sort((a, b) => a.commute - b.commute).slice(0, 2);
  appendAiMessage(
    `Para <b>${uni.short}</b> (entre ${all.length} pisos en Madrid), destacan por cercanía <b>${escapeHtml(near[0].title)}</b> (${near[0].commute} min · ${formatMoney(near[0].price)}) y <b>${escapeHtml(near[1].title)}</b> (${near[1].commute} min · ${formatMoney(near[1].price)}).`,
    false,
    near.map((n) => n.id)
  );
}

/* Helpers */
function closeModal(el) {
  el.hidden = true;
  if (el.id === "detailBackdrop") stopVideoTour();
}

function showToast(message) {
  const toastEl = $("#toast");
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function setView(view) {
  if (view === "messages") { openInbox(); return; }
  currentView = view;
  if (view === "search") visibleCardsLimit = 24;
  document.querySelectorAll(".nav-item, .dock-btn[data-view]").forEach((n) => {
    n.classList.toggle("active", n.dataset.view === view);
  });
  render();
}

function resetAllFilters() {
  visibleCardsLimit = 24;
  mapBoundsFilter = null;
  syncMapAreaButtons(false);
  $("#proximity").value = "all";
  $("#budget").value = "1200";
  if ($("#filterAvailability")) $("#filterAvailability").value = "all";
  if ($("#filterStay")) $("#filterStay").value = "all";
  document.querySelectorAll("#filters input[value]").forEach((i) => { i.checked = false; });
  setView("search");
  fitMapToCurrentFilter();
}

/* Local Photo Upload in Publish Modal */
const MAX_PUBLISH_PHOTOS = 6;

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_error"));
    reader.onload = () => {
      const dataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        try {
          const maxWidth = 960;
          const scale = Math.min(1, maxWidth / (img.width || maxWidth));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.78));
        } catch { resolve(dataUrl); }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function renderPublishPhotoPreviews() {
  const gridEl = $("#publishPhotoPreviews");
  const countEl = $("#publishPhotoCount");
  if (countEl) countEl.textContent = `${uploadedPublishPhotos.length} / ${MAX_PUBLISH_PHOTOS}`;
  if (!gridEl) return;
  gridEl.hidden = uploadedPublishPhotos.length === 0;
  gridEl.innerHTML = uploadedPublishPhotos.map((src, idx) => `
    <div class="photo-preview-item" style="background-image:url('${src}')" data-photo-cover="${idx}">
      ${idx === 0 ? '<span class="photo-cover-tag">Portada</span>' : ""}
      <button type="button" class="photo-remove-btn" data-photo-remove="${idx}" aria-label="Quitar foto">×</button>
    </div>
  `).join("");

  gridEl.querySelectorAll("[data-photo-remove]").forEach((btn) => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    uploadedPublishPhotos.splice(Number(btn.dataset.photoRemove), 1);
    renderPublishPhotoPreviews();
  }));
  gridEl.querySelectorAll("[data-photo-cover]").forEach((tile) => tile.addEventListener("click", () => {
    const idx = Number(tile.dataset.photoCover);
    if (idx <= 0) return;
    const [picked] = uploadedPublishPhotos.splice(idx, 1);
    uploadedPublishPhotos.unshift(picked);
    renderPublishPhotoPreviews();
    showToast("Foto marcada como portada");
  }));
}

async function handlePublishFiles(fileList) {
  const files = [...(fileList || [])].filter((f) => f.type && f.type.startsWith("image/"));
  if (!files.length) { showToast("Selecciona archivos de imagen (JPG, PNG o WebP)"); return; }
  const remaining = MAX_PUBLISH_PHOTOS - uploadedPublishPhotos.length;
  if (remaining <= 0) { showToast(`Máximo ${MAX_PUBLISH_PHOTOS} fotos por anuncio`); return; }
  let added = 0;
  for (const file of files.slice(0, remaining)) {
    try { uploadedPublishPhotos.push(await compressImageFile(file)); added += 1; }
    catch { try { uploadedPublishPhotos.push(URL.createObjectURL(file)); added += 1; } catch {} }
  }
  renderPublishPhotoPreviews();
  if (added > 0) showToast(added === 1 ? "1 foto añadida al anuncio" : `${added} fotos añadidas al anuncio`);
}

/* URL Deep-Link State (?piso=1&uni=uax_chamberi&lang=en&cur=USD) */
function applyUrlParamsOnLoad() {
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get("lang");
  const curParam = params.get("cur");
  const uniParam = params.get("uni");
  const pisoParam = Number(params.get("piso"));
  if (langParam === "es" || langParam === "en") state.lang = langParam;
  if (curParam && CURRENCY_CONFIG[curParam]) state.currency = curParam;
  if (uniParam && UNIVERSITIES.some((u) => u.id === uniParam)) state.university = uniParam;
  return Number.isFinite(pisoParam) && pisoParam > 0 ? pisoParam : null;
}

/* Initialization */
const initialPisoId = applyUrlParamsOnLoad();
populateUniversities();
applyLocaleUI();
initMadridMap();
syncProfileForm();
render();
fitMapToCurrentFilter();
if (initialPisoId) openDetail(initialPisoId);

/* Event Listeners */
document.querySelectorAll("[data-lang]").forEach((btn) => btn.addEventListener("click", () => setLanguage(btn.dataset.lang)));
$("#currencySelect")?.addEventListener("change", (e) => setCurrency(e.target.value));
$("#hostPanelButton")?.addEventListener("click", openHostPanel);
$("#closeHostPanel")?.addEventListener("click", () => closeModal($("#hostPanelBackdrop")));
$("#hostPanelBackdrop")?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#hostPanelBackdrop")); });

$("#searchMapAreaBtn")?.addEventListener("click", applyCurrentMapBoundsFilter);
$("#clearMapBoundsBtn")?.addEventListener("click", clearMapBoundsFilter);
$("#loadMoreBtn")?.addEventListener("click", () => { visibleCardsLimit += 24; render(); });

$("#mobileMapToggle")?.addEventListener("click", () => {
  mobileMapMode = !mobileMapMode;
  $("#mainContent")?.classList.toggle("mobile-map-mode", mobileMapMode);
  $("#mobileMapToggle").textContent = mobileMapMode ? t("mobile_show_list") : t("mobile_show_map");
  if (mobileMapMode && madridMap) setTimeout(() => madridMap.invalidateSize(), 150);
});

$("#brandHome").addEventListener("click", (e) => { e.preventDefault(); setView("search"); });
$("#searchButton").addEventListener("click", () => { visibleCardsLimit = 24; setView("search"); fitMapToCurrentFilter(); });
$("#proximity").addEventListener("change", () => { visibleCardsLimit = 24; mapBoundsFilter = null; syncMapAreaButtons(false); setView("search"); fitMapToCurrentFilter(); });
$("#budget").addEventListener("change", () => { visibleCardsLimit = 24; setView("search"); });
$("#sortBy").addEventListener("change", () => { visibleCardsLimit = 24; render(); });

$("#university").addEventListener("change", (e) => {
  state.university = e.target.value;
  visibleCardsLimit = 24;
  mapBoundsFilter = null;
  syncMapAreaButtons(false);
  saveState();
  render();
  if (!getActiveReferencePoint().isCustom) fitMapToCurrentFilter();
});

$("#refPointSelect").addEventListener("change", (e) => {
  const val = e.target.value;
  if (val === "pick-on-map") {
    syncReferencePointUI();
    setPickingMapPoint(true);
    $("#interactiveMap").scrollIntoView({ behavior: "smooth", block: "nearest" });
    showToast(t("map_pin_banner"));
    return;
  }
  mapBoundsFilter = null;
  syncMapAreaButtons(false);
  if (val === "university") {
    state.referencePoint = { mode: "university", presetId: "", label: "", short: "", latlng: null };
    setPickingMapPoint(false);
    if ($("#addressSearchInput")) $("#addressSearchInput").value = "";
  } else if (REFERENCE_PRESETS[val]) {
    state.referencePoint = { mode: "preset", presetId: val, label: REFERENCE_PRESETS[val].label, short: REFERENCE_PRESETS[val].short, latlng: null };
    setPickingMapPoint(false);
    if ($("#addressSearchInput")) $("#addressSearchInput").value = "";
  }
  saveState();
  setView("search");
  fitMapToCurrentFilter();
});

const addressInput = $("#addressSearchInput");
if (addressInput) {
  addressInput.addEventListener("input", (e) => handleAddressInput(e.target.value));
  addressInput.addEventListener("focus", (e) => { if (e.target.value.trim().length >= 2) handleAddressInput(e.target.value); });
  addressInput.addEventListener("keydown", (e) => {
    const box = $("#addressSuggestions");
    if (!box || box.hidden || !addressResults.length) {
      if (e.key === "Enter" && addressInput.value.trim().length >= 2) { e.preventDefault(); handleAddressInput(addressInput.value); }
      return;
    }
    const items = [...box.querySelectorAll(".address-suggestion-item")];
    if (e.key === "ArrowDown") { e.preventDefault(); activeSuggestionIndex = (activeSuggestionIndex + 1) % items.length; items.forEach((el, i) => el.classList.toggle("active", i === activeSuggestionIndex)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); activeSuggestionIndex = (activeSuggestionIndex - 1 + items.length) % items.length; items.forEach((el, i) => el.classList.toggle("active", i === activeSuggestionIndex)); }
    else if (e.key === "Enter") { e.preventDefault(); selectAddressSuggestion(activeSuggestionIndex >= 0 ? activeSuggestionIndex : 0); }
    else if (e.key === "Escape") { hideAddressSuggestions(); }
  });
  addressInput.addEventListener("blur", () => setTimeout(hideAddressSuggestions, 150));
}

$("#pickMapPointBtn").addEventListener("click", () => setPickingMapPoint(!isPickingMapPoint));
$("#resetMapPointBtn").addEventListener("click", () => {
  state.referencePoint = { mode: "university", presetId: "", label: "", short: "", latlng: null };
  mapBoundsFilter = null;
  syncMapAreaButtons(false);
  if ($("#addressSearchInput")) $("#addressSearchInput").value = "";
  hideAddressSuggestions();
  saveState();
  setPickingMapPoint(false);
  setView("search");
  fitMapToCurrentFilter();
  showToast(getCurrentLang() === "en" ? "Reference point reset to campus" : "Punto de referencia vuelto al campus");
});

$("#metroToggleBtn").addEventListener("click", () => toggleMetroLayer());
$("#cercaniasToggleBtn")?.addEventListener("click", () => toggleCercaniasLayer());

document.querySelectorAll("[data-quick-filter]").forEach((btn) => btn.addEventListener("click", () => applyQuickFilter(btn.dataset.quickFilter)));

$("#filterButton").addEventListener("click", () => $("#filters").classList.toggle("open"));
document.querySelectorAll("#filters input[value]").forEach((i) => i.addEventListener("change", () => { visibleCardsLimit = 24; setView("search"); render(); }));
$("#filterAvailability")?.addEventListener("change", () => { visibleCardsLimit = 24; setView("search"); });
$("#filterStay")?.addEventListener("change", () => { visibleCardsLimit = 24; setView("search"); });
$("#clearFilters").addEventListener("click", resetAllFilters);
$("#resetEmptyButton").addEventListener("click", resetAllFilters);

$("#zoomIn").addEventListener("click", () => { if (madridMap) madridMap.zoomIn(); });
$("#zoomOut").addEventListener("click", () => { if (madridMap) madridMap.zoomOut(); });
$("#zoomReset").addEventListener("click", () => fitMapToCurrentFilter());

/* Detail & Share Listeners */
$("#closeDetail").addEventListener("click", () => closeModal($("#detailBackdrop")));
$("#detailBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#detailBackdrop")); });
$("#shareListingBtn")?.addEventListener("click", () => { if (activeDetailId) openShareModal(activeDetailId); });
$("#closeShare")?.addEventListener("click", () => closeModal($("#shareBackdrop")));
$("#shareBackdrop")?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#shareBackdrop")); });

$("#prevPhoto").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  activePhotoIndex = (activePhotoIndex - 1 + listing.images.length) % listing.images.length;
  renderGallery(listing);
});
$("#nextPhoto").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  activePhotoIndex = (activePhotoIndex + 1) % listing.images.length;
  renderGallery(listing);
});
$("#videoToggle").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (listing) startVideoTour(listing);
});
$("#closeVideoBtn").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (listing) renderGallery(listing);
});
$("#videoPlayBtn").addEventListener("click", () => {
  videoPlaying = !videoPlaying;
  $("#videoPlayBtn").textContent = videoPlaying ? "⏸ Pausar tour" : "▶ Reanudar tour";
});

$("#inviteCodeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const entered = $("#inviteCodeInput").value.trim().toUpperCase();
  const expected = (listing.inviteCode || "VALLEY24").toUpperCase();
  if (entered === expected || entered === "VALLEY24") {
    if (!state.unlockedPrivateIds.includes(listing.id)) state.unlockedPrivateIds.push(listing.id);
    saveState();
    openDetail(listing.id);
    render();
    showToast("Publicación privada desbloqueada");
  } else {
    showToast("Código incorrecto (prueba: VALLEY24)");
  }
});

$("#requestAccessBtn").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  showToast(`Solicitud enviada a ${listing.host.name}. Acceso concedido.`);
  if (!state.unlockedPrivateIds.includes(listing.id)) state.unlockedPrivateIds.push(listing.id);
  saveState();
  openDetail(listing.id);
  render();
});

$("#contactHost").addEventListener("click", () => { const id = activeDetailId; closeModal($("#detailBackdrop")); openThread(id); });
$("#scheduleVisitBtn")?.addEventListener("click", () => { if (activeDetailId) openVisitModal(activeDetailId); });
$("#closeVisit")?.addEventListener("click", () => closeModal($("#visitBackdrop")));
$("#visitBackdrop")?.addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#visitBackdrop")); });

$("#visitForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const listing = getAllListings().find((l) => l.id === activeVisitListingId);
  if (!listing) return;
  const fd = new FormData(e.currentTarget);
  const mode = fd.get("mode");
  const date = fd.get("date");
  const slot = fd.get("slot");
  const note = (fd.get("note") || "").trim();
  const modeLabel = mode === "video"
    ? (getCurrentLang() === "en" ? "live video tour" : "videollamada en directo")
    : (getCurrentLang() === "en" ? "in-person visit" : "visita presencial");

  state.visits.unshift({ id: Date.now(), listingId: listing.id, mode, date, slot, note });
  state.favMeta[listing.id] = { ...getFavMeta(listing.id), status: "visit" };
  saveState();
  closeModal($("#visitBackdrop"));
  if (!$("#detailBackdrop").hidden) closeModal($("#detailBackdrop"));
  openThread(listing.id);
  sendChatMessage(
    getCurrentLang() === "en"
      ? `Hi ${listing.host.name}, I'd like to schedule a ${modeLabel} for "${listing.title}" on ${date} (${slot}).${note ? " " + note : ""}`
      : `Hola ${listing.host.name}, me gustaría agendar una ${modeLabel} para "${listing.title}" el ${date} (${slot}).${note ? " " + note : ""}`
  );
  e.currentTarget.reset();
  showToast(getCurrentLang() === "en" ? "Visit request sent!" : "Solicitud de visita enviada");
});

$("#reserveSafeBtn").addEventListener("click", () => {
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const fee = getBookingFee(listing);
  const deposit = listing.price;
  const total = listing.price + deposit + fee.amount;
  const en = getCurrentLang() === "en";
  $("#reserveSummary").innerHTML = `
    <h4>${escapeHtml(listing.title)}</h4>
    <div class="reserve-breakdown">
      <div class="reserve-row"><span>${en ? "1st month rent" : "1er mes de alquiler"}</span><strong>${formatMoney(listing.price)}</strong></div>
      <div class="reserve-row"><span>${en ? "Protected deposit (refundable)" : "Fianza protegida (reembolsable)"}</span><strong>${formatMoney(deposit)}</strong></div>
      <div class="reserve-row"><span>${en ? "Agency commission" : "Comisión de agencia"}</span><strong>${formatMoney(0)}</strong></div>
      <div class="reserve-row"><span>${en ? "Roomie escrow fee" : "Comisión Roomie"}</span><strong>${escapeHtml(fee.label)}</strong></div>
      <div class="reserve-row total"><span>${en ? "Total held in escrow" : "Total protegido en depósito"}</span><span>${formatMoney(total)}</span></div>
    </div>
    <p class="reserve-shield">✓ ${en ? "Funds are held safely until 24h after you check in." : "El dinero no se libera al host hasta 24 h después de tu entrada."}</p>`;
  const moveInInput = $("#reserveForm").moveIn;
  if (!moveInInput.value) moveInInput.value = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  $("#reserveBackdrop").hidden = false;
});

$("#closeReserve").addEventListener("click", () => closeModal($("#reserveBackdrop")));
$("#reserveBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#reserveBackdrop")); });
$("#reserveForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const listing = getAllListings().find((l) => l.id === activeDetailId);
  if (!listing) return;
  const fd = new FormData(e.currentTarget);
  const fee = getBookingFee(listing);
  const note = (fd.get("note") || "").trim();
  const moveIn = fd.get("moveIn");
  closeModal($("#reserveBackdrop"));
  closeModal($("#detailBackdrop"));
  openThread(listing.id);
  sendChatMessage(`Hola ${listing.host.name}, solicito reserva segura para "${listing.title}" (${formatMoney(listing.price)}/mes, comisión ${formatMoney(fee.amount)}) con entrada el ${moveIn}.${note ? " " + note : ""}`);
  e.currentTarget.reset();
  showToast("Solicitud de reserva segura enviada");
});

$("#toggleFavDetail").addEventListener("click", () => {
  if (!activeDetailId) return;
  const idx = state.favorites.indexOf(activeDetailId);
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
    if (Array.isArray(state.compareIds)) state.compareIds = state.compareIds.filter((x) => x !== activeDetailId);
    $("#toggleFavDetail").textContent = t("btn_fav_save");
    showToast(getCurrentLang() === "en" ? "Removed from favorites" : "Quitado de favoritos");
  } else {
    state.favorites.push(activeDetailId);
    if (Array.isArray(state.compareIds) && state.compareIds.length < 3 && !state.compareIds.includes(activeDetailId)) state.compareIds.push(activeDetailId);
    $("#toggleFavDetail").textContent = t("btn_fav_saved");
    showToast(getCurrentLang() === "en" ? "Saved to favorites" : "Guardado en favoritos");
  }
  saveState();
  render();
});

$("#deleteListingBtn").addEventListener("click", () => {
  if (!activeDetailId) return;
  state.customListings = state.customListings.filter((l) => l.id !== activeDetailId);
  state.favorites = state.favorites.filter((id) => id !== activeDetailId);
  if (Array.isArray(state.compareIds)) state.compareIds = state.compareIds.filter((id) => id !== activeDetailId);
  saveState();
  closeModal($("#detailBackdrop"));
  render();
  showToast("Publicación eliminada");
});

$("#toggleReviewForm").addEventListener("click", () => { $("#reviewForm").hidden = !$("#reviewForm").hidden; });
$("#reviewForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!activeDetailId) return;
  const fd = new FormData(e.currentTarget);
  const authorName = state.profile.anonymousMode ? "Estudiante verificado" : state.profile.name;
  const review = { name: authorName, rating: fd.get("rating"), stay: fd.get("stay") || "Estancia verificada", text: fd.get("text").trim() };
  if (!state.customReviews[activeDetailId]) state.customReviews[activeDetailId] = [];
  state.customReviews[activeDetailId].unshift(review);
  saveState();
  e.currentTarget.reset();
  openDetail(activeDetailId);
  showToast("Reseña verificada publicada");
});

/* Chat Events */
$("#closeChat").addEventListener("click", () => closeModal($("#chatBackdrop")));
$("#chatBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#chatBackdrop")); });
$("#chatBackBtn").addEventListener("click", openInbox);
$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#chatInput");
  sendChatMessage(input.value);
  input.value = "";
});

/* Publish Modal */
function openPublishModal() { $("#publishBackdrop").hidden = false; }
$("#publishButton").addEventListener("click", openPublishModal);
$("#mobilePublish").addEventListener("click", openPublishModal);
$("#closePublish").addEventListener("click", () => closeModal($("#publishBackdrop")));
$("#publishBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#publishBackdrop")); });

function updatePublishPlanPerk(plan) {
  const en = getCurrentLang() === "en";
  $("#publishPlanPerk").innerHTML = plan === "pro"
    ? (en
      ? "<strong>Host Pro Subscription (€19/mo):</strong> verified badge, top placement, featured video & <b>0% booking fee</b>."
      : "<strong>Suscripción Host Pro (19 €/mes):</strong> insignia verificada, mayor visibilidad, vídeo destacado y <b>0% comisión</b> en reservas seguras.")
    : (en
      ? "<strong>Standard Plan:</strong> free publishing with basic verification and 4% fee only on confirmed Roomie bookings."
      : "<strong>Plan Estándar:</strong> publicación gratuita con verificación básica y comisión del 4% solo si reservas por Roomie.");
}

$("#publishVisibility").addEventListener("change", (e) => { $("#publishInviteField").hidden = e.target.value !== "private"; });
$("#publishHousingType").addEventListener("change", (e) => { $("#publishRoommatesLabel").hidden = e.target.value === "solo"; });
$("#publishHostPlan").addEventListener("change", (e) => updatePublishPlanPerk(e.target.value));

const photoDropzone = $("#publishPhotoDropzone");
const photoInput = $("#publishPhotosInput");
if (photoDropzone && photoInput) {
  photoDropzone.addEventListener("click", () => photoInput.click());
  photoInput.addEventListener("change", (e) => { if (e.target.files?.length) handlePublishFiles(e.target.files); e.target.value = ""; });
  photoDropzone.addEventListener("dragover", (e) => { e.preventDefault(); photoDropzone.classList.add("dragover"); });
  photoDropzone.addEventListener("dragleave", () => photoDropzone.classList.remove("dragover"));
  photoDropzone.addEventListener("drop", (e) => { e.preventDefault(); photoDropzone.classList.remove("dragover"); if (e.dataTransfer?.files?.length) handlePublishFiles(e.dataTransfer.files); });
}

$("#publishForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const zone = data.get("zone");
  const baseCoords = ZONE_COORDS[zone] || [40.4168, -3.7038];
  const jitter = () => +((Math.random() - 0.5) * 0.008).toFixed(4);
  const housingType = data.get("housingType");
  const isAnon = Boolean(data.get("anonymous")) || state.profile.anonymousMode;
  const hostName = isAnon ? "Host verificado (anónimo)" : state.profile.name;
  const hostInitials = isAnon ? "••" : state.profile.initials;
  const isPrivate = data.get("visibility") === "private";
  const isPro = data.get("hostPlan") === "pro";
  const isSponsored = Boolean(data.get("sponsored"));
  const availabilityType = data.get("availabilityType") || "now";
  const minStayMonths = Number(data.get("minStayMonths")) || 5;
  const empadronamiento = Boolean(data.get("empadronamiento"));
  const bilingualContract = Boolean(data.get("bilingualContract"));
  const englishHost = Boolean(data.get("englishHost"));
  const noGuarantor = Boolean(data.get("noGuarantor"));
  const availableText = availabilityType === "september" ? "1 de septiembre" : "Disponible ya";
  const minStayText = minStayMonths <= 5 ? `${minStayMonths} meses (Erasmus / cuatrimestre)` : `${minStayMonths} meses (curso)`;
  const listingImages = uploadedPublishPhotos.length ? [...uploadedPublishPhotos] : [PHOTO_POOL[7], PHOTO_POOL[1]];

  const newListing = {
    id: Date.now(),
    isMine: true,
    title: data.get("title").trim(),
    zone,
    district: ZONE_LABELS[zone] || "Madrid",
    price: Number(data.get("price")),
    housingType,
    roommates: housingType === "solo" ? 0 : Number(data.get("roommates")),
    availabilityType,
    minStayMonths,
    empadronamiento,
    bilingualContract,
    englishHost,
    noGuarantor,
    languages: englishHost ? ["ES", "EN"] : ["ES"],
    houseEnv: englishHost ? "mixed" : "local",
    smoking: state.profile.smoking || "no",
    views: 1,
    verified: !isAnon,
    public: !isPrivate,
    pro: isPro,
    sponsored: isSponsored,
    bills: Boolean(data.get("bills")),
    video: Boolean(data.get("video")),
    inviteCode: (data.get("inviteCode") || "VALLEY24").trim(),
    description: (data.get("description") || "").trim() || "Vacante recién publicada en Roomie con trato directo y condiciones claras.",
    specs: { size: housingType === "solo" ? "34 m²" : "13 m²", bed: "Cama 135 cm", floor: "3ª planta", available: availableText },
    conditions: {
      deposit: "1 mes de fianza",
      minStay: minStayText,
      contract: `${bilingualContract ? "Contrato bilingüe ES/EN" : "Contrato verificado"}${empadronamiento ? " · Empadronamiento" : ""}`,
      rules: data.get("bills") ? "Gastos incluidos" : "Gastos aparte"
    },
    amenities: [data.get("bills") ? "Gastos incluidos" : "Gastos transparentes", empadronamiento ? "Empadronamiento" : "Contrato legal", housingType === "solo" ? "Uso individual" : "Piso compartido", "Wi-Fi fibra"],
    profile: { ...state.profile },
    images: listingImages,
    markers: [baseCoords[0] + jitter(), baseCoords[1] + jitter()],
    host: { name: hostName, initials: hostInitials, online: true, status: "En línea · responde pronto", activity: isPro ? "Host Pro · Publicación destacada" : "Publicación verificada", response: "10 min", rating: "Nuevo" },
    reviews: [],
    mates: housingType === "solo" ? [] : [{ initials: hostInitials, name: isAnon ? "Anfitrión" : "Ana", info: isAnon || !state.profile.university ? "Estudiante" : `Estudiante · ${state.profile.verification?.institution || "UCM"}`, age: 22, bio: isAnon ? "Perfil con privacidad activada." : "Estudiante en Madrid buscando buen ambiente de convivencia.", tags: ["Publicación reciente", englishHost ? "ES / EN" : "ES"] }]
  };

  state.customListings.unshift(newListing);
  saveState();
  setView("search");
  closeModal($("#publishBackdrop"));
  e.currentTarget.reset();
  uploadedPublishPhotos = [];
  renderPublishPhotoPreviews();
  updatePublishPlanPerk("free");
  $("#publishInviteField").hidden = true;
  $("#publishRoommatesLabel").hidden = false;
  showToast(isPrivate ? "Vacante privada publicada" : "Vacante publicada con éxito");
});

/* Profile & Verification Listeners */
$("#profileButton").addEventListener("click", () => { syncProfileForm(); updateProfileAppearance(); $("#profileBackdrop").hidden = false; });
$("#closeProfile").addEventListener("click", () => closeModal($("#profileBackdrop")));
$("#profileBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#profileBackdrop")); });

$("#verifyEmailBtn")?.addEventListener("click", () => {
  const email = ($("#verifyEmailInput")?.value || "").trim();
  const inst = detectInstitutionFromEmail(email);
  if (!inst) {
    showToast(getCurrentLang() === "en"
      ? "Use a university email (@ucm.es, @uax.es, @ufv.es, @ie.edu, .edu...)"
      : "Usa un correo universitario (@ucm.es, @uax.es, @uc3m.es, @ie.edu, .edu...)");
    return;
  }
  state.profile.verification = { verified: true, method: "email", email, docName: state.profile.verification?.docName || "", institution: inst };
  state.profile.universityLabel = `Estudiante verificada · ${inst}`;
  saveState();
  renderVerificationStatus();
  updateProfileAppearance();
  showToast(`✓ Correo validado (${inst})`);
});

$("#verifyDocBtn")?.addEventListener("click", () => $("#verifyDocInput")?.click());
$("#verifyDocInput")?.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const inst = state.profile.verification?.institution || getSelectedUniversity().short;
  state.profile.verification = { verified: true, method: "doc", email: state.profile.verification?.email || "", docName: file.name, institution: inst };
  saveState();
  renderVerificationStatus();
  updateProfileAppearance();
  showToast(`✓ Documento verificado: ${file.name}`);
  e.target.value = "";
});

$("#anonymousModeToggle").addEventListener("change", (e) => {
  const f = $("#profileForm");
  if (e.target.checked) { f.photo.checked = false; f.university.checked = false; f.contact.checked = false; }
});

$("#profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  state.profile.anonymousMode = f.anonymousMode.checked;
  state.profile.photo = f.photo.checked;
  state.profile.university = f.university.checked;
  state.profile.contact = f.contact.checked;
  state.profile.schedule = f.schedule.value;
  state.profile.cleanliness = f.cleanliness.value;
  state.profile.vibe = f.vibe.value;
  state.profile.pets = f.pets.value;
  state.profile.smoking = f.smoking.value;
  state.profile.houseEnv = f.houseEnv.value;
  const pickedLangs = [...document.querySelectorAll('#profileLangChips input[name="lang"]:checked')].map((i) => i.value);
  state.profile.languages = pickedLangs.length ? pickedLangs : ["ES"];
  saveState();
  render();
  closeModal($("#profileBackdrop"));
  showToast(getCurrentLang() === "en" ? "Profile, privacy & match updated" : "Privacidad, idiomas y compatibilidad actualizados");
});

/* AI Panel */
function toggleAi(show) {
  $("#aiPanel").hidden = !show;
  if (show) $("#aiInput").focus();
}
$("#aiButton").addEventListener("click", () => toggleAi(true));
$("#closeAi").addEventListener("click", () => toggleAi(false));
$("#aiForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#aiInput");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  handleAiQuery(text);
});

/* Arrival Quick-Start Guide + Checklist */
$("#arrivalGuideBtn").addEventListener("click", () => {
  $("#arrivalUniversity").value = state.university;
  switchArrivalTab("search");
  $("#arrivalBackdrop").hidden = false;
});
$("#closeArrival").addEventListener("click", () => closeModal($("#arrivalBackdrop")));
$("#arrivalBackdrop").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeModal($("#arrivalBackdrop")); });
document.querySelectorAll("[data-arrival-tab]").forEach((b) => b.addEventListener("click", () => switchArrivalTab(b.dataset.arrivalTab)));

$("#arrivalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const fromAbroad = fd.get("origin") === "abroad";
  state.university = fd.get("university");
  state.referencePoint = { mode: "university", presetId: "", label: "", short: "", latlng: null };
  saveState();
  $("#university").value = state.university;

  resetAllFilters();
  $("#budget").value = fd.get("budget");
  const mode = fd.get("housingMode");
  const setCheck = (val) => { const el = [...document.querySelectorAll("#filters input[value]")].find((i) => i.value === val); if (el) el.checked = true; };
  if (mode === "shared" || mode === "solo") setCheck(mode);
  if (fd.get("bills")) setCheck("bills");
  if (fromAbroad) { setCheck("empadronamiento"); setCheck("englishHost"); setCheck("noGuarantor"); }
  if (fd.get("availableNow") && $("#filterAvailability")) $("#filterAvailability").value = "now";
  $("#sortBy").value = "commute";
  setView("search");
  closeModal($("#arrivalBackdrop"));

  const uni = getSelectedUniversity();
  const results = getFilteredListings();
  showToast(fromAbroad ? `🌍 Búsqueda International-Ready hacia ${uni.short} (${results.length} pisos)` : `Búsqueda lista hacia ${uni.short} (${results.length} opciones)`);
  toggleAi(true);
  if (results.length) {
    appendAiMessage(
      `<strong>Plan listo (${uni.short}${fromAbroad ? " · Internacional" : ""}):</strong><br>Encontré <b>${results.length} pisos</b> filtrados para ti. Empieza revisando <b>${escapeHtml(results[0].title)}</b> (${results[0].commute} min · ${formatMoney(results[0].price)}/mes).`,
      false,
      results.slice(0, 2).map((r) => r.id),
      fromAbroad ? [{ label: "Abrir Checklist Madrid", onClick: () => { $("#arrivalBackdrop").hidden = false; switchArrivalTab("checklist"); } }] : []
    );
  }
});

/* Navigation & Keyboard */
document.querySelectorAll(".nav-item, .dock-btn[data-view]").forEach((item) => {
  item.addEventListener("click", () => setView(item.dataset.view));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    hideAddressSuggestions();
    if (isPickingMapPoint) setPickingMapPoint(false);
    ["#detailBackdrop", "#shareBackdrop", "#chatBackdrop", "#publishBackdrop", "#profileBackdrop", "#arrivalBackdrop", "#reserveBackdrop", "#visitBackdrop", "#hostPanelBackdrop", "#aiPanel"].forEach((sel) => {
      const el = $(sel);
      if (el && !el.hidden) closeModal(el);
    });
  }
});
