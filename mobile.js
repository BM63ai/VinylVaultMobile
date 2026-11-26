const baseFormats = ["Albums", "7\"", "10\"", "12\"", "CD Albums", "CD Singles", "Cassettes", "Cassingles", "Box Set", "DVD", "Blu-ray", "Flexi Disc"];
const formatOptions = ["7\" Single", "7\" Picture Disc", "7\" Shaped Picture Disc", "10\" Single", "12\" Single", "12\" Picture Disc", "12\" Zoetrope", "Album", "Album + 7\"", "Album + 12\"", "Album + CD", "Album Picture Disc", "Album Zoetrope", "Blu-ray", "Box Set", "Cassette", "Cassingle", "CD Album", "CD Album + DVD", "CD Album + CD Single", "CD Single", "DVD", "Flexi Disc", "SACD", "SACD + DVD"];
const formatAliases = {
  "7\" Single": "7\"",
  "10\" Single": "10\"",
  "12\" Single": "12\"",
  Album: "Albums",
  Cassette: "Cassettes",
  Cassingle: "Cassingles",
  "CD Album": "CD Albums",
  "CD Single": "CD Singles"
};
const genres = ["Rock", "Pop", "Dance", "Electronic", "Hip Hop", "Jazz", "Soul", "Funk", "Reggae", "Blues", "Classical", "Country", "Alternative", "Soundtrack", "Disco", "Radio Show"];
const countries = ["UK", "US", "Germany", "Japan", "Australia", "Netherlands", "Canada", "Italy", "France", "Spain", "Sweden", "Denmark", "Belgium", "Switzerland", "Norway", "Austria", "Finland", "Ireland", "New Zealand", "Brazil"];
const recordLabels = ["Universal Music Group", "Sony Music Entertainment", "Warner Music Group", "Atlantic Records", "Columbia Records", "Capitol Records", "Island Records", "RCA Records", "Polydor Records", "ZTT Records", "Virgin Records", "Mute Records", "Parlophone", "Factory Records"];
const vinylColours = ["Black / Yellow", "Blue", "Blue / Pink", "Blue / Purple Marble", "Blue Marbled Swirl", "Clear", "Dove Grey", "Gold", "Green", "Mint Green / Blue", "Monochrome", "Orange", "Orange / Green / Pink / Blue", "Peach", "Pearl", "Pink", "Purple", "Recycled Red", "Red", "Silver", "Starburst Pink / Purple Splatter", "Teal", "Translucent Pink", "Transparent Blue", "Turquoise", "White", "Yellow", "Yellow / Blue"];

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

const creditGroups = {
  bandMembers: 8,
  songwriters: 5,
  producers: 4,
  engineers: 4,
  coProducers: 4,
  asstEngineers: 4,
  recordedAt: 4,
  mixedBy: 4,
  masteredBy: 1,
  masteredAt: 1
};
const creditLabels = {
  bandMembers: "Band Members",
  songwriters: "Songwriters",
  producers: "Producers",
  engineers: "Engineers",
  coProducers: "Co Producers",
  asstEngineers: "Asst Engineers",
  recordedAt: "Recorded At",
  mixedBy: "Mixed By",
  masteredBy: "Mastered By",
  masteredAt: "Mastered At"
};
const storeKey = "vinyl-vault-clz-records-v1";
const dirtyKey = "vinyl-vault-database-dirty-v1";
const discogsTokenKey = "vinyl-vault-discogs-token-v1";
const hideCollectionValueKey = "vinyl-vault-hide-collection-value-v1";
const vaultSettingsKey = "vinyl-vault-settings-v1";
const coverStoreKey = "vinyl-vault-cover-files-v1";
const dbName = "vinyl-vault-mobile-db";
const dbStoreName = "keyval";
const blankCover = "Pics/Blank.png";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const state = {
  records: [],
  filtered: [],
  visibleLimit: 120,
  activeFormat: "",
  selectedId: "",
  selectedCatalogueId: "",
  editingId: "",
  pendingCoverFile: null,
  pendingCoverUrl: "",
  pendingRemoteCoverUrl: "",
  coverDirectoryHandle: null,
  coverFiles: new Map(),
  coverArchiveFiles: new Map(),
  coverFileUrls: [],
  discogsResults: [],
  discogsAllResults: [],
  discogsFormatFilter: "all",
  discogsYearFilter: "all",
  discogsSearchRequest: null,
  discogsPage: 1,
  discogsPages: 1,
  discogsImageLoadId: 0,
  discogsToken: "",
  activeScreen: "collectionScreen",
  collectionScrollTop: 0,
  catalogueScrollTop: 0,
  collectionReturnId: "",
  lastCollectionScrollTop: 0,
  formatNavHidden: false,
  hideCollectionValue: false,
  vaultSettings: { hideMatrixNumber: false, yearOnly: false, ignoreThe: true },
  onThisDayRecordId: "",
  selectedGenres: [],
  barcodeScanActive: false,
  barcodeScanBuffer: "",
  barcodeScanTimer: null,
  zipSaveInProgress: false,
  preparedZipBlob: null,
  preparedZipCoverCount: 0,
  zipPreviewPending: false,
  zipPreviewOpened: false,
  formBaseline: ""
};

const fields = {
  recordId: $("#recordId"),
  artist: $("#artist"),
  title: $("#title"),
  genre: $("#genre"),
  format: $("#format"),
  label: $("#label"),
  catalogueNumber: $("#catalogueNumber"),
  year: $("#year"),
  country: $("#country"),
  speed: $("#speed"),
  tracks: $("#tracks"),
  copies: $("#copies"),
  value: $("#value"),
  signed: $("#signed"),
  sealed: $("#sealed"),
  promo: $("#promo"),
  remaster: $("#remaster"),
  live: $("#live"),
  limitedEdition: $("#limitedEdition"),
  limitedNumber: $("#limitedNumber"),
  limitedTotal: $("#limitedTotal"),
  vinylColour: $("#vinylColour"),
  barCode: $("#barCode"),
  matrixNumber: $("#matrixNumber"),
  cover: $("#cover"),
  notes: $("#notes"),
  releaseInfo: $("#releaseInfo")
};

const comboInputIds = ["artist", "genre", "format", "label", "country", "speed", "vinylColour"];
const dropdownManageFields = [
  ["artist", "Artists"],
  ["genre", "Genres"],
  ["format", "Formats"],
  ["label", "Labels"],
  ["country", "Countries"],
  ["speed", "Speeds"],
  ["vinylColour", "Vinyl Colours"]
];
const desktopFormatTiles = {
  Albums: "album.jpg",
  "7\"": "7.jpg",
  "10\"": "10.jpg",
  "12\"": "12.jpg",
  "CD Albums": "cd.jpg",
  "CD Singles": "cd-single.jpg",
  Cassettes: "cassette.jpg",
  Cassingles: "cassingle.jpg",
  "Box Set": "boxset.jpg",
  DVD: "dvd.jpg",
  "Blu-ray": "bluray.jpg",
  "Flexi Disc": "flexidisc.jpg"
};
const desktopFormatInputs = {
  Albums: "Album",
  "7\"": "7\" Single",
  "10\"": "10\" Single",
  "12\"": "12\" Single",
  "CD Albums": "CD Album",
  "CD Singles": "CD Single",
  Cassettes: "Cassette",
  Cassingles: "Cassingle",
  "Box Set": "Box Set",
  DVD: "DVD",
  "Blu-ray": "Blu-ray",
  "Flexi Disc": "Flexi Disc"
};
const ipadLandscapeEditorQuery = window.matchMedia("(min-width: 768px) and (min-height: 600px) and (orientation: landscape)");
const ipadMiniLandscapeQuery = window.matchMedia("(min-width: 1024px) and (max-width: 1139px) and (orientation: landscape)");
const isIPadDevice = /iPad/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
document.documentElement.classList.toggle("is-ipad-device", isIPadDevice);
if (isIPadDevice) {
  const viewport = document.querySelector('meta[name="viewport"]');
  viewport?.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover");
  ["gesturestart", "gesturechange", "gestureend"].forEach((eventName) => {
    document.addEventListener(eventName, (event) => event.preventDefault(), { passive: false });
  });
}

function syncIPadMiniReleasePreview() {
  const panel = document.querySelector("#formPreviewPanel");
  const rail = document.querySelector(".app-header");
  const railNav = rail?.querySelector(".desktop-rail-nav");
  const formActions = document.querySelector("#recordForm .sticky-actions");
  if (!panel || !rail || !formActions) return;

  if (isIPadDevice && ipadMiniLandscapeQuery.matches) {
    if (panel.parentElement !== rail) rail.insertBefore(panel, railNav || null);
    panel.classList.add("rail-release-preview");
    return;
  }

  if (panel.parentElement !== formActions.parentElement) {
    formActions.parentElement.insertBefore(panel, formActions);
  }
  panel.classList.remove("rail-release-preview");
}

syncIPadMiniReleasePreview();
ipadMiniLandscapeQuery.addEventListener?.("change", syncIPadMiniReleasePreview);
const desktopFieldLayoutItems = [
  "#artist",
  "#title",
  "#format",
  "#genre",
  "#label",
  "#year",
  "#catalogueNumber",
  "#barCode",
  "#tracks",
  "#matrixNumber",
  "#vinylColour",
  "#limitedEdition",
  "#limitedNumber",
  "#limitedTotal",
  "#country",
  "#speed",
  "#signed",
  "#live",
  "#value",
  "#copies",
  "#sealed",
  "#promo",
  "#loadCoverImage",
  "#removeCover",
  "#remaster",
  "#discogsSearchForm"
];
const desktopActionLayoutItems = [];
const desktopFieldLayoutOriginals = new Map();
let ipadEditorPortalMarker = null;
let ipadEditorPortalSection = null;

function mountIpadEditorPanel(section) {
  if (!section || ipadEditorPortalSection === section) return;
  restoreIpadEditorPanel();
  ipadEditorPortalMarker = document.createComment("ipad-editor-origin");
  section.parentNode.insertBefore(ipadEditorPortalMarker, section);
  document.body.appendChild(section);
  ipadEditorPortalSection = section;
  document.body.classList.add("ipad-editor-open");
  $(".mobile-app")?.setAttribute("inert", "");
}

function restoreIpadEditorPanel() {
  if (ipadEditorPortalSection && ipadEditorPortalMarker?.parentNode) {
    ipadEditorPortalMarker.parentNode.insertBefore(ipadEditorPortalSection, ipadEditorPortalMarker);
    ipadEditorPortalMarker.remove();
  }
  ipadEditorPortalSection = null;
  ipadEditorPortalMarker = null;
  document.body.classList.remove("ipad-editor-open");
  $(".mobile-app")?.removeAttribute("inert");
}

function loadVaultSettings() {
  try {
    return { hideMatrixNumber: false, yearOnly: false, ignoreThe: true, ...JSON.parse(localStorage.getItem(vaultSettingsKey) || "{}") };
  } catch {
    return { hideMatrixNumber: false, yearOnly: false, ignoreThe: true };
  }
}

function saveVaultSettings() {
  localStorage.setItem(vaultSettingsKey, JSON.stringify(state.vaultSettings));
}

function applyVaultSettings() {
  const hideMatrix = Boolean(state.vaultSettings.hideMatrixNumber);
  fields.matrixNumber.disabled = hideMatrix;
  fields.matrixNumber.closest("label")?.classList.toggle("setting-hidden-field", hideMatrix);
  if (hideMatrix) fields.matrixNumber.placeholder = "Hidden in Settings";
  else fields.matrixNumber.placeholder = "Runout / matrix";
  $("#hideMatrixNumber").checked = hideMatrix;
  $("#yearOnly").checked = Boolean(state.vaultSettings.yearOnly);
  $("#ignoreThe").checked = state.vaultSettings.ignoreThe !== false;
  if (fields.year.dataset.fullDate) {
    const fullDate = cleanYear(fields.year.dataset.fullDate);
    fields.year.value = state.vaultSettings.yearOnly ? (fullDate.match(/\d{4}/)?.[0] || fullDate) : fullDate;
  }
  syncFormatFieldAvailability();
}

function setReleaseDateField(value) {
  const fullDate = cleanYear(value);
  fields.year.dataset.fullDate = fullDate;
  fields.year.value = state.vaultSettings.yearOnly ? (fullDate.match(/\d{4}/)?.[0] || fullDate) : fullDate;
}

function formReleaseDateValue() {
  const shown = cleanYear(fields.year.value);
  const stored = cleanYear(fields.year.dataset.fullDate || "");
  const storedYear = stored.match(/\d{4}/)?.[0] || stored;
  return state.vaultSettings.yearOnly && stored && shown === storedYear ? stored : shown;
}

function stringValue(value) {
  return value === null || value === undefined
    ? ""
    : String(value).trim()
      .replace(/[\u0010-\u001F]+/g, " - ")
      .replace(/([A-Za-z])"([A-Za-z])/g, "$1'$2")
      .replace(/&#10026;|&#x272a;/gi, "*")
      .replace(/&#10010;|&#x271a;/gi, "+");
}

function escapeHtml(value) {
  return stringValue(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function uniqueCleanValues(values) {
  const seen = new Set();
  return values.map(stringValue).filter((value) => {
    const key = value.toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function normalizeYesNo(value) {
  return /^yes$/i.test(stringValue(value)) || value === true ? "Yes" : "No";
}

function cleanMoney(value) {
  const cleaned = stringValue(value).replace(/[^0-9.]/g, "");
  if (!cleaned) return "";
  const number = Number(cleaned);
  return Number.isFinite(number) ? number.toFixed(2) : "";
}

function formatMoney(value) {
  const number = Number(value || 0);
  return number ? `\u00A3${number.toFixed(2)}` : "-";
}

function cleanLimitedNumber(value) {
  return stringValue(value).replace(/[^0-9]/g, "").replace(/^0+/, "");
}

function formatLimitedNumber(value) {
  const cleaned = cleanLimitedNumber(value);
  return cleaned ? cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function pad(value) { return String(value).padStart(2, "0"); }
function monthNameToNumber(value) {
  const index = months.findIndex((month) => month.toLowerCase() === stringValue(value).toLowerCase());
  return index >= 0 ? index + 1 : 0;
}
function isPlausibleYear(value) {
  const year = Number(value);
  return Number.isInteger(year) && year >= 1000 && year <= 2999;
}
function fullDate(dayValue, monthValue, yearValue) {
  const day = Number(dayValue);
  const month = Number(monthValue);
  const year = Number(yearValue);
  if (!isPlausibleYear(year) || month < 1 || month > 12 || day < 1 || day > new Date(year, month, 0).getDate()) return null;
  return { display: `${pad(day)}/${pad(month)}/${year}`, sortKey: Number(`${year}${pad(month)}${pad(day)}`) };
}
function monthYear(monthValue, yearValue) {
  const month = Number(monthValue);
  const year = Number(yearValue);
  if (!isPlausibleYear(year) || month < 1 || month > 12) return null;
  return { display: `${months[month - 1]}/${year}`, sortKey: Number(`${year}${pad(month)}00`) };
}
function expandYear(value) {
  const text = String(value).padStart(2, "0");
  if (text.length === 4) return text;
  const year = Number(text);
  return String(year >= 50 ? 1900 + year : 2000 + year);
}
function parseReleaseDateInput(value) {
  const text = stringValue(value).replace(/\s+/g, " ");
  if (!text) return null;
  let match = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match) return fullDate(match[3], match[2], match[1]);
  match = text.match(/^(\d{1,2})[\/. -](\d{1,2})[\/. -](\d{2}|\d{4})$/);
  if (match) return fullDate(match[1], match[2], expandYear(match[3]));
  match = text.match(/^(\d{1,2})[\/. -](\d{4})$/);
  if (match) return monthYear(match[1], match[2]);
  match = text.match(/^([A-Za-z]+)[\/. -](\d{4})$/);
  if (match && monthNameToNumber(match[1])) return monthYear(monthNameToNumber(match[1]), match[2]);
  const compact = text.replace(/\s/g, "");
  if (!/^\d+$/.test(compact)) return null;
  if (compact.length === 8) return fullDate(compact.slice(0, 2), compact.slice(2, 4), compact.slice(4));
  if (compact.length === 6) return fullDate(compact.slice(0, 2), compact.slice(2, 4), expandYear(compact.slice(4))) || monthYear(compact.slice(0, 2), compact.slice(2));
  if (compact.length === 4 && Number(compact.slice(0, 2)) >= 1 && Number(compact.slice(0, 2)) <= 12) return monthYear(compact.slice(0, 2), expandYear(compact.slice(2)));
  if (compact.length === 4 && isPlausibleYear(compact)) return { display: compact, sortKey: Number(`${compact}0101`) };
  return null;
}
function cleanYear(value) {
  const text = stringValue(value).replace(/\s+/g, " ");
  if (!text) return "";
  const parsed = parseReleaseDateInput(text);
  if (parsed) return parsed.display;
  if (/^\d{1,2}[\/. -]\d{1,2}$/.test(text)) return "";
  const year = text.match(/\d{4}/);
  return year ? year[0] : text;
}
function releaseDateSortKey(value) {
  const parsed = parseReleaseDateInput(value);
  if (parsed) return parsed.sortKey;
  const text = cleanYear(value);
  const year = text.match(/^\d{4}$/);
  return year ? Number(`${text}0101`) : 99999999;
}

function normalizeGenre(genre) {
  const value = stringValue(genre);
  if (!value || /^other$/i.test(value)) return "";
  if (/^disco\s*\/\s*grunge$/i.test(value)) return "Disco";
  return genres.find((item) => item.toLowerCase() === value.toLowerCase()) || value;
}

function normalizeGenres(value) {
  const values = Array.isArray(value) ? value : stringValue(value).split(",");
  return uniqueCleanValues(values.map(normalizeGenre).filter(Boolean)).slice(0, 3);
}

function genreText(value) {
  return normalizeGenres(value).join(", ");
}

function normalizeFormat(format) {
  const value = stringValue(format);
  const lower = value.toLowerCase();
  const dropdownMatch = formatOptions.find((item) => item.toLowerCase() === lower);
  if (dropdownMatch) return formatAliases[dropdownMatch] || dropdownMatch;
  if (lower.includes("7")) return "7\"";
  if (lower.includes("10")) return "10\"";
  if (lower.includes("12")) return "12\"";
  if (lower.includes("cd") && lower.includes("single")) return "CD Singles";
  if (lower.includes("cd") || lower === "sacd" || lower === "scad") return "CD Albums";
  if (lower.includes("cassingle") || (lower.includes("cassette") && lower.includes("single"))) return "Cassingles";
  if (lower.includes("cassette")) return "Cassettes";
  if (lower.includes("box")) return "Box Set";
  if (lower.includes("blu")) return "Blu-ray";
  if (lower.includes("dvd")) return "DVD";
  if (lower.includes("flexi")) return "Flexi Disc";
  if (lower.includes("all media")) return "Albums";
  if (lower === "vinyl" || lower.includes("album") || lower.includes("lp")) return "Albums";
  return value || "Albums";
}

function dropdownFormatValue(format) {
  return Object.entries(formatAliases).find(([, stored]) => stored === format)?.[0] || format;
}

function tabFormat(format) {
  const value = stringValue(format).toLowerCase();
  if (!value) return "";
  if (/^album\s*\+\s*(7"?|12"?|cd)$/.test(value)) return "Albums";
  if (/^(cd album|sacd)\s*\+\s*(dvd|cd single)$/.test(value)) return "CD Albums";
  if (/\bcd\s*single(s)?\b/.test(value)) return "CD Singles";
  if (/\bcd\s*album(s)?\b/.test(value) || value === "cd" || value === "sacd" || value === "scad") return "CD Albums";
  if (value === "album picture disc" || value === "album zoetrope") return "Albums";
  if (value.includes("10")) return "10\"";
  if (value.includes("12")) return "12\"";
  if (value.includes("7")) return "7\"";
  if (value.includes("album")) return "Albums";
  return {
    cassette: "Cassettes",
    cassettes: "Cassettes",
    cassingle: "Cassingles",
    cassingles: "Cassingles",
    dvd: "DVD",
    dvds: "DVD",
    "blu-ray": "Blu-ray",
    bluray: "Blu-ray",
    "box set": "Box Set",
    "box sets": "Box Set",
    "flexi disc": "Flexi Disc",
    "flexi discs": "Flexi Disc"
  }[value] || format;
}

function formatLabel(format) {
  const labels = {
    all: "All Formats",
    Albums: "Albums",
    "7\"": "7\" Singles",
    "10\"": "10\" Singles",
    "12\"": "12\" Singles",
    Cassettes: "Cassettes",
    Cassingles: "Cassingles",
    "CD Albums": "CD Albums",
    "CD Singles": "CD Singles",
    "Box Set": "Boxsets",
    "Flexi Disc": "Flexidiscs"
  };
  return labels[format] || format;
}

function isBaseFormat(format) {
  return baseFormats.includes(format);
}

function storedFormatLabel(format) {
  return dropdownFormatValue(normalizeFormat(format));
}

function allMobileFormats() {
  return baseFormats;
}

function recordMatchesActiveFormat(record, activeFormat = state.activeFormat) {
  if (!activeFormat) return false;
  if (activeFormat === "all") return true;
  if (isBaseFormat(activeFormat)) return tabFormat(record.format) === activeFormat;
  return storedFormatLabel(record.format).toLowerCase() === activeFormat.toLowerCase()
    || stringValue(record.format).toLowerCase() === activeFormat.toLowerCase();
}

function defaultFormatForActiveTab() {
  const active = state.activeFormat;
  if (!active || active === "all") return "";
  const defaults = {
    Albums: "Album",
    "7\"": "7\" Single",
    "10\"": "10\" Single",
    "12\"": "12\" Single",
    Cassettes: "Cassette",
    Cassingles: "Cassingle",
    "CD Albums": "CD Album",
    "CD Singles": "CD Single",
    "Box Set": "Box Set",
    DVD: "DVD",
    "Blu-ray": "Blu-ray",
    "Flexi Disc": "Flexi Disc"
  };
  return defaults[active] || active;
}

function displayFormat(format) {
  return dropdownFormatValue(format);
}

function currentStoredFormat() {
  return formatAliases[fields.format.value] || fields.format.value;
}

function matrixDisabledForFormat(format = "") {
  const value = stringValue(format).trim().toLowerCase().replace(/\s+/g, " ");
  return ["cassette", "cassettes", "cassingle", "cassingles"].includes(value);
}

function vinylColourDisabledForFormat(format = "") {
  const value = stringValue(format).trim().toLowerCase().replace(/\s+/g, " ");
  return /^cd(?:\s|$)/.test(value) || ["cd", "cassette", "cassettes", "cassingle", "cassingles", "box set", "boxset", "dvd", "blu-ray", "bluray"].includes(value);
}

function syncFormatFieldAvailability() {
  const format = currentStoredFormat();
  const matrixUnavailable = matrixDisabledForFormat(format);
  if (matrixUnavailable && fields.matrixNumber.value && fields.matrixNumber.value !== "–") fields.matrixNumber.dataset.storedValue = fields.matrixNumber.value;
  fields.matrixNumber.disabled = matrixUnavailable || Boolean(state.vaultSettings.hideMatrixNumber);
  fields.matrixNumber.classList.toggle("format-unavailable-value", matrixUnavailable);
  if (matrixUnavailable) fields.matrixNumber.value = "–";
  else if (fields.matrixNumber.value === "–") fields.matrixNumber.value = fields.matrixNumber.dataset.storedValue || "";

  const colourUnavailable = vinylColourDisabledForFormat(format);
  if (colourUnavailable && fields.vinylColour.value && fields.vinylColour.value !== "–") fields.vinylColour.dataset.storedValue = fields.vinylColour.value;
  fields.vinylColour.disabled = colourUnavailable;
  fields.vinylColour.closest(".combo-field")?.querySelector(".combo-toggle")?.toggleAttribute("disabled", colourUnavailable);
  fields.vinylColour.classList.toggle("format-unavailable-value", colourUnavailable);
  if (colourUnavailable) fields.vinylColour.value = "–";
  else if (fields.vinylColour.value === "–") fields.vinylColour.value = fields.vinylColour.dataset.storedValue || "";
}

function applyFormatDefaults() {
  const format = stringValue(currentStoredFormat()).toLowerCase();
  if (!fields.speed.value.trim()) {
    if (format.includes("album") || format === "albums") fields.speed.value = "33 1/3 RPM";
    if (format.includes("7") || format.includes("10") || format.includes("12") || format.includes("single") || format.includes("flexi")) fields.speed.value = "45 RPM";
  }
  if (/picture disc|zoetrope|cassingle/.test(format) && fields.limitedEdition.value !== "Yes") {
    fields.limitedEdition.value = "Yes";
  }
  const usesRpm = /album|7|10|12|single|flexi/.test(format) && !/^cd/.test(format);
  fields.speed.disabled = !usesRpm && format !== "album + cd";
  if (fields.speed.disabled) fields.speed.value = "";
  syncFormatFieldAvailability();
}

function displayArtistName(artist) {
  const value = stringValue(artist).trim();
  const trailingArticle = value.match(/^(.+?),\s*The$/i);
  return trailingArticle ? `The ${trailingArticle[1].trim()}` : value;
}

function sortArtist(artist, record = null) {
  const value = stringValue(record?.artistSort) || displayArtistName(artist);
  return state.vaultSettings.ignoreThe !== false ? value.replace(/^the\s+/i, "") : value;
}

function normalizeTrackSide(value) {
  const side = stringValue(value).toUpperCase();
  if (/^7"?$/.test(side)) return "7\"";
  if (/^10"?$/.test(side)) return "10\"";
  if (/^12"?$/.test(side)) return "12\"";
  return side;
}
function formatTotalDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${pad(minutes)}:${pad(seconds)}`;
}
function formatTrackDuration(value) {
  const text = stringValue(value);
  if (!text) return "";
  const colon = text.match(/^(\d{1,3}):(\d{1,2})$/);
  if (colon) return formatTotalDuration(Number(colon[1]) * 60 + Number(colon[2]));
  const digits = text.replace(/\D/g, "");
  if (!digits) return "";
  return formatTotalDuration(Number(digits.slice(0, -2) || 0) * 60 + Number(digits.slice(-2)));
}
function trackDurationSeconds(value) {
  const match = formatTrackDuration(value).match(/^(\d+):(\d{2})$/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
}
function isTrackHeader(track) {
  return track?.type === "header";
}
function normalizeTrackListing(value) {
  if (!Array.isArray(value)) return [];
  return value.map((track) => {
    const type = stringValue(track.type).toLowerCase();
    if (type === "header" || track.header === true) return { type: "header", title: stringValue(track.title || track.headerText || track.name) };
    return {
      type: "track",
      side: normalizeTrackSide(track.side),
      number: stringValue(track.number || track.no || track.trackNumber),
      title: stringValue(track.title || track.trackTitle || track.name),
      duration: formatTrackDuration(track.duration || track.length)
    };
  }).filter((track) => isTrackHeader(track) ? track.title : (track.side || track.number || track.title || track.duration));
}
function compareTrackSides(a, b) {
  return normalizeTrackSide(a || "A").localeCompare(normalizeTrackSide(b || "A"), undefined, { numeric: true });
}
function sortTracksBySide(rows) {
  // Preserve the authored order so section headers and multi-disc groups stay together.
  return rows;
}
function renumberTracksBySide(rows) {
  const counts = {};
  rows.forEach((track) => {
    if (isTrackHeader(track)) return;
    track.side = normalizeTrackSide(track.side || "A");
    counts[track.side] = (counts[track.side] || 0) + 1;
    track.number = String(counts[track.side]);
  });
  return rows;
}
function countTrackRows(rows) {
  return normalizeTrackListing(rows).filter((track) => !isTrackHeader(track)).length;
}

function normalizeCredits(value = {}) {
  return Object.fromEntries(Object.keys(creditGroups).map((key) => [key, uniqueCleanValues(value?.[key] || []).slice(0, creditGroups[key])]));
}

function normalizeImportedRecord(record = {}) {
  const normalized = {
    ...record,
    id: record.id || crypto.randomUUID(),
    artist: stringValue(record.artist),
    artistSort: stringValue(record.artistSort),
    title: stringValue(record.title),
    genre: genreText(record.genre),
    format: normalizeFormat(record.format),
    year: cleanYear(record.year || record.releaseDate),
    label: stringValue(record.label),
    catalogueNumber: stringValue(record.catalogueNumber || record.catalogue || record.catNumber),
    barCode: stringValue(record.barCode || record.barcode || record.upc || record.ean),
    speed: stringValue(record.speed),
    signed: normalizeYesNo(record.signed),
    sealed: normalizeYesNo(record.sealed),
    promo: normalizeYesNo(record.promo),
    remaster: normalizeYesNo(record.remaster),
    live: normalizeYesNo(record.live),
    tracks: Number(record.tracks) || "",
    copies: Number(record.copies) || "",
    value: cleanMoney(record.value || record.currentValue || record.price),
    country: stringValue(record.country),
    matrixNumber: stringValue(record.matrixNumber || record.matrix || record.matrixNo),
    vinylColour: stringValue(record.vinylColour || record.vinylColor || record.colour || record.color),
    limitedNumber: stringValue(record.limitedNumber || record.limitedEditionNumber),
    limitedTotal: stringValue(record.limitedTotal || record.limitedEditionTotal),
    limitedEdition: normalizeYesNo(record.limitedEdition),
    notes: stringValue(record.notes),
    releaseInfo: stringValue(record.releaseInfo || record.releaseNotes || record.discogsNotes),
    credits: normalizeCredits(record.credits),
    trackListing: normalizeTrackListing(record.trackListing || record.tracksList || record.tracklist),
    cover: stringValue(record.cover),
    addedAt: stringValue(record.addedAt) || new Date().toISOString()
  };
  normalized.tracks = countTrackRows(normalized.trackListing) || normalized.tracks;
  return normalized;
}

let dbPromise = null;

function openVaultDb() {
  if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB is not available."));
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.addEventListener("upgradeneeded", () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(dbStoreName)) db.createObjectStore(dbStoreName);
    });
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error || new Error("IndexedDB failed to open.")));
    request.addEventListener("blocked", () => reject(new Error("IndexedDB is blocked by another app window.")));
  }).catch((error) => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
}

async function idbRequest(mode, action) {
  const db = await openVaultDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(dbStoreName, mode);
    const store = transaction.objectStore(dbStoreName);
    const request = action(store);
    request.addEventListener("success", () => resolve(request.result));
    request.addEventListener("error", () => reject(request.error || transaction.error));
    transaction.addEventListener("error", () => reject(transaction.error));
  });
}

function idbGet(key) {
  return idbRequest("readonly", (store) => store.get(key));
}

function idbSet(key, value) {
  return idbRequest("readwrite", (store) => store.put(value, key));
}

function idbDelete(key) {
  return idbRequest("readwrite", (store) => store.delete(key));
}

async function storedValue(key, fallback = "") {
  try {
    const value = await idbGet(key);
    if (value !== undefined && value !== null) return value;
  } catch {}
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

async function storeValue(key, value) {
  try {
    await idbSet(key, value);
  } catch {
    localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
  }
}

async function removeStoredValue(key) {
  try {
    await idbDelete(key);
  } catch {}
  try {
    localStorage.removeItem(key);
  } catch {}
}

function loadLocalStorageRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) || "[]");
    return Array.isArray(saved) ? saved.map(normalizeImportedRecord) : [];
  } catch {
    return [];
  }
}

async function saveLocal(markDirty = true, message = "") {
  try {
    await idbSet(storeKey, state.records);
    if (markDirty) await idbSet(dirtyKey, true);
    if (message) $("#dataStatus").textContent = message;
    return true;
  } catch (error) {
    try {
      localStorage.setItem(storeKey, JSON.stringify(state.records));
      if (markDirty) localStorage.setItem(dirtyKey, "true");
      if (message) $("#dataStatus").textContent = `${message} IndexedDB unavailable; using browser fallback.`;
      return true;
    } catch {
      const sessionNote = markDirty
        ? "Session only. Save Database or ZIP Backup after changes."
        : "Records are loaded for this session only.";
      $("#dataStatus").textContent = `${message || "Database loaded."} Storage full: ${sessionNote}`;
      return false;
    }
  }
}

async function loadLocal() {
  try {
    const saved = await idbGet(storeKey);
    if (Array.isArray(saved)) return saved.map(normalizeImportedRecord);
    if (typeof saved === "string") {
      const parsed = JSON.parse(saved || "[]");
      if (Array.isArray(parsed)) return parsed.map(normalizeImportedRecord);
    }
    const legacy = loadLocalStorageRecords();
    if (legacy.length) {
      await idbSet(storeKey, legacy);
      if (localStorage.getItem(dirtyKey) === "true") await idbSet(dirtyKey, true);
    }
    return legacy;
  } catch {
    return loadLocalStorageRecords();
  }
}

async function loadDatabaseFromDesktopOrFetch() {
  if (window.vinylVault?.loadDatabase) {
    const payload = await window.vinylVault.loadDatabase();
    if (payload) return Array.isArray(payload) ? payload : payload.records;
  }
  let response = await fetch("Catalogue/Vinyl_Vault_database.json", { cache: "no-store" });
  if (!response.ok) response = await fetch("Catalogue/VV-DB.json", { cache: "no-store" });
  if (!response.ok) throw new Error(`Database request failed (${response.status}).`);
  const payload = await response.json();
  return Array.isArray(payload) ? payload : payload.records;
}

function normalizeCoverLookupPath(value) {
  return stringValue(value)
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\.\.\//, "")
    .replace(/^Catalogue\/Covers\//i, "Covers/")
    .replace(/^\/+/, "")
    .toLowerCase();
}

function normalizeArchivePath(value) {
  return stringValue(value)
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\.\.\//, "")
    .replace(/^\/+/, "")
    .split("/")
    .map((part) => safeFolderName(part))
    .filter(Boolean)
    .join("/");
}

function coverArchivePath(relativePath = "", fileName = "cover.jpg") {
  const normalized = normalizeArchivePath(relativePath || fileName);
  if (!normalized) return `Covers/Loose/${safeFolderName(fileName)}`;
  if (/^covers\//i.test(normalized)) return `Covers/${normalized.replace(/^covers\//i, "")}`;
  if (normalized.includes("/")) return `Covers/${normalized}`;
  return `Covers/Loose/${normalized}`;
}

function coverLookupKeys(src) {
  const normalized = normalizeCoverLookupPath(src);
  if (!normalized || /^(data:|blob:|https?:|file:)/i.test(normalized)) return [];
  const withoutCovers = normalized.replace(/^covers\//, "");
  const parts = normalized.split("/");
  const basename = parts[parts.length - 1] || normalized;
  return uniqueCleanValues([normalized, withoutCovers, basename].filter(Boolean).map((value) => value.toLowerCase()));
}

function addCoverFileToIndex(file, relativePath = file.name) {
  if (!file || !/^image\//i.test(file.type || "")) return;
  const url = URL.createObjectURL(file);
  state.coverFileUrls.push(url);
  state.coverArchiveFiles.set(coverArchivePath(relativePath, file.name), file);
  const normalized = normalizeCoverLookupPath(relativePath || file.webkitRelativePath || file.name);
  const withoutTopFolder = normalized.split("/").slice(1).join("/");
  const keys = uniqueCleanValues([
    normalized,
    normalized.replace(/^covers\//, ""),
    withoutTopFolder,
    withoutTopFolder.replace(/^covers\//, ""),
    file.name.toLowerCase()
  ].filter(Boolean));
  keys.forEach((key) => state.coverFiles.set(key, url));
}

function clearCoverFileIndex() {
  state.coverFileUrls.forEach((url) => URL.revokeObjectURL(url));
  state.coverFileUrls = [];
  state.coverFiles.clear();
  state.coverArchiveFiles.clear();
}

async function saveCoverIndexToStorage(message = "") {
  try {
    const covers = [...state.coverArchiveFiles.entries()].map(([path, file]) => ({
      path,
      name: file.name || path.split("/").pop() || "cover.jpg",
      type: file.type || mimeForPath(path),
      blob: file
    }));
    await idbSet(coverStoreKey, covers);
    if (message) $("#dataStatus").textContent = message;
    return true;
  } catch (error) {
    if (message) $("#dataStatus").textContent = `${message} Covers are loaded for this session only.`;
    return false;
  }
}

async function loadCoverIndexFromStorage() {
  try {
    const covers = await idbGet(coverStoreKey);
    if (!Array.isArray(covers) || !covers.length) return 0;
    clearCoverFileIndex();
    covers.forEach((entry) => {
      if (!entry?.blob || !entry?.path) return;
      const file = new File([entry.blob], entry.name || entry.path.split("/").pop() || "cover.jpg", { type: entry.type || mimeForPath(entry.path) });
      addCoverFileToIndex(file, entry.path);
    });
    return state.coverArchiveFiles.size;
  } catch {
    return 0;
  }
}

function localCoverSrc(src) {
  for (const key of coverLookupKeys(src)) {
    const match = state.coverFiles.get(key);
    if (match) return match;
  }
  return "";
}

async function indexCoverDirectoryHandle(directoryHandle, prefix = "") {
  for await (const [name, handle] of directoryHandle.entries()) {
    const relativePath = [prefix, name].filter(Boolean).join("/");
    if (handle.kind === "directory") {
      await indexCoverDirectoryHandle(handle, relativePath);
    } else {
      addCoverFileToIndex(await handle.getFile(), relativePath);
    }
  }
}

async function chooseCoverFolder() {
  if (window.showDirectoryPicker) {
    try {
      const directoryHandle = await window.showDirectoryPicker({ mode: "readwrite" });
      clearCoverFileIndex();
      state.coverDirectoryHandle = directoryHandle;
      await indexCoverDirectoryHandle(directoryHandle);
      await saveCoverIndexToStorage(`Loaded ${state.coverFiles.size} cover references from ${directoryHandle.name}.`);
      renderAll();
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
      $("#dataStatus").textContent = "Folder access was read-only or blocked. Choose the cover folder/files instead.";
    }
  }
  $("#coverFolderInput").click();
}

async function loadCoverFilesFromInput(files = []) {
  const imageFiles = [...files].filter((file) => /^image\//i.test(file.type || ""));
  clearCoverFileIndex();
  state.coverDirectoryHandle = null;
  imageFiles.forEach((file) => addCoverFileToIndex(file, file.webkitRelativePath || file.name));
  if (imageFiles.length) {
    await saveCoverIndexToStorage(`Loaded ${imageFiles.length} local cover images.`);
  } else {
    $("#dataStatus").textContent = "No image files were selected.";
  }
  renderAll();
}

function coverDisplaySrc(src) {
  const coverSrc = stringValue(src);
  if (!coverSrc || coverSrc === blankCover) return blankCover;
  const localCover = localCoverSrc(coverSrc);
  if (localCover) return localCover;
  if (/^(data:|blob:|https?:|file:)/i.test(coverSrc)) return coverSrc;
  const normalized = coverSrc.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\.\.\//, "").replace(/^Catalogue\/Covers\//i, "Covers/");
  if (/^[a-zA-Z]:\//.test(normalized)) return `file:///${normalized}`;
  if (window.vinylVault?.coverBaseUrl) return new URL(normalized, window.vinylVault.coverBaseUrl).href;
  if (window.vinylVault?.portableBaseUrl) return new URL(normalized, window.vinylVault.portableBaseUrl).href;
  return normalized;
}
function coverImage(src) {
  return `<img src="${escapeHtml(coverDisplaySrc(src))}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${blankCover}';">`;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.addEventListener("load", () => {
      try {
        const maxSide = 900;
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth || 1, image.naturalHeight || 1));
        const width = Math.max(1, Math.round((image.naturalWidth || 1) * scale));
        const height = Math.max(1, Math.round((image.naturalHeight || 1) * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(image, 0, 0, width, height);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      } catch {
        URL.revokeObjectURL(objectUrl);
        readOriginalImageDataUrl(file, resolve, reject);
      }
    });
    image.addEventListener("error", () => {
      URL.revokeObjectURL(objectUrl);
      readOriginalImageDataUrl(file, resolve, reject);
    });
    image.src = objectUrl;
  });
}

function readOriginalImageDataUrl(file, resolve, reject) {
  try {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(new Error("This browser could not read the selected image.")));
    reader.readAsDataURL(file);
  } catch (error) {
    reject(error);
  }
}

async function imageUrlToDataUrl(url) {
  const imageUrl = stringValue(url);
  if (!/^https?:/i.test(imageUrl)) return "";
  const response = await fetch(imageUrl, { mode: "cors" });
  if (!response.ok) throw new Error(`Cover image request failed (${response.status}).`);
  const blob = await response.blob();
  return fileToDataUrl(blob);
}

function optionHtml(values, selected = "", allLabel = "All") {
  return [`<option value="">${escapeHtml(allLabel)}</option>`, ...values.map((value) => `<option value="${escapeHtml(value)}"${value === selected ? " selected" : ""}>${escapeHtml(value)}</option>`)].join("");
}

function fillDatalist(id, values) {
  $(id).innerHTML = uniqueCleanValues(values).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map((value) => `<option value="${escapeHtml(value)}"></option>`).join("");
}

function datalistValues(id) {
  return $$(`${id} option`).map((option) => option.value).filter(Boolean);
}

function recordDropdownValue(record, field) {
  return field === "format" ? dropdownFormatValue(record.format) : stringValue(record[field]);
}

function dropdownValuesForField(field) {
  return uniqueCleanValues(state.records.map((record) => recordDropdownValue(record, field)).filter(Boolean))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function renderDropdownManager() {
  const fieldSelect = $("#dropdownManageField");
  const valueSelect = $("#dropdownManageValue");
  const currentField = fieldSelect.value || dropdownManageFields[0][0];
  fieldSelect.innerHTML = dropdownManageFields
    .map(([value, label]) => `<option value="${escapeHtml(value)}"${value === currentField ? " selected" : ""}>${escapeHtml(label)}</option>`)
    .join("");
  const values = dropdownValuesForField(fieldSelect.value);
  valueSelect.innerHTML = values.length
    ? values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")
    : `<option value="">No values</option>`;
  $("#removeDropdownValue").disabled = !values.length;
}

function openDropdownManager() {
  renderDropdownManager();
  $("#dropdownModal").hidden = false;
}

function closeDropdownManager() {
  $("#dropdownModal").hidden = true;
}

function renderArtistSortRows() {
  const artists = [...new Map(state.records.map((record) => [displayArtistName(record.artist).toLowerCase(), displayArtistName(record.artist)]).filter(([key]) => key)).values()]
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  $("#artistSortRows").innerHTML = artists.length ? artists.map((artist) => {
    const record = state.records.find((item) => displayArtistName(item.artist).toLowerCase() === artist.toLowerCase());
    return `<label><span>${escapeHtml(artist)}</span><input data-artist-sort="${escapeHtml(artist)}" value="${escapeHtml(record?.artistSort || "")}" placeholder="Default: ${escapeHtml(sortArtist(artist))}"></label>`;
  }).join("") : `<p class="muted">No artists are available yet.</p>`;
}

function openArtistSorts() {
  renderArtistSortRows();
  $("#artistSortModal").hidden = false;
}

async function saveArtistSorts() {
  $$('[data-artist-sort]').forEach((input) => {
    state.records.forEach((record) => {
      if (displayArtistName(record.artist).toLowerCase() === input.dataset.artistSort.toLowerCase()) record.artistSort = input.value.trim();
    });
  });
  await saveLocal(true, "Artist sorting updated.");
  $("#artistSortModal").hidden = true;
  renderAll();
}

const bulkEditFieldLabels = {
  genre: "Genre", format: "Format", bandMembers: "Band Member", songwriters: "Songwriter",
  producers: "Producer", coProducers: "Co-Producer", engineers: "Engineer",
  asstEngineers: "Asst Engineer", recordedAt: "Recorded At", mixedBy: "Mixed By",
  masteredAt: "Mastered At", masteredBy: "Mastered By"
};

function bulkEditArtistRecords() {
  const artist = $("#bulkEditArtist").value.toLowerCase();
  return state.records.filter((record) => displayArtistName(record.artist).toLowerCase() === artist);
}

function bulkEditValues(record, field) {
  if (field === "genre") return normalizeGenres(record.genre);
  if (field === "format") return [record.format].filter(Boolean);
  return normalizeCredits(record.credits)[field] || [];
}

function refreshBulkEdit({ rebuildValues = false } = {}) {
  const field = $("#bulkEditField").value;
  const label = bulkEditFieldLabels[field] || "Value";
  $("#bulkEditFromLabel").textContent = `Replace ${label}`;
  $("#bulkEditToLabel").textContent = `With ${label}`;
  if (rebuildValues) {
    const current = $("#bulkEditFrom").value;
    const values = uniqueCleanValues(bulkEditArtistRecords().flatMap((record) => bulkEditValues(record, field)))
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
    $("#bulkEditFrom").innerHTML = `<option value="">Choose ${escapeHtml(label.toLowerCase())}</option>${values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}`;
    if (values.includes(current)) $("#bulkEditFrom").value = current;
  }
  const from = $("#bulkEditFrom").value;
  const to = $("#bulkEditTo").value.trim();
  const matches = from ? bulkEditArtistRecords().filter((record) => bulkEditValues(record, field).some((value) => value.toLowerCase() === from.toLowerCase())) : [];
  $("#bulkEditCount").textContent = matches.length ? `${matches.length} release${matches.length === 1 ? "" : "s"} will be changed.` : "Choose an artist and value.";
  $("#bulkEditRecords").innerHTML = matches.slice(0, 30).map((record) => `<p>${escapeHtml(record.title || "Untitled Release")}</p>`).join("");
  if (matches.length > 30) $("#bulkEditRecords").insertAdjacentHTML("beforeend", `<p>And ${matches.length - 30} more…</p>`);
  $("#bulkEditApply").disabled = !matches.length || !to || from.toLowerCase() === to.toLowerCase();
}

function openBulkEdit() {
  const artists = uniqueCleanValues(state.records.map((record) => displayArtistName(record.artist)).filter(Boolean))
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  $("#bulkEditArtist").innerHTML = `<option value="">Choose artist</option>${artists.map((artist) => `<option value="${escapeHtml(artist)}">${escapeHtml(artist)}</option>`).join("")}`;
  $("#bulkEditField").value = "genre";
  $("#bulkEditTo").value = "";
  refreshBulkEdit({ rebuildValues: true });
  $("#bulkEditModal").hidden = false;
}

function closeBulkEdit() {
  $("#bulkEditModal").hidden = true;
}

async function applyBulkEdit() {
  const field = $("#bulkEditField").value;
  const from = $("#bulkEditFrom").value;
  const to = $("#bulkEditTo").value.trim();
  const records = bulkEditArtistRecords().filter((record) => bulkEditValues(record, field).some((value) => value.toLowerCase() === from.toLowerCase()));
  if (!records.length || !from || !to) return;
  records.forEach((record) => {
    if (field === "genre") record.genre = genreText(normalizeGenres(record.genre).map((value) => value.toLowerCase() === from.toLowerCase() ? to : value));
    else if (field === "format") record.format = record.format.toLowerCase() === from.toLowerCase() ? normalizeFormat(to) : record.format;
    else {
      const credits = normalizeCredits(record.credits);
      credits[field] = credits[field].map((value) => value.toLowerCase() === from.toLowerCase() ? to : value);
      record.credits = normalizeCredits(credits);
    }
  });
  await saveLocal(true, `Bulk edit updated ${records.length} release${records.length === 1 ? "" : "s"}.`);
  closeBulkEdit();
  renderAll();
}

async function removeManagedDropdownValue() {
  const field = $("#dropdownManageField").value;
  const value = $("#dropdownManageValue").value;
  if (!field || !value) return;
  const matches = state.records.filter((record) => recordDropdownValue(record, field).toLowerCase() === value.toLowerCase());
  if (!matches.length) {
    renderDropdownManager();
    return;
  }
  if (!confirm(`Remove "${value}" from ${matches.length} record${matches.length === 1 ? "" : "s"}?`)) return;
  matches.forEach((record) => { record[field] = ""; });
  if (fields[field]?.value && fields[field].value.toLowerCase() === value.toLowerCase()) fields[field].value = "";
  await saveLocal(true, "Dropdown value removed. Save Database to write the JSON file.");
  renderAll();
  renderDropdownManager();
}

function comboOptionsForInput(input) {
  const sources = {
    artist: "#artistOptions",
    genre: "#genreOptions",
    format: "#formatOptions",
    label: "#labelOptions",
    country: "#countryOptions",
    speed: "#speedOptions",
    vinylColour: "#vinylColourOptions"
  };
  return datalistValues(sources[input.id]).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function renderComboMenu(input) {
  const wrapper = input.closest(".combo-field");
  const menu = wrapper?.querySelector(".combo-menu");
  if (!menu) return;
  const filter = input.value.trim().toLowerCase();
  const options = comboOptionsForInput(input)
    .filter((value) => !filter || value.toLowerCase().includes(filter))
    .slice(0, 80);
  menu.innerHTML = options.length
    ? options.map((value) => `<button type="button" data-combo-value="${escapeHtml(value)}">${escapeHtml(value)}</button>`).join("")
    : `<div class="combo-empty">No matches</div>`;
  menu.querySelectorAll("[data-combo-value]").forEach((button) => {
    button.addEventListener("click", () => {
      if (input === fields.genre) {
        addSelectedGenre(button.dataset.comboValue);
        input.value = "";
      } else input.value = button.dataset.comboValue;
      input.dispatchEvent(new Event("change", { bubbles: true }));
      hideComboMenus();
    });
  });
}

function renderGenreTags() {
  const host = $("#genreTags");
  if (!host) return;
  host.innerHTML = state.selectedGenres.map((genre) => `<span class="genre-tag">${escapeHtml(genre)}<button type="button" data-remove-genre="${escapeHtml(genre)}" aria-label="Remove ${escapeHtml(genre)}">×</button></span>`).join("");
  $$('[data-remove-genre]').forEach((button) => button.addEventListener("click", () => {
    state.selectedGenres = state.selectedGenres.filter((genre) => genre.toLowerCase() !== button.dataset.removeGenre.toLowerCase());
    renderGenreTags();
    updateFormPreview();
  }));
  fields.genre.hidden = state.selectedGenres.length >= 3;
  fields.genre.closest(".combo-field")?.querySelector(".combo-toggle")?.toggleAttribute("disabled", state.selectedGenres.length >= 3);
}

function setSelectedGenres(value) {
  state.selectedGenres = normalizeGenres(value);
  fields.genre.value = "";
  renderGenreTags();
}

function addSelectedGenre(value) {
  const genre = normalizeGenre(value);
  if (!genre || state.selectedGenres.length >= 3 || state.selectedGenres.some((item) => item.toLowerCase() === genre.toLowerCase())) return;
  state.selectedGenres.push(genre);
  renderGenreTags();
}

function discogsApiUrl(path, params = {}) {
  const url = new URL(`https://api.discogs.com/${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) url.searchParams.set(key, value);
  });
  const token = ($("#discogsToken")?.value || state.discogsToken || "").trim();
  if (token) url.searchParams.set("token", token);
  return url.toString();
}

async function discogsFetch(path, params = {}, retries = 2) {
  let attempt = 0;
  while (true) {
    const response = await fetch(discogsApiUrl(path, params));
    if (response.status !== 429 || attempt >= retries) return response;
    const retryAfter = Math.max(1, Number(response.headers.get("Retry-After")) || 2);
    await new Promise((resolve) => window.setTimeout(resolve, retryAfter * 1000));
    attempt += 1;
  }
}

function discogsFormatKeywords(format) {
  const value = stringValue(format).toLowerCase();
  const keywords = [];
  if (value.includes("7\"") || value.includes("7'") || value.includes("7 inch")) keywords.push("7\"", "7 inch", "7-inch", "single");
  if (value.includes("10\"") || value.includes("10'") || value.includes("10 inch")) keywords.push("10\"", "10 inch", "10-inch");
  if (value.includes("12\"") || value.includes("12'") || value.includes("12 inch")) keywords.push("12\"", "12 inch", "12-inch", "single", "maxi-single");
  if (value.includes("single")) keywords.push("single", "maxi-single");
  if (value.includes("album")) keywords.push("album", "lp", "vinyl");
  if (value.includes("ep")) keywords.push("ep", "mini-album");
  if (value.includes("picture disc")) keywords.push("picture disc", "picture", "p/s");
  if (value.includes("zoetrope")) keywords.push("zoetrope", "picture disc");
  if (value.includes("shaped")) keywords.push("shaped", "shape", "picture disc");
  if (value.includes("box")) keywords.push("box set", "boxset", "box");
  if (value.includes("flexi")) keywords.push("flexi", "flexi-disc", "flexi disc");
  if (value.includes("cassette")) keywords.push("cassette", "tape");
  if (value.includes("cassingle")) keywords.push("cassingle", "cassette single", "tape single");
  if (value.includes("blu")) keywords.push("blu-ray", "bluray");
  if (value.includes("dvd")) keywords.push("dvd");
  if (value.includes("cd single")) keywords.push("cd single", "cd maxi", "cd", "single");
  if (value.includes("cd album")) keywords.push("cd album", "cd", "album");
  if (value.includes("cd")) keywords.push("cd", "compact disc");
  return [...new Set(keywords)];
}

function discogsResultSearchText(result = {}) {
  return [
    result.title,
    result.catno,
    result.country,
    ...(Array.isArray(result.label) ? result.label : [result.label]),
    ...(Array.isArray(result.format) ? result.format : [result.format])
  ].filter(Boolean).join(" ").toLowerCase();
}

function isUnofficialDiscogsResult(result = {}) {
  return /\b(unofficial|unofficial release|bootleg|counterfeit|pirate|not on label)\b/i.test(discogsResultSearchText(result));
}

function isUkDiscogsResult(result = {}) {
  return /^(uk|united kingdom)$/i.test(stringValue(result.country));
}

function discogsResultYear(result = {}) {
  const year = Number(result.year);
  return Number.isFinite(year) ? year : 0;
}

function discogsResultScore(result = {}, context = {}) {
  const text = discogsResultSearchText(result);
  let score = 0;
  if (context.catno && stringValue(result.catno).toLowerCase() === context.catno.toLowerCase()) score += 120;
  if (context.catno && text.includes(context.catno.toLowerCase())) score += 50;
  if (context.artist && text.includes(context.artist.toLowerCase())) score += 35;
  if (context.title && text.includes(context.title.toLowerCase())) score += 35;
  context.formatKeywords.forEach((keyword) => {
    if (text.includes(keyword)) score += 90;
  });
  if (context.formatKeywords.length && !context.formatKeywords.some((keyword) => text.includes(keyword))) score -= 25;
  if (isUkDiscogsResult(result)) score += 1000;
  if (discogsImageCandidates(result).length) score += 5;
  return score;
}

function sortDiscogsResultsForMobile(results = [], context = {}) {
  return [...results]
    .map((result, index) => ({ result, index, score: discogsResultScore(result, context) }))
    .sort((a, b) => {
      const ukSort = Number(isUkDiscogsResult(b.result)) - Number(isUkDiscogsResult(a.result));
      if (ukSort) return ukSort;
      const scoreSort = b.score - a.score;
      if (scoreSort) return scoreSort;
      const yearSort = discogsResultYear(b.result) - discogsResultYear(a.result);
      if (yearSort) return yearSort;
      return a.index - b.index;
    })
    .map((item) => item.result);
}

function discogsResultMeta(result = {}) {
  return [
    result.year,
    result.country,
    Array.isArray(result.label) ? result.label.join(", ") : result.label?.[0],
    Array.isArray(result.catno) ? result.catno.join(", ") : result.catno,
    Array.isArray(result.format) ? result.format.join(", ") : result.format?.[0],
    Array.isArray(result.style) ? result.style.join(", ") : result.style,
    Array.isArray(result.genre) ? result.genre.join(", ") : result.genre
  ].filter(Boolean).join(" / ");
}

function discogsImageCandidates(item = {}) {
  return [
    item.cover_image,
    item.thumb,
    item.uri150,
    item.images?.[0]?.uri150,
    item.images?.[0]?.uri
  ].map(stringValue).filter(Boolean);
}

function discogsImageSrc(item = {}) {
  return discogsImageCandidates(item)[0] || blankCover;
}

function discogsImageFallback(item = {}) {
  const candidates = discogsImageCandidates(item);
  return candidates.find((src) => src !== candidates[0]) || blankCover;
}

function openDiscogsModal(message = "Searching Discogs...") {
  $("#discogsFilters").hidden = true;
  $("#discogsLoadMore").hidden = true;
  $("#discogsResetSearch").hidden = true;
  $("#discogsResults").innerHTML = `<div class="discogs-empty">${escapeHtml(message)}</div>`;
  $("#discogsModal").hidden = false;
}

function closeDiscogsModal() {
  $("#discogsModal").hidden = true;
}

function renderDiscogsResults(results = []) {
  if (arguments.length) state.discogsAllResults = results;
  const grouped = state.discogsFormatFilter === "all" ? state.discogsAllResults : state.discogsAllResults.filter((result) => discogsFormatGroup(result) === state.discogsFormatFilter);
  const years = [...new Set(grouped.map((result) => String(result.year || "unknown")))].sort((a, b) => a === "unknown" ? 1 : b === "unknown" ? -1 : Number(a) - Number(b));
  if (state.discogsYearFilter !== "all" && !years.includes(state.discogsYearFilter)) state.discogsYearFilter = "all";
  $("#discogsYearFilter").innerHTML = `<option value="all">All years (${grouped.length})</option>${years.map((year) => `<option value="${escapeHtml(year)}">${year === "unknown" ? "Unknown year" : year}</option>`).join("")}`;
  $("#discogsYearFilter").value = state.discogsYearFilter;
  const filtered = state.discogsYearFilter === "all" ? grouped : grouped.filter((result) => String(result.year || "unknown") === state.discogsYearFilter);
  state.discogsResults = sortDiscogsResultsForMobile(filtered, { artist: fields.artist.value.trim(), title: fields.title.value.trim(), catno: fields.catalogueNumber.value.trim(), formatKeywords: discogsFormatKeywords(fields.format.value) });
  const counts = state.discogsAllResults.reduce((value, result) => { value.all += 1; const group = discogsFormatGroup(result); if (group in value) value[group] += 1; return value; }, { all: 0, vinyl: 0, cassette: 0, cd: 0 });
  $("#discogsCountAll").textContent = counts.all;
  $("#discogsCountVinyl").textContent = counts.vinyl;
  $("#discogsCountCassette").textContent = counts.cassette;
  $("#discogsCountCd").textContent = counts.cd;
  $$('[data-discogs-filter]').forEach((button) => button.classList.toggle("active", button.dataset.discogsFilter === state.discogsFormatFilter));
  $("#discogsFilters").hidden = false;
  $("#discogsLoadMore").hidden = state.discogsPage >= state.discogsPages;
  $("#discogsResetSearch").hidden = !fields.barCode.value.replace(/\D/g, "");
  state.discogsImageLoadId += 1;
  const imageLoadId = state.discogsImageLoadId;
  $("#discogsResults").innerHTML = state.discogsResults.length
    ? state.discogsResults.map((result, index) => `
      <button class="discogs-result" type="button" data-discogs-index="${index}">
        <img src="${escapeHtml(discogsImageSrc(result))}" data-discogs-image-index="${index}" data-fallback-src="${escapeHtml(discogsImageFallback(result))}" alt="" onerror="const fallback=this.dataset.fallbackSrc||'${blankCover}';this.onerror=null;this.src=this.src===fallback?'${blankCover}':fallback;">
        <span class="discogs-result-copy">
          <strong>${escapeHtml(result.title || "Untitled release")}</strong>
          <span class="discogs-result-meta">${escapeHtml(discogsResultMeta(result) || "No details")}</span>
        </span>
      </button>
    `).join("")
    : `<div class="discogs-empty">No Discogs matches found.</div>`;
  $$("#discogsResults [data-discogs-index]").forEach((button) => {
    button.addEventListener("click", () => applyDiscogsResult(Number(button.dataset.discogsIndex)));
  });
  hydrateDiscogsResultImages(state.discogsResults, imageLoadId);
}

function discogsFormatGroup(result = {}) {
  const text = (Array.isArray(result.format) ? result.format.join(" ") : stringValue(result.format)).toLowerCase();
  if (text.includes("cassette")) return "cassette";
  if (/\b(cd|sacd)\b|compact disc/.test(text)) return "cd";
  if (/vinyl|\blp\b|7|10|12|picture disc|flexi/.test(text)) return "vinyl";
  return "other";
}

function preferredDiscogsFormatFilter(format = "") {
  const value = stringValue(format).toLowerCase();
  if (value.includes("cass")) return "cassette";
  if (value.includes("cd") || value.includes("sacd")) return "cd";
  if (/album|vinyl|7|10|12|flexi/.test(value)) return "vinyl";
  return "all";
}

async function loadMoreDiscogsResults() {
  if (!state.discogsSearchRequest || state.discogsPage >= state.discogsPages) return;
  const button = $("#discogsLoadMore");
  button.disabled = true;
  button.textContent = "Loading...";
  try {
    while (state.discogsPage < state.discogsPages) {
      const nextPage = state.discogsPage + 1;
      button.textContent = `Loading ${nextPage} of ${state.discogsPages}...`;
      const response = await discogsFetch("database/search", { ...state.discogsSearchRequest, page: nextPage });
      if (!response.ok) throw new Error(response.status === 429 ? "Discogs is busy. Please wait and try again." : `Discogs search failed (${response.status}).`);
      const payload = await response.json();
      const seen = new Set(state.discogsAllResults.map((result) => result.id));
      state.discogsAllResults.push(...(payload.results || []).filter((result) => !isUnofficialDiscogsResult(result) && !seen.has(result.id)));
      state.discogsPage = Number(payload.pagination?.page) || nextPage;
      state.discogsPages = Number(payload.pagination?.pages) || state.discogsPages;
    }
    renderDiscogsResults();
  } catch (error) {
    alert(error.message || "More Discogs results could not be loaded.");
  } finally {
    button.disabled = false;
    button.textContent = "Load all results";
  }
}

async function hydrateDiscogsResultImages(results = [], imageLoadId = 0) {
  const targets = results
    .map((result, index) => ({ result, index }))
    .filter(({ result }) => result.id)
    .slice(0, 16);
  for (const { result, index } of targets) {
    if (state.discogsImageLoadId !== imageLoadId || $("#discogsModal").hidden) return;
    try {
      const response = await discogsFetch(`releases/${result.id}`);
      if (!response.ok) continue;
      const release = await response.json();
      const imageSrc = discogsImageSrc(release);
      if (!imageSrc || imageSrc === blankCover) continue;
      result.cover_image = imageSrc;
      const image = $(`#discogsResults [data-discogs-image-index="${index}"]`);
      if (image) image.src = imageSrc;
    } catch {
      // Search results remain usable even when Discogs has no image for a release.
    }
  }
}

function discogsTitleParts(title = "") {
  const [artist = "", ...rest] = stringValue(title).split(" - ");
  return { artist: cleanDiscogsArtistName(artist), title: rest.join(" - ").trim() };
}

function cleanDiscogsArtistName(value = "") {
  return stringValue(value).replace(/\s+\(\d+\)\s*$/, "").trim();
}

function mobileDiscogsFormat(result = {}, release = {}) {
  const descriptions = (release.formats || []).flatMap((format) => format.descriptions || []);
  const names = (release.formats || []).map((format) => format.name).filter(Boolean);
  const text = [...descriptions, ...names, ...(result.format || [])].join(" ").toLowerCase();
  if (text.includes("cassingle")) return "Cassingle";
  if (text.includes("cassette")) return "Cassette";
  if (text.includes("blu-ray") || text.includes("bluray")) return "Blu-ray";
  if (text.includes("sacd") && text.includes("dvd")) return "SACD + DVD";
  if (text.includes("cd") && text.includes("album") && text.includes("single")) return "CD Album + CD Single";
  if (text.includes("cd") && text.includes("dvd")) return "CD Album + DVD";
  if (text.includes("dvd")) return "DVD";
  if (text.includes("sacd")) return "SACD";
  if (text.includes("cd") && text.includes("single")) return "CD Single";
  if (text.includes("cd")) return "CD Album";
  if (text.includes("box")) return "Box Set";
  if (text.includes("flexi")) return "Flexi Disc";
  if (text.includes("10")) return "10\" Single";
  if (text.includes("12")) return text.includes("picture") ? "12\" Picture Disc" : "12\" Single";
  if (text.includes("7")) return text.includes("picture") ? "7\" Picture Disc" : "7\" Single";
  if (text.includes("picture")) return "Album Picture Disc";
  return "Album";
}

function standaloneTrackMediaLabel(format = "") {
  const value = stringValue(format).trim().toLowerCase();
  if (["cd album", "cd albums", "cd single", "cd singles"].includes(value)) return "CD";
  if (value === "sacd") return "SACD";
  if (value === "blu-ray" || value === "blu ray") return "BR";
  return "";
}

function discogsMediaSequence(formats = []) {
  const media = [];
  (formats || []).forEach((format) => {
    const name = stringValue(format?.name).toLowerCase();
    const descriptions = (format?.descriptions || []).join(" ").toLowerCase();
    const quantity = Math.max(1, Number.parseInt(format?.qty, 10) || 1);
    let label = "";
    if (name.includes("sacd") || descriptions.includes("sacd")) label = "SACD";
    else if (name.includes("cd")) label = "CD";
    else if (name.includes("dvd")) label = "DVD";
    else if (name.includes("blu")) label = "BR";
    for (let index = 1; label && index <= quantity; index += 1) media.push(quantity > 1 ? `${label} ${index}` : label);
  });
  const totals = media.reduce((counts, item) => { const base = item.replace(/\s+\d+$/, ""); counts[base] = (counts[base] || 0) + 1; return counts; }, {});
  const seen = {};
  return media.map((item) => {
    const base = item.replace(/\s+\d+$/, "");
    if (totals[base] < 2) return base;
    seen[base] = (seen[base] || 0) + 1;
    return `${base} ${seen[base]}`;
  });
}

function discNumberFromPosition(value) {
  const position = stringValue(value).trim();
  const match = position.match(/^(?:CD|DISC|DISK)\s*0*(\d+)\s*[-.:/]\s*\d+/i) || position.match(/^0*(\d+)\s*[-.]\s*\d+/);
  return match ? Number(match[1]) : 0;
}

function mediaLabelFromHeading(value, mediaSequence = []) {
  const heading = stringValue(value).trim();
  const explicit = heading.match(/^(CD|SACD|DVD|BLU[ -]?RAY|BR|BD)\s*0*(\d+)?\b/i);
  if (explicit) {
    const base = /^blu|^br|^bd/i.test(explicit[1]) ? "BR" : explicit[1].toUpperCase();
    return explicit[2] ? `${base} ${Number(explicit[2])}` : base;
  }
  if (/(?:blu[ -]?ray|\bBD\b)/i.test(heading)) return mediaSequence.find((item) => /^BR(?:\s|$)/.test(item)) || "BR";
  if (/\b5\.1\b/i.test(heading)) return mediaSequence.find((item) => /^BR(?:\s|$)/.test(item)) || "";
  const disc = Number(heading.match(/^(?:CD|DISC|DISK)\s*0*(\d+)\b/i)?.[1] || 0);
  return disc ? (mediaSequence[disc - 1] || `CD ${disc}`) : "";
}

function mediaLabelFromPosition(value, mediaSequence = []) {
  const position = stringValue(value).trim();
  const explicit = position.match(/^(CD|SACD|DVD|BLU[ -]?RAY|BR|BD)\s*0*(\d+)?\s*[-.:/]\s*\d+/i);
  if (explicit) {
    const base = /^blu|^br|^bd/i.test(explicit[1]) ? "BR" : explicit[1].toUpperCase();
    return explicit[2] ? `${base} ${Number(explicit[2])}` : base;
  }
  const disc = discNumberFromPosition(position);
  return disc ? (mediaSequence[disc - 1] || `CD ${disc}`) : "";
}

function orderDiscogsMediaSections(rows, mediaSequence = []) {
  if (rows.length < 2 || mediaSequence.length < 2) return rows;
  const sections = [];
  let current = [];
  rows.forEach((row) => {
    if (isTrackHeader(row) && current.some((item) => !isTrackHeader(item))) { sections.push(current); current = []; }
    current.push(row);
  });
  if (current.length) sections.push(current);
  const rankForSide = (side) => {
    const normalized = normalizeTrackSide(side);
    const exact = mediaSequence.findIndex((item) => normalizeTrackSide(item) === normalized);
    if (exact >= 0) return exact;
    const base = normalized.replace(/\s+\d+$/, "");
    return mediaSequence.findIndex((item) => normalizeTrackSide(item).replace(/\s+\d+$/, "") === base);
  };
  return sections.map((section, index) => {
    const ranks = section.filter((row) => !isTrackHeader(row)).map((row) => rankForSide(row.side)).filter((rank) => rank >= 0);
    return { section, index, rank: ranks.length ? Math.min(...ranks) : Number.MAX_SAFE_INTEGER };
  }).sort((left, right) => left.rank - right.rank || left.index - right.index).flatMap((item) => item.section);
}

function mapDiscogsTrackListing(tracklist = [], format = "", releaseFormats = []) {
  const mediaLabel = standaloneTrackMediaLabel(format);
  const mediaSequence = discogsMediaSequence(releaseFormats);
  let currentDiscLabel = "";
  const rows = (tracklist || []).map((track) => {
    if (/heading/i.test(track?.type_ || "")) {
      const title = stringValue(track.title);
      currentDiscLabel = mediaLabelFromHeading(title, mediaSequence) || currentDiscLabel;
      return { type: "header", title };
    }
    const position = stringValue(track.position);
    currentDiscLabel = mediaLabelFromPosition(position, mediaSequence) || currentDiscLabel;
    return {
      type: "track",
      side: currentDiscLabel || mediaLabel || normalizeTrackSide(position.match(/^([A-Z]+)/i)?.[1] || ""),
      title: stringValue(track.title),
      duration: formatTrackDuration(track.duration)
    };
  }).filter((track) => isTrackHeader(track) || track.title || track.duration);
  return orderDiscogsMediaSections(rows, mediaSequence);
}

function applyDiscogsReleaseToForm(result = {}, release = {}) {
  const titleParts = discogsTitleParts(result.title || release.title);
  fields.artist.value = titleParts.artist || fields.artist.value;
  fields.title.value = release.title || titleParts.title || fields.title.value;
  setSelectedGenres(genreText([...(release.styles || []), ...(release.genres || [])]) || genreText(state.selectedGenres));
  fields.format.value = mobileDiscogsFormat(result, release) || fields.format.value;
  fields.label.value = release.labels?.[0]?.name || result.label?.[0] || fields.label.value;
  fields.catalogueNumber.value = release.labels?.[0]?.catno || result.catno?.[0] || fields.catalogueNumber.value;
  setReleaseDateField(release.released || release.year || result.year || fields.year.value);
  fields.country.value = release.country || result.country || fields.country.value;
  fields.barCode.value = (release.identifiers || []).find((item) => /barcode/i.test(item.type || ""))?.value || fields.barCode.value;
  fields.matrixNumber.value = (release.identifiers || []).find((item) => /matrix|runout/i.test(item.type || ""))?.value || fields.matrixNumber.value;
  fields.releaseInfo.value = release.notes || fields.releaseInfo.value;
  const remoteCover = discogsImageSrc(release) !== blankCover ? discogsImageSrc(release) : discogsImageSrc(result);
  if (remoteCover && remoteCover !== blankCover) {
    state.pendingRemoteCoverUrl = remoteCover;
    fields.cover.value = remoteCover;
  }
  const tracks = mapDiscogsTrackListing(release.tracklist, fields.format.value, release.formats);
  if (tracks.length) renderTrackEditor(tracks);
  applyFormatDefaults();
  updateCoverPreview();
  closeDiscogsModal();
}

async function applyDiscogsResult(index) {
  const result = state.discogsResults[index];
  if (!result) return;
  $("#discogsResults").innerHTML = `<div class="discogs-empty">Loading release details...</div>`;
  try {
    const response = await discogsFetch(`releases/${result.id}`);
    if (!response.ok) throw new Error(`Discogs release request failed (${response.status}).`);
    const release = await response.json();
    applyDiscogsReleaseToForm(result, release);
  } catch (error) {
    $("#discogsResults").innerHTML = `<div class="discogs-empty">${escapeHtml(error.message || "Discogs release load failed.")}</div>`;
  }
}

async function searchDiscogsFromMobileForm() {
  const artist = fields.artist.value.trim();
  const title = fields.title.value.trim();
  const format = fields.format.value.trim();
  const barcode = fields.barCode.value.replace(/\D/g, "");
  const catno = fields.catalogueNumber.value.trim();
  const hasArtist = Boolean(artist);
  const hasTitle = Boolean(title);
  const hasBarcode = Boolean(barcode);
  const hasCatno = Boolean(catno);
  const validDiscogsSearch =
    hasBarcode ||
    hasCatno ||
    (hasArtist && hasTitle) ||
    (hasArtist && hasCatno) ||
    (hasArtist && hasBarcode) ||
    (hasTitle && hasCatno) ||
    (hasTitle && hasBarcode);
  if (!validDiscogsSearch) {
    alert("Discogs search needs Artist + Title, Artist + Catalogue Number, Artist + Barcode, Title + Catalogue Number, Title + Barcode, Barcode only, or Catalogue Number only.");
    return;
  }
  const searchButton = $("#discogsSearchForm");
  searchButton.disabled = true;
  searchButton.textContent = "Searching...";
  try {
    const candidates = [];
    if (barcode) candidates.push({ type: "release", per_page: 25, barcode });
    if (catno) candidates.push({ type: "release", per_page: 25, catno });
    if (artist || title) candidates.push({ type: "release", per_page: 25, artist, release_title: title });
    let payload = { results: [], pagination: {} };
    let baseParams = candidates[0];
    for (const candidate of candidates) {
      const response = await discogsFetch("database/search", { ...candidate, page: 1 });
      if (!response.ok) throw new Error(response.status === 429 ? "Discogs is busy. Please wait and try again." : `Discogs search failed (${response.status}).`);
      payload = await response.json();
      baseParams = candidate;
      if ((payload.results || []).some((result) => !isUnofficialDiscogsResult(result))) break;
    }
    const results = (payload.results || []).filter((result) => !isUnofficialDiscogsResult(result));
    state.discogsSearchRequest = baseParams;
    state.discogsPage = Number(payload.pagination?.page) || 1;
    state.discogsPages = Number(payload.pagination?.pages) || 1;
    state.discogsFormatFilter = preferredDiscogsFormatFilter(format);
    state.discogsYearFilter = "all";
    $("#discogsModal").hidden = false;
    renderDiscogsResults(results);
  } catch (error) {
    openDiscogsModal(error.message || "Discogs search failed.");
  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Search Discogs";
  }
}

async function resetDiscogsSearch() {
  const barcode = fields.barCode.value.replace(/\D/g, "");
  if (!barcode) return;
  openDiscogsModal("Resetting barcode search...");
  try {
    const request = { type: "release", per_page: 25, barcode };
    const response = await discogsFetch("database/search", { ...request, page: 1 });
    if (!response.ok) throw new Error(response.status === 429 ? "Discogs is busy. Please wait and try again." : `Discogs search failed (${response.status}).`);
    const payload = await response.json();
    state.discogsSearchRequest = request;
    state.discogsPage = Number(payload.pagination?.page) || 1;
    state.discogsPages = Number(payload.pagination?.pages) || 1;
    state.discogsFormatFilter = "all";
    state.discogsYearFilter = "all";
    renderDiscogsResults((payload.results || []).filter((result) => !isUnofficialDiscogsResult(result)));
  } catch (error) {
    openDiscogsModal(error.message || "Discogs search failed.");
  }
}

function discogsReleaseIdFromInput(value) {
  const input = stringValue(value).trim();
  if (/^\d+$/.test(input)) return input;
  if (/\/master\/\d+/i.test(input)) throw new Error("That is a Discogs master release. Use the exact release URL instead.");
  const match = input.match(/discogs\.com(?:\/[^/?#]+)?\/release\/(\d+)/i);
  if (match) return match[1];
  throw new Error("Enter a Discogs release ID or paste an exact Discogs /release/ URL.");
}

function openDiscogsIdSearch() {
  $("#discogsIdInput").value = "";
  $("#discogsIdModal").hidden = false;
  window.setTimeout(() => $("#discogsIdInput").focus(), 0);
}

function closeDiscogsIdSearch() {
  $("#discogsIdModal").hidden = true;
}

async function searchDiscogsByReleaseId(input) {
  let id = "";
  try {
    id = discogsReleaseIdFromInput(input);
  } catch (error) {
    const field = $("#discogsIdInput");
    field.setCustomValidity(error.message);
    field.reportValidity();
    field.addEventListener("input", () => field.setCustomValidity(""), { once: true });
    return;
  }
  try {
    closeDiscogsIdSearch();
    openDiscogsModal("Loading exact Discogs release...");
    const response = await discogsFetch(`releases/${id}`);
    if (!response.ok) throw new Error(response.status === 404 ? "That Discogs release was not found." : `Discogs release request failed (${response.status}).`);
    const release = await response.json();
    const artist = cleanDiscogsArtistName((release.artists || []).map((item) => item.name).filter(Boolean).join(", "));
    applyDiscogsReleaseToForm({ id: release.id, title: [artist, release.title].filter(Boolean).join(" - "), year: release.year, country: release.country, format: (release.formats || []).map((item) => item.name) }, release);
  } catch (error) {
    openDiscogsModal(error.message || "Discogs release load failed.");
  }
}

function showComboMenu(input) {
  hideComboMenus(input);
  renderComboMenu(input);
  const menu = input.closest(".combo-field")?.querySelector(".combo-menu");
  if (menu) menu.hidden = false;
}

function hideComboMenus(exceptInput = null) {
  $$(".combo-field").forEach((wrapper) => {
    if (exceptInput && wrapper.contains(exceptInput)) return;
    const menu = wrapper.querySelector(".combo-menu");
    if (menu) menu.hidden = true;
  });
}

function setupMobileCombos() {
  comboInputIds.forEach((id) => {
    const input = fields[id];
    if (!input || input.closest(".combo-field")) return;
    const wrapper = document.createElement("div");
    wrapper.className = "combo-field";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    input.removeAttribute("list");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "combo-toggle";
    button.setAttribute("aria-label", `Show ${id} options`);
    button.textContent = "⌄";
    const menu = document.createElement("div");
    menu.className = "combo-menu";
    menu.hidden = true;
    wrapper.append(button, menu);
    if (input === fields.genre) {
      const tags = document.createElement("div");
      tags.id = "genreTags";
      tags.className = "genre-tags";
      wrapper.insertBefore(tags, input);
      input.placeholder = "";
      input.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== ",") return;
        event.preventDefault();
        addSelectedGenre(input.value);
        input.value = "";
        hideComboMenus();
        updateFormPreview();
      });
    }
    button.addEventListener("click", () => {
      if (menu.hidden) showComboMenu(input);
      else menu.hidden = true;
    });
    input.addEventListener("focus", () => showComboMenu(input));
    input.addEventListener("input", () => showComboMenu(input));
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".combo-field")) hideComboMenus();
  });
}

function setupAccordionSections() {
  const sections = $$("#recordForm details");
  sections.forEach((section, index) => {
    section.open = index === 0;
    section.addEventListener("toggle", () => {
      if (ipadLandscapeEditorQuery.matches) return;
      if (!section.open) return;
      sections.forEach((other) => {
        if (other !== section) other.open = false;
      });
      window.setTimeout(() => {
        const headerBottom = $(".app-header")?.getBoundingClientRect().bottom || 0;
        const rect = section.getBoundingClientRect();
        if (rect.top < headerBottom + 8) {
          window.scrollBy({ top: rect.top - headerBottom - 8, behavior: "smooth" });
        } else if (rect.top > window.innerHeight * 0.54) {
          window.scrollBy({ top: rect.top - window.innerHeight * 0.34, behavior: "smooth" });
        }
      }, 80);
    });
  });
}

function currentFormCategory() {
  return formatAliases[fields.format.value] || fields.format.value || currentStoredFormat();
}

function updateFormPreview() {
  const panel = $("#formPreviewPanel");
  if (!panel) return;
  const rows = [
    ["Format", displayFormat(currentFormCategory())],
    ["Genre", genreText(state.selectedGenres)],
    ["Release Date", fields.year.value],
    ["Label", fields.label.value],
    ["Catalogue No.", fields.catalogueNumber.value],
    ["Signed", fields.signed.value || "No"],
    ["Sealed", fields.sealed.value || "No"],
    ["Promo", fields.promo.value || "No"],
    ["Remaster", fields.remaster.value || "No"],
    ["Live", fields.live.value || "No"],
    ["Tracks", fields.tracks.value],
    ["Copies", fields.copies.value],
    ["Country", fields.country.value],
    ["Vinyl Colour", fields.vinylColour.value],
    ["Limited Edition", fields.limitedEdition.value || "No"],
    ["Limited No.", fields.limitedNumber.value || fields.limitedTotal.value ? `${fields.limitedNumber.value || "?"} of ${fields.limitedTotal.value || "?"}` : ""]
  ];
  panel.innerHTML = `
    <div class="preview-title">
      <strong>${escapeHtml(fields.artist.value || "Unknown artist")}</strong>
      <span>${escapeHtml(fields.title.value || "Untitled Release")}</span>
    </div>
    <div class="preview-cover">${coverImage(state.pendingCoverUrl || state.pendingRemoteCoverUrl || fields.cover.value)}</div>
    <h3>Details</h3>
    <dl>${rows.map(([name, value]) => `<div><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value || "-")}</dd></div>`).join("")}</dl>
  `;
}

function renderDesktopFormatDock() {
  const dock = $("#desktopFormatDock");
  if (!dock) return;
  const active = state.activeScreen === "collectionScreen" ? state.activeFormat : currentFormCategory();
  dock.innerHTML = baseFormats.map((format) => `
    <button type="button" class="${format === active ? "active" : ""}" data-desktop-format="${escapeHtml(format)}">
      <img src="assets/format-tiles/${escapeHtml(desktopFormatTiles[format] || "album.jpg")}" alt="">
      <span>${escapeHtml(formatLabel(format))}</span>
    </button>
  `).join("");
  dock.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      const format = button.dataset.desktopFormat;
      setActiveFormat(format);
      showScreen("collectionScreen");
      window.scrollTo({ top: 0, behavior: "instant" });
    });
  });
}

function syncIpadFormLayout() {
  const sections = $$("#recordForm details");
  if (!sections.length) return;
  if (ipadLandscapeEditorQuery.matches) {
    mountDesktopFieldLayout();
    sections.forEach((section) => {
      section.open = true;
      section.classList.remove("ipad-active-section");
    });
    return;
  }
  restoreDesktopFieldLayout();
  activateIpadFormSection(sections.find((section) => section.classList.contains("ipad-active-section")) || sections[0]);
}

function fieldLayoutNode(selector) {
  const input = $(selector);
  if (!input) return null;
  return input.closest("label") || input;
}

function mountDesktopFieldLayout() {
  const host = $(".form-columns");
  if (!host) return;
  let primaryRow = host.querySelector(".desktop-primary-row");
  if (!primaryRow) {
    primaryRow = document.createElement("div");
    primaryRow.className = "desktop-primary-row";
    host.appendChild(primaryRow);
  }
  desktopFieldLayoutItems.forEach((selector) => {
    const node = fieldLayoutNode(selector);
    if (!node) return;
    if (!desktopFieldLayoutOriginals.has(node)) {
      const marker = document.createComment(`desktop-origin-${selector}`);
      node.parentNode.insertBefore(marker, node);
      desktopFieldLayoutOriginals.set(node, marker);
    }
    (selector === "#artist" || selector === "#title" ? primaryRow : host).appendChild(node);
  });
  const actions = $(".sticky-actions");
  if (actions) {
    desktopActionLayoutItems.forEach((selector) => {
      const node = $(selector);
      if (!node) return;
      if (!desktopFieldLayoutOriginals.has(node)) {
        const marker = document.createComment(`desktop-action-origin-${selector}`);
        node.parentNode.insertBefore(marker, node);
        desktopFieldLayoutOriginals.set(node, marker);
      }
      actions.appendChild(node);
    });
  }
  host.classList.add("desktop-field-layout");
}

function restoreDesktopFieldLayout() {
  desktopFieldLayoutOriginals.forEach((marker, node) => {
    marker.parentNode?.insertBefore(node, marker);
    marker.remove();
  });
  desktopFieldLayoutOriginals.clear();
  $(".desktop-primary-row")?.remove();
  $(".form-columns")?.classList.remove("desktop-field-layout");
}

function activateIpadFormSection(section) {
  const sections = $$("#recordForm details");
  if (!section) section = sections[0];
  if (ipadLandscapeEditorQuery.matches) {
    syncIpadFormLayout();
    return;
  }
  sections.forEach((item) => {
    const active = item === section;
    item.open = active;
    item.classList.toggle("ipad-active-section", active);
  });
  $$(".form-section-nav button").forEach((button) => {
    button.classList.toggle("active", button.dataset.sectionId === section?.dataset.sectionId);
  });
}

function openFormEditorSection(summaryText) {
  const section = $$("#recordForm details").find((item) =>
    item.querySelector("summary")?.textContent?.trim() === summaryText
  );
  if (!section) return;
  if (summaryText === "Track Listing") section.dataset.editorSnapshot = JSON.stringify(readTrackEditor());
  if (summaryText === "Release Credits") section.dataset.editorSnapshot = JSON.stringify(readCreditsEditor());
  if (ipadLandscapeEditorQuery.matches) {
    $$("#recordForm details").forEach((item) => item.classList.remove("ipad-editor-panel"));
    section.classList.add("ipad-editor-panel");
    section.open = true;
    if (isIPadDevice) mountIpadEditorPanel(section);
    if (!section.dataset.editorCloseBound) {
      section.addEventListener("toggle", () => {
        if (!section.open) section.classList.remove("ipad-editor-panel");
      });
      section.dataset.editorCloseBound = "true";
    }
    section.scrollTop = 0;
    return;
  }
  activateIpadFormSection(section);
  requestAnimationFrame(() => section.scrollIntoView({ behavior: "smooth", block: "start" }));
}

function closeFormEditorSection(summaryText, restore = false) {
  const section = ipadEditorPortalSection?.querySelector("summary")?.textContent?.trim() === summaryText
    ? ipadEditorPortalSection
    : $$("#recordForm details").find((item) =>
      item.querySelector("summary")?.textContent?.trim() === summaryText
    );
  if (!section) return;
  if (restore && section.dataset.editorSnapshot) {
    const snapshot = JSON.parse(section.dataset.editorSnapshot);
    if (summaryText === "Track Listing") renderTrackEditor(snapshot);
    if (summaryText === "Release Credits") renderCreditsEditor(snapshot);
  }
  section.classList.remove("ipad-editor-panel");
  section.open = false;
  delete section.dataset.editorSnapshot;
  if (section === ipadEditorPortalSection) restoreIpadEditorPanel();
}

function submitEditorRecord() {
  $("#recordForm").requestSubmit();
}

function setupIpadFormSections() {
  const columns = $(".form-columns");
  if (!columns || $(".form-section-nav")) return;
  const sections = $$("#recordForm details");
  sections.forEach((section, index) => {
    section.dataset.sectionId = `form-section-${index}`;
  });
  const nav = document.createElement("nav");
  nav.className = "form-section-nav";
  nav.setAttribute("aria-label", "Edit sections");
  nav.innerHTML = sections.map((section) => `
    <button type="button" data-section-id="${escapeHtml(section.dataset.sectionId)}">${escapeHtml(section.querySelector("summary")?.textContent?.trim() || "Section")}</button>
  `).join("");
  columns.parentNode.insertBefore(nav, columns);
  nav.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      const section = sections.find((item) => item.dataset.sectionId === button.dataset.sectionId);
      activateIpadFormSection(section);
    });
  });
  activateIpadFormSection(sections[0]);
}

function renderFormatTabs() {
  const formats = allMobileFormats();
  if (state.activeFormat && !formats.includes(state.activeFormat)) state.activeFormat = "";
  $("#formatTabs").innerHTML = formats.map((format) => {
    const count = state.records.filter((record) => recordMatchesActiveFormat(record, format)).length;
    const active = format === state.activeFormat;
    const tile = desktopFormatTiles[format] || "album.jpg";
    return `<button type="button" role="tab" aria-selected="${active}" class="${active ? "active" : ""}" data-format-tab="${escapeHtml(format)}">
      <img class="format-tab-art" src="assets/format-tiles/${escapeHtml(tile)}" alt="">
      <span>${escapeHtml(formatLabel(format))}</span>
      <small>${count}</small>
    </button>`;
  }).join("");
  $("#formatTabSelect").innerHTML = formats.map((format) => `<option value="${escapeHtml(format)}"${format === state.activeFormat ? " selected" : ""}>${escapeHtml(formatLabel(format))}</option>`).join("");
  $$("[data-format-tab]").forEach((button) => button.addEventListener("click", () => setActiveFormat(button.dataset.formatTab)));
}

function subtypeOptionsForActiveFormat() {
  const values = state.records
    .map((record) => storedFormatLabel(record.format))
    .filter(Boolean);
  return uniqueCleanValues(values).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

function refreshOptions() {
  const scopedRecords = state.activeFormat
    ? state.records.filter((record) => recordMatchesActiveFormat(record))
    : state.records;
  const artists = scopedRecords.map((record) => record.artist).filter(Boolean);
  const labels = scopedRecords.map((record) => record.label).filter(Boolean);
  const countryValues = [...countries, ...scopedRecords.map((record) => record.country).filter(Boolean)];
  const formatValues = [...formatOptions, ...state.records.map((record) => dropdownFormatValue(record.format)).filter(Boolean)];
  fillDatalist("#artistOptions", artists);
  fillDatalist("#genreOptions", [...genres, ...state.records.flatMap((record) => normalizeGenres(record.genre))]);
  fillDatalist("#formatOptions", formatValues);
  fillDatalist("#labelOptions", [...recordLabels, ...labels]);
  fillDatalist("#countryOptions", countryValues);
  fillDatalist("#speedOptions", ["33 1/3 RPM", "45 RPM", ...state.records.map((record) => record.speed).filter(Boolean)]);
  fillDatalist("#vinylColourOptions", [...vinylColours, ...state.records.map((record) => record.vinylColour).filter(Boolean)]);
  $$(".combo-field input").forEach(renderComboMenu);
  renderFormatTabs();
  $("#countryFilter").innerHTML = optionHtml(uniqueCleanValues(countryValues).sort(), $("#countryFilter").value, "All countries");
  $("#labelFilter").innerHTML = optionHtml(uniqueCleanValues(labels).sort(), $("#labelFilter").value, "All labels");
}

function setActiveFormat(format) {
  if (state.activeScreen === "formScreen" && !confirmDiscardFormChanges("Discard unsaved changes and open this format?")) return;
  state.activeFormat = format || "Albums";
  state.visibleLimit = 120;
  state.selectedCatalogueId = "";
  showFormatNav();
  refreshOptions();
  renderCards();
  const activeButton = $$("[data-format-tab]").find((button) => button.dataset.formatTab === state.activeFormat);
  activeButton?.scrollIntoView({ block: "nearest", inline: "center" });
}

function showFormatNav() {
  state.formatNavHidden = false;
  document.body.classList.remove("format-nav-hidden");
}

function hideFormatNav() {
  state.formatNavHidden = true;
  document.body.classList.add("format-nav-hidden");
}

function handleCollectionScroll() {
  if (state.activeScreen !== "collectionScreen") {
    showFormatNav();
    return;
  }
  const currentTop = window.scrollY || document.documentElement.scrollTop || 0;
  const delta = currentTop - state.lastCollectionScrollTop;
  state.lastCollectionScrollTop = currentTop;
  if (currentTop < 120) {
    showFormatNav();
    return;
  }
  if (Math.abs(delta) < 24) return;
  if (delta > 0) hideFormatNav();
  else showFormatNav();
}

function resetFormatNavScrollState() {
  if (!document.body.dataset.screen) document.body.dataset.screen = state.activeScreen;
  state.lastCollectionScrollTop = window.scrollY || document.documentElement.scrollTop || 0;
  showFormatNav();
}

function recordSearchText(record) {
  return [
    record.artist,
    record.title,
    record.genre,
    record.format,
    record.year,
    record.label,
    record.catalogueNumber,
    record.barCode,
    record.country,
    record.matrixNumber,
    record.vinylColour,
    record.notes,
    record.releaseInfo,
    ...normalizeTrackListing(record.trackListing).map((track) => `${track.side} ${track.number} ${track.title} ${track.duration}`),
    ...Object.values(normalizeCredits(record.credits)).flat()
  ].join(" ").toLowerCase();
}

function compareRecords(a, b) {
  const sort = $("#sortSelect").value;
  if (sort === "title") return stringValue(a.title).localeCompare(stringValue(b.title), undefined, { sensitivity: "base" });
  if (sort === "date-desc") return releaseDateSortKey(b.year) - releaseDateSortKey(a.year) || stringValue(a.title).localeCompare(stringValue(b.title));
  if (sort === "date-asc") return releaseDateSortKey(a.year) - releaseDateSortKey(b.year) || stringValue(a.title).localeCompare(stringValue(b.title));
  if (sort === "format") return tabFormat(a.format).localeCompare(tabFormat(b.format)) || compareArtistDate(a, b);
  if (sort === "value") return Number(b.value || 0) - Number(a.value || 0) || compareArtistDate(a, b);
  return compareArtistDate(a, b);
}

function compareArtistDate(a, b) {
  return sortArtist(a.artist, a).localeCompare(sortArtist(b.artist, b), undefined, { sensitivity: "base" })
    || releaseDateSortKey(a.year) - releaseDateSortKey(b.year)
    || stringValue(a.title).localeCompare(stringValue(b.title), undefined, { sensitivity: "base" });
}

function filterRecords() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const country = $("#countryFilter").value;
  const label = $("#labelFilter").value;
  state.filtered = state.records.filter((record) => {
    if (!recordMatchesActiveFormat(record)) return false;
    if (country && record.country !== country) return false;
    if (label && record.label !== label) return false;
    return !query || recordSearchText(record).includes(query);
  }).sort(compareRecords);
}

function renderStats() {
  const total = state.records.length;
  const formats = new Set(state.records.map((record) => record.format).filter(Boolean)).size;
  const artists = new Set(state.records.map((record) => record.artist).filter(Boolean)).size;
  const value = state.hideCollectionValue ? "-" : formatMoney(state.records.reduce((sum, record) => sum + Number(record.value || 0), 0));
  $("#statTotal").textContent = total;
  $("#statFormats").textContent = formats;
  $("#statArtists").textContent = artists;
  $("#statValue").textContent = value;
  $("#desktopStatTotal").textContent = total;
  $("#desktopStatFormats").textContent = formats;
  $("#desktopStatArtists").textContent = artists;
  $("#desktopStatValue").textContent = value;
}

function onThisDayParts(value) {
  const match = cleanYear(value).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return match ? { day: Number(match[1]), month: Number(match[2]), year: Number(match[3]) } : null;
}

function renderOnThisDay() {
  const card = $("#onThisDayCard");
  if (!card) return;
  const today = new Date();
  const matches = state.records.filter((record) => {
    const date = onThisDayParts(record.year);
    return date && date.day === today.getDate() && date.month === today.getMonth() + 1;
  });
  if (!matches.length) {
    state.onThisDayRecordId = "";
    card.hidden = true;
    return;
  }
  if (!matches.some((record) => record.id === state.onThisDayRecordId)) {
    state.onThisDayRecordId = matches[Math.floor(Math.random() * matches.length)].id;
  }
  const record = matches.find((item) => item.id === state.onThisDayRecordId) || matches[0];
  const years = Math.max(0, today.getFullYear() - onThisDayParts(record.year).year);
  card.innerHTML = `<strong>On This Day</strong><span class="on-this-day-cover">${coverImage(record.cover)}</span><span>${escapeHtml(displayArtistName(record.artist) || "Unknown artist")}</span><small>${years ? `Released ${years} year${years === 1 ? "" : "s"} ago` : "Released this year"}</small>`;
  card.hidden = false;
}

function cardDetailRows(record) {
  return [
    ["Format", displayFormat(record.format)],
    ["Country", record.country],
    ["Released", record.year],
    ["Cat No.", record.catalogueNumber],
    ["Label", record.label]
  ].filter(([, value]) => stringValue(value).trim() !== "");
}

function catalogueDetailRows(record) {
  return [
    ["Speed", record.speed],
    ["Signed", record.signed || "No"],
    ["Sealed", record.sealed || "No"],
    ["Promo", record.promo || "No"],
    ["Remaster", record.remaster || "No"],
    ["Live", record.live || "No"],
    ["Tracks", record.tracks],
    ["Copies", record.copies],
    ["Country", record.country],
    ["Vinyl Colour", record.vinylColour],
    ["Limited Edition", record.limitedEdition || "No"],
    ["Limited No.", record.limitedNumber || record.limitedTotal ? `${formatLimitedNumber(record.limitedNumber) || "?"} of ${formatLimitedNumber(record.limitedTotal) || "?"}` : ""]
  ];
}

function renderDesktopCollectionCatalogue() {
  if (!state.selectedCatalogueId || !state.filtered.some((record) => record.id === state.selectedCatalogueId)) {
    state.selectedCatalogueId = state.filtered[0]?.id || "";
  }
  const selected = state.filtered.find((record) => record.id === state.selectedCatalogueId) || state.filtered[0] || null;
  $("#recordCards").innerHTML = `
    <section class="desktop-catalogue">
      <div class="desktop-catalogue-main">
        <div class="desktop-catalogue-heading">
          <div>
            <p>Collection &gt; Format Catalogue</p>
            <span>Format Page</span>
            <h2>${escapeHtml(formatLabel(state.activeFormat))}</h2>
          </div>
          <div class="desktop-catalogue-actions">
            <div class="desktop-catalogue-top-nav">
              <button id="desktopCatalogueInput" type="button">Input Screen</button>
              <button id="desktopCatalogueTools" type="button">Import / Export</button>
            </div>
            <div class="desktop-catalogue-count">${state.filtered.length} ${state.filtered.length === 1 ? "record" : "records"}</div>
            <label class="desktop-catalogue-search">
              <span>Search</span>
              <input id="desktopCatalogueSearch" type="search" value="${escapeHtml($("#searchInput").value)}" placeholder="Artist, title, label, catalogue no.">
            </label>
            <label class="desktop-catalogue-search desktop-catalogue-sort">
              <span>Sort</span>
              <select id="desktopCatalogueSort">
                <option value="artist">Artist</option>
                <option value="title">Title</option>
                <option value="date-asc">Release date ↑</option>
                <option value="date-desc">Release date ↓</option>
              </select>
            </label>
            <button id="desktopCatalogueEdit" class="desktop-catalogue-edit" type="button" ${selected ? "" : "disabled"}>Edit Release</button>
          </div>
        </div>
        <div class="desktop-catalogue-table-wrap">
          <table class="desktop-catalogue-table">
            <thead>
              <tr>
                <th>Artist</th>
                <th>Title</th>
                <th>Release Date</th>
                <th>Label</th>
                <th>Catalogue Number</th>
              </tr>
            </thead>
            <tbody>
              ${state.filtered.length ? state.filtered.map((record) => `
                <tr class="${record.id === state.selectedCatalogueId ? "selected" : ""}" data-catalogue-id="${escapeHtml(record.id)}" tabindex="0">
                  <td>${escapeHtml(displayArtistName(record.artist) || "Unknown artist")}</td>
                  <td>${escapeHtml(record.title || "Untitled Release")}</td>
                  <td>${escapeHtml(record.year || "-")}</td>
                  <td>${escapeHtml(record.label || "-")}</td>
                  <td>${escapeHtml(record.catalogueNumber || "-")}</td>
                </tr>
              `).join("") : `<tr><td colspan="5" class="catalogue-empty">No records match the current search.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
      <aside class="desktop-catalogue-preview">
        ${selected ? `
          <div class="preview-title">
            <strong>${escapeHtml(displayArtistName(selected.artist) || "Unknown artist")}</strong>
        <span>${escapeHtml(selected.title || "Untitled Release")}</span>
          </div>
          <div class="preview-cover" role="button" tabindex="0" aria-label="Enlarge cover image">${coverImage(selected.cover)}</div>
          <h3>Details</h3>
          <dl>${catalogueDetailRows(selected).map(([name, value]) => `<div><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value || "-")}</dd></div>`).join("")}</dl>
        ` : `
          <div class="preview-title">
            <strong>No record selected</strong>
            <span>Choose a row from the catalogue.</span>
          </div>
        `}
      </aside>
    </section>
  `;
  $$(".desktop-catalogue-table tbody tr[data-catalogue-id]").forEach((row) => {
    const openRow = () => {
      state.selectedCatalogueId = row.dataset.catalogueId;
      openDetail(row.dataset.catalogueId);
    };
    row.addEventListener("click", () => {
      const recordId = row.dataset.catalogueId;
      if (state.selectedCatalogueId === recordId) {
        openRow();
        return;
      }

      const catalogueScrollTop = $(".desktop-catalogue-table-wrap")?.scrollTop || 0;
      state.selectedCatalogueId = recordId;
      renderCards();
      window.requestAnimationFrame(() => {
        const catalogue = $(".desktop-catalogue-table-wrap");
        if (catalogue) catalogue.scrollTop = catalogueScrollTop;
      });
    });
    row.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const rows = $$(".desktop-catalogue-table tbody tr[data-catalogue-id]");
        const index = rows.indexOf(row);
        const target = rows[index + (event.key === "ArrowUp" ? -1 : 1)];
        if (!target) return;
        const targetId = target.dataset.catalogueId;
        state.selectedCatalogueId = targetId;
        renderCards();
        window.requestAnimationFrame(() => {
          const restored = $(`.desktop-catalogue-table tbody tr[data-catalogue-id="${CSS.escape(targetId)}"]`);
          restored?.focus({ preventScroll: true });
          restored?.scrollIntoView({ block: "nearest" });
        });
        return;
      }
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openRow();
    });
  });
  const previewCover = $(".desktop-catalogue-preview .preview-cover");
  if (previewCover && selected) {
    previewCover.addEventListener("click", () => openLightbox(selected.cover));
    previewCover.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openLightbox(selected.cover);
    });
  }
  const editButton = $("#desktopCatalogueEdit");
  if (editButton) editButton.onclick = () => {
    const record = state.records.find((item) => item.id === state.selectedCatalogueId);
    if (record) editRecord(record.id);
  };
  const inputButton = $("#desktopCatalogueInput");
  if (inputButton) inputButton.onclick = () => showScreen("formScreen");
  const toolsButton = $("#desktopCatalogueTools");
  if (toolsButton) toolsButton.onclick = openToolsScreen;
  const catalogueSearch = $("#desktopCatalogueSearch");
  if (catalogueSearch) catalogueSearch.addEventListener("input", () => {
    const nextQuery = catalogueSearch.value;
    $("#searchInput").value = nextQuery;
    state.visibleLimit = 120;
    renderCards();
    const restoredSearch = $("#desktopCatalogueSearch");
    if (restoredSearch) {
      restoredSearch.focus({ preventScroll: true });
      restoredSearch.setSelectionRange(nextQuery.length, nextQuery.length);
    }
  });
  const catalogueSort = $("#desktopCatalogueSort");
  if (catalogueSort) {
    catalogueSort.value = ["artist", "title", "date-asc", "date-desc"].includes($("#sortSelect").value) ? $("#sortSelect").value : "artist";
    catalogueSort.addEventListener("change", () => {
      $("#sortSelect").value = catalogueSort.value;
      renderCards();
    });
  }
}

function renderCards() {
  document.body.classList.toggle("catalogue-layout", Boolean(state.activeFormat && ipadLandscapeEditorQuery.matches));
  if (!state.activeFormat) {
    $("#collectionTools").hidden = false;
    $("#collectionResultsHeader").hidden = true;
    $("#resultCount").textContent = "";
    $("#resultHeading").textContent = "Choose a format";
    $("#recordCards").innerHTML = "";
    return;
  }
  $("#collectionTools").hidden = false;
  $("#collectionResultsHeader").hidden = false;
  filterRecords();
  $("#resultCount").textContent = `${state.filtered.length} ${state.filtered.length === 1 ? "record" : "records"}`;
  $("#resultHeading").textContent = formatLabel(state.activeFormat);
  if (ipadLandscapeEditorQuery.matches) {
    $("#collectionResultsHeader").hidden = true;
    renderDesktopCollectionCatalogue();
    return;
  }
  const visibleRecords = state.filtered.slice(0, state.visibleLimit);
  $("#recordCards").innerHTML = state.filtered.length ? visibleRecords.map((record) => `
    <article class="record-card" data-id="${escapeHtml(record.id)}">
      <button class="card-main" type="button" data-view-id="${escapeHtml(record.id)}">
        <span class="thumb">${coverImage(record.cover)}</span>
        <span class="record-copy">
          <h3>${escapeHtml(displayArtistName(record.artist) || "Unknown artist")}</h3>
          <p>${escapeHtml(record.title || "Untitled Release")}</p>
          <span class="record-facts">
            ${cardDetailRows(record).map(([name, value]) => `<span class="record-fact"><span>${escapeHtml(name)}</span><strong>${escapeHtml(value)}</strong></span>`).join("")}
          </span>
        </span>
      </button>
      <div class="card-actions">
        <button type="button" data-view-id="${escapeHtml(record.id)}">View</button>
        <button type="button" data-edit-id="${escapeHtml(record.id)}">Edit</button>
      </div>
    </article>
  `).join("") : `<div class="tool-panel"><p>No records match the current search.</p></div>`;
  if (state.filtered.length > visibleRecords.length) {
    $("#recordCards").insertAdjacentHTML("beforeend", `<button id="loadMoreRecords" type="button">Load more (${visibleRecords.length} of ${state.filtered.length})</button>`);
    $("#loadMoreRecords").addEventListener("click", () => {
      state.visibleLimit += 120;
      renderCards();
    });
  }
  $$("[data-view-id]").forEach((button) => button.addEventListener("click", () => openDetail(button.dataset.viewId)));
  $$("[data-edit-id]").forEach((button) => button.addEventListener("click", () => editRecord(button.dataset.editId)));
}

function renderAll() {
  refreshOptions();
  renderStats();
  renderOnThisDay();
  renderCards();
}

function factRows(record) {
  return [
    ["Format", displayFormat(record.format)],
    ["Genre", record.genre],
    ["Release Date", record.year],
    ["Label", record.label],
    ["Catalogue No.", record.catalogueNumber],
    ["Bar Code", record.barCode],
    ["Speed", record.speed],
    ["Signed", record.signed || "No"],
    ["Sealed", record.sealed || "No"],
    ["Promo", record.promo || "No"],
    ["Remaster", record.remaster || "No"],
    ["Live", record.live || "No"],
    ["Tracks", record.tracks],
    ["Copies", record.copies],
    ["Value", record.value ? formatMoney(record.value) : ""],
    ["Country", record.country],
    ["Matrix No.", record.matrixNumber],
    ["Vinyl Colour", record.vinylColour],
    ["Limited Edition", record.limitedEdition || "No"],
    ["Limited No.", record.limitedNumber || record.limitedTotal ? `${formatLimitedNumber(record.limitedNumber) || "?"} of ${formatLimitedNumber(record.limitedTotal) || "?"}` : ""]
  ];
}

function releaseInfoRows(record) {
  return [
    ["Notes", record.notes],
    ["Release Info", record.releaseInfo]
  ];
}

function renderReadonlyReleaseInfo(record) {
  const rows = releaseInfoRows(record).filter(([, value]) => value !== "");
  if (!rows.length) return "";
  return `<dl class="fact-list">${rows.map(([name, value]) => `<div class="fact"><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value || "-")}</dd></div>`).join("")}</dl>`;
}

function openDetail(id) {
  const record = state.records.find((item) => item.id === id);
  if (!record) return;
  if (state.activeScreen === "collectionScreen") {
    state.collectionScrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    state.catalogueScrollTop = $(".desktop-catalogue-table-wrap")?.scrollTop || 0;
    state.collectionReturnId = id;
  }
  state.selectedId = id;
  $("#detailContent").innerHTML = `
    <div class="detail-hero">
      <button class="detail-cover" type="button">${coverImage(record.cover)}</button>
      <div>
        <p class="muted">${escapeHtml(displayArtistName(record.artist) || "Unknown artist")}</p>
        <h2>${escapeHtml(record.title || "Untitled Release")}</h2>
        <button id="editFromDetail" class="primary" type="button">Edit Record</button>
      </div>
    </div>
    <dl class="fact-list">${factRows(record).filter(([, value]) => value !== "").map(([name, value]) => `<div class="fact"><dt>${escapeHtml(name)}</dt><dd>${escapeHtml(value || "-")}</dd></div>`).join("")}</dl>
    ${renderReadonlyTracks(record)}
    ${renderReadonlyReleaseInfo(record)}
    ${renderReadonlyCredits(record)}
  `;
  $(".detail-cover").addEventListener("click", () => openLightbox(record.cover));
  $("#editFromDetail").addEventListener("click", () => editRecord(record.id));
  showScreen("detailScreen");
}

function renderReadonlyTracks(record) {
  const rows = renumberTracksBySide(sortTracksBySide(normalizeTrackListing(record.trackListing)));
  if (!rows.length) return "";
  return `<section class="track-readonly"><h3>Track Listing</h3>${rows.map((track) => isTrackHeader(track)
    ? `<div class="track-line track-section-header"><strong>${escapeHtml(track.title)}</strong></div>`
    : `<div class="track-line"><span class="track-position"><span>${escapeHtml(track.side)}</span>${track.side && track.number ? `<span class="track-position-separator"> - </span>` : ""}<span>${escapeHtml(track.number)}.</span></span> ${escapeHtml(track.title || "-")} ${track.duration ? `<span class="muted">${escapeHtml(track.duration)}</span>` : ""}</div>`).join("")}</section>`;
}

function renderReadonlyCredits(record) {
  const credits = normalizeCredits(record.credits);
  const rows = Object.keys(creditGroups).filter((key) => credits[key]?.length);
  if (!rows.length) return "";
  return `<section class="credits-readonly"><h3>Release Credits</h3>${rows.map((key) => `<div class="credit-line"><strong>${escapeHtml(creditLabels[key])}</strong><br>${escapeHtml(credits[key].join(", "))}</div>`).join("")}</section>`;
}

function showScreen(screenId, options = {}) {
  if (screenId !== "formScreen" && ipadEditorPortalSection) {
    ipadEditorPortalSection.classList.remove("ipad-editor-panel");
    ipadEditorPortalSection.open = false;
    restoreIpadEditorPanel();
  }
  state.activeScreen = screenId;
  document.body.dataset.screen = screenId;
  $$(".screen").forEach((screen) => { screen.hidden = screen.id !== screenId; });
  $("#screenKicker").textContent = screenId === "toolsScreen" ? "Tools" : screenId === "formScreen" || screenId === "notesScreen" ? "Add / Edit" : "Collection";
  renderDesktopFormatDock();
  updateEditorNavigation();
  window.scrollTo({ top: options.scrollTop || 0, behavior: "instant" });
  if (screenId !== "collectionScreen") showFormatNav();
  else window.setTimeout(() => {
    state.lastCollectionScrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    showFormatNav();
  }, 0);
}

function openToolsScreen() {
  if (state.activeScreen === "formScreen" && !confirmDiscardFormChanges("Discard unsaved changes and open Import / Export?")) return;
  showScreen("toolsScreen");
}

function backToCollection() {
  showScreen("collectionScreen", { scrollTop: state.collectionScrollTop });
  window.requestAnimationFrame(() => {
    const catalogue = $(".desktop-catalogue-table-wrap");
    if (catalogue) catalogue.scrollTop = state.catalogueScrollTop;

    const returnRow = state.collectionReturnId
      ? $(`.desktop-catalogue-table tr[data-catalogue-id="${CSS.escape(state.collectionReturnId)}"]`)
      : null;
    if (returnRow) {
      state.selectedCatalogueId = state.collectionReturnId;
      returnRow.classList.add("selected");
    }
  });
}

function readTrackEditor() {
  const rows = $$("#trackEditor .track-card").map((card) => {
    if (card.dataset.type === "header") return { type: "header", title: card.querySelector("[data-field='header']").value.trim() };
    return {
      type: "track",
      side: normalizeTrackSide(card.querySelector("[data-field='side']").value),
      number: "",
      title: card.querySelector("[data-field='title']").value.trim(),
      duration: formatTrackDuration(card.querySelector("[data-field='duration']").value)
    };
  }).filter((track) => isTrackHeader(track) ? track.title : (track.side || track.title || track.duration));
  return renumberTracksBySide(sortTracksBySide(rows));
}

function updateTrackTotal() {
  const total = readTrackEditor().reduce((sum, track) => sum + (isTrackHeader(track) ? 0 : trackDurationSeconds(track.duration)), 0);
  $("#trackTotal").textContent = `Total ${formatTotalDuration(total)}`;
  fields.tracks.value = countTrackRows(readTrackEditor()) || fields.tracks.value;
}

function renderTrackEditor(rows = []) {
  const normalized = renumberTracksBySide(sortTracksBySide(normalizeTrackListing(rows)));
  $("#trackEditor").innerHTML = normalized.map((track, index) => isTrackHeader(track) ? `
    <div class="track-card" data-type="header">
      <label class="field"><span>Header</span><input data-field="header" value="${escapeHtml(track.title)}" placeholder="Section header"></label>
      <div class="track-row-actions"><button type="button" data-move="-1" data-index="${index}" aria-label="Move header up" ${index === 0 ? "disabled" : ""}>↑</button><button type="button" data-move="1" data-index="${index}" aria-label="Move header down" ${index === normalized.length - 1 ? "disabled" : ""}>↓</button><button class="remove-row" type="button" data-index="${index}">Remove Header</button></div>
    </div>
  ` : `
    <div class="track-card" data-type="track">
      <div class="track-fields">
        <label class="field"><span>Side</span><input data-field="side" value="${escapeHtml(track.side || "A")}" placeholder="A"></label>
        <label class="field"><span>No.</span><input data-field="number" value="${escapeHtml(track.number)}" readonly></label>
        <label class="field"><span>Duration</span><input data-field="duration" inputmode="numeric" value="${escapeHtml(track.duration)}" placeholder="03:45"></label>
      </div>
      <label class="field"><span>Track Title</span><input data-field="title" value="${escapeHtml(track.title)}" placeholder="Track title"></label>
      <div class="track-row-actions"><button type="button" data-move="-1" data-index="${index}" aria-label="Move track up" ${index === 0 ? "disabled" : ""}>↑</button><button type="button" data-move="1" data-index="${index}" aria-label="Move track down" ${index === normalized.length - 1 ? "disabled" : ""}>↓</button><button class="remove-row" type="button" data-index="${index}">Remove Track</button></div>
    </div>
  `).join("");
  $$("#trackEditor input").forEach((input) => input.addEventListener("input", updateTrackTotal));
  $$("#trackEditor [data-field='duration']").forEach((input) => input.addEventListener("blur", (event) => {
    event.target.value = formatTrackDuration(event.target.value);
    updateTrackTotal();
  }));
  $$(".remove-row").forEach((button) => button.addEventListener("click", () => {
    const rows = readTrackEditor();
    rows.splice(Number(button.dataset.index), 1);
    renderTrackEditor(rows);
  }));
  $$("#trackEditor [data-move]").forEach((button) => button.addEventListener("click", () => {
    const rows = readTrackEditor();
    const index = Number(button.dataset.index);
    const target = index + Number(button.dataset.move);
    if (target < 0 || target >= rows.length) return;
    const [moved] = rows.splice(index, 1);
    rows.splice(target, 0, moved);
    renderTrackEditor(rows);
  }));
  updateTrackTotal();
}

function renderCreditsEditor(credits = {}) {
  const normalized = normalizeCredits(credits);
  $("#creditsEditor").innerHTML = Object.keys(creditGroups).map((key) => `
    <div class="field">
      <span class="credit-group-heading">${escapeHtml(creditLabels[key])}${key === "bandMembers" ? `<span class="credit-tools"><button type="button" data-credit-action="copy">Copy</button><button type="button" data-credit-action="paste">Paste</button><button type="button" data-credit-action="clean">Clean</button><button type="button" data-credit-action="clear">Clear</button></span>` : ""}</span>
      ${Array.from({ length: creditGroups[key] }, (_, index) => `<input data-credit="${key}" value="${escapeHtml(normalized[key][index] || "")}">`).join("")}
    </div>
  `).join("");
  $$('[data-credit-action]').forEach((button) => button.addEventListener("click", () => handleBandMemberAction(button.dataset.creditAction)));
}

let copiedBandMembers = [];

function handleBandMemberAction(action) {
  const inputs = $$('[data-credit="bandMembers"]');
  if (action === "copy") copiedBandMembers = inputs.map((input) => input.value.trim());
  if (action === "paste") inputs.forEach((input, index) => { input.value = copiedBandMembers[index] || ""; });
  if (action === "clear" && confirm("Clear all band-member fields?")) inputs.forEach((input) => { input.value = ""; });
  if (action === "clean") {
    const saved = new Set(state.records.flatMap((record) => normalizeCredits(record.credits).bandMembers).map((name) => name.toLowerCase()));
    inputs.forEach((input) => { if (input.value.trim() && !saved.has(input.value.trim().toLowerCase())) input.value = ""; });
  }
  updateFormPreview();
}

function readCreditsEditor() {
  return normalizeCredits(Object.fromEntries(Object.keys(creditGroups).map((key) => [key, $$(`[data-credit="${key}"]`).map((input) => input.value)])));
}

function nextTrackSideForCurrentFormat(rows) {
  const format = stringValue(currentStoredFormat()).toLowerCase();
  const trackCount = rows.filter((row) => !isTrackHeader(row)).length;
  if ((format.includes("7") || format.includes("flexi")) && trackCount > 0 && trackCount < 3) return "B";
  const lastTrack = [...rows].reverse().find((row) => !isTrackHeader(row));
  return lastTrack?.side || "A";
}

function clearPendingCover() {
  state.pendingCoverFile = null;
  if (state.pendingCoverUrl) URL.revokeObjectURL(state.pendingCoverUrl);
  state.pendingCoverUrl = "";
  state.pendingRemoteCoverUrl = "";
  $("#coverInput").value = "";
}

function setForm(record = {}) {
  const normalized = normalizeImportedRecord(record);
  fields.recordId.value = record.id || "";
  fields.artist.value = displayArtistName(normalized.artist);
  fields.title.value = normalized.title;
  setSelectedGenres(normalized.genre);
  fields.format.value = record.format ? dropdownFormatValue(normalized.format) : "";
  fields.label.value = normalized.label;
  fields.catalogueNumber.value = normalized.catalogueNumber;
  setReleaseDateField(normalized.year);
  fields.country.value = normalized.country;
  fields.speed.value = normalized.speed;
  fields.tracks.value = normalized.tracks || "";
  fields.copies.value = normalized.copies || "";
  fields.value.value = normalized.value;
  fields.signed.value = normalized.signed;
  fields.sealed.value = normalized.sealed;
  fields.promo.value = normalized.promo;
  fields.remaster.value = normalized.remaster;
  fields.live.value = normalized.live;
  fields.limitedEdition.value = normalized.limitedEdition;
  fields.limitedNumber.value = formatLimitedNumber(normalized.limitedNumber);
  fields.limitedTotal.value = formatLimitedNumber(normalized.limitedTotal);
  fields.vinylColour.value = normalized.vinylColour;
  fields.barCode.value = normalized.barCode;
  fields.matrixNumber.value = normalized.matrixNumber;
  fields.cover.value = normalized.cover;
  fields.notes.value = normalized.notes;
  fields.releaseInfo.value = normalized.releaseInfo;
  renderTrackEditor(normalized.trackListing);
  renderCreditsEditor(normalized.credits);
  updateCoverPreview();
  $("#deleteRecord").hidden = !record.id;
  $("#formMode").textContent = record.id ? "Edit Record" : "Add Record";
  $("#formTitle").textContent = record.id ? `${displayArtistName(normalized.artist) || "Unknown artist"} - ${normalized.title || "Untitled Release"}` : "Release Details";
  activateIpadFormSection($$("#recordForm details")[0]);
  syncIpadFormLayout();
  updateFormPreview();
  renderDesktopFormatDock();
  updateEditorNavigation();
  applyVaultSettings();
  rememberFormBaseline();
}

function updateCoverPreview() {
  $("#formCoverPreview").innerHTML = coverImage(state.pendingCoverUrl || state.pendingRemoteCoverUrl || fields.cover.value);
  updateFormPreview();
}

async function finishBarcodeScan(value) {
  const barcode = stringValue(value).replace(/\D/g, "");
  state.barcodeScanBuffer = "";
  clearTimeout(state.barcodeScanTimer);
  state.barcodeScanTimer = null;
  state.barcodeScanActive = false;
  const scanButton = $("#scanBarcode");
  if (scanButton) scanButton.textContent = "Scan Barcode";
  if (!barcode) return;
  fields.barCode.value = barcode;
  fields.barCode.dispatchEvent(new Event("input", { bubbles: true }));
  fields.barCode.dispatchEvent(new Event("change", { bubbles: true }));
  $("#dataStatus").textContent = `Barcode scanned: ${barcode}. Searching Discogs...`;
  await searchDiscogsFromMobileForm();
}

function cancelBarcodeScan() {
  state.barcodeScanBuffer = "";
  clearTimeout(state.barcodeScanTimer);
  state.barcodeScanTimer = null;
  state.barcodeScanActive = false;
  const scanButton = $("#scanBarcode");
  if (scanButton) scanButton.textContent = "Scan Barcode";
}

function startBarcodeScan() {
  state.barcodeScanActive = true;
  state.barcodeScanBuffer = "";
  clearTimeout(state.barcodeScanTimer);
  state.barcodeScanTimer = null;
  fields.barCode.value = "";
  fields.barCode.focus();
  fields.barCode.select();
  const scanButton = $("#scanBarcode");
  if (scanButton) scanButton.textContent = "Waiting...";
  $("#dataStatus").textContent = "Scan the barcode now.";
}

async function handleBarcodeScannerKey(event) {
  if (!state.barcodeScanActive || state.activeScreen !== "formScreen") return;
  if (event.key === "Escape") {
    event.preventDefault();
    cancelBarcodeScan();
    $("#dataStatus").textContent = "Barcode scan cancelled.";
    return;
  }
  if (event.key === "Enter" || event.key === "Tab") {
    event.preventDefault();
    await finishBarcodeScan(state.barcodeScanBuffer || fields.barCode.value);
    return;
  }
  if (/^\d$/.test(event.key)) {
    state.barcodeScanBuffer += event.key;
    clearTimeout(state.barcodeScanTimer);
    state.barcodeScanTimer = setTimeout(() => {
      finishBarcodeScan(state.barcodeScanBuffer || fields.barCode.value).catch((error) => {
        $("#dataStatus").textContent = error.message || "Discogs barcode search failed.";
      });
    }, 450);
  }
}

function readFormRecord() {
  const existing = state.records.find((record) => record.id === fields.recordId.value) || {};
  const listing = readTrackEditor();
  return normalizeImportedRecord({
    ...existing,
    id: fields.recordId.value || crypto.randomUUID(),
    artist: fields.artist.value.trim(),
    title: fields.title.value.trim(),
    genre: genreText(state.selectedGenres.length ? state.selectedGenres : fields.genre.value),
    format: currentStoredFormat(),
    label: fields.label.value.trim(),
    catalogueNumber: fields.catalogueNumber.value.trim(),
    year: formReleaseDateValue(),
    country: fields.country.value.trim(),
    speed: fields.speed.disabled ? "" : fields.speed.value,
    tracks: countTrackRows(listing) || Number(fields.tracks.value) || "",
    copies: Number(fields.copies.value) || "",
    value: fields.value.value,
    signed: fields.signed.value,
    sealed: fields.sealed.value,
    promo: fields.promo.value,
    remaster: fields.remaster.value,
    live: fields.live.value,
    limitedEdition: fields.limitedEdition.value,
    limitedNumber: cleanLimitedNumber(fields.limitedNumber.value),
    limitedTotal: cleanLimitedNumber(fields.limitedTotal.value),
    vinylColour: fields.vinylColour.disabled ? "" : fields.vinylColour.value.trim(),
    barCode: fields.barCode.value.trim(),
    matrixNumber: matrixDisabledForFormat(currentStoredFormat()) ? "" : (state.vaultSettings.hideMatrixNumber ? existing.matrixNumber : fields.matrixNumber.value.trim()),
    cover: fields.cover.value.trim(),
    notes: fields.notes.value.trim(),
    releaseInfo: fields.releaseInfo.value.trim(),
    credits: readCreditsEditor(),
    trackListing: listing,
    addedAt: existing.addedAt || new Date().toISOString()
  });
}

function formSignature() {
  const record = readFormRecord();
  delete record.id;
  delete record.addedAt;
  delete record.updatedAt;
  return JSON.stringify(record);
}

function rememberFormBaseline() {
  state.formBaseline = formSignature();
}

function formHasChanges() {
  return Boolean(state.formBaseline && formSignature() !== state.formBaseline);
}

function confirmDiscardFormChanges(message = "Discard unsaved changes?") {
  return !formHasChanges() || confirm(message);
}

function safeFolderName(value) {
  return stringValue(value).replace(/["<>:/\\|?*]/g, "").replace(/\s+/g, " ").trim() || "Unknown";
}

function coverFolderForRecord(record = {}) {
  return safeFolderName(displayFormat(record.format || currentStoredFormat()));
}

async function getOrCreateCoverSubfolder(folderName) {
  if (!state.coverDirectoryHandle?.getDirectoryHandle) return null;
  return state.coverDirectoryHandle.getDirectoryHandle(folderName, { create: true });
}

async function saveCoverFileToLocalFolder(record, file) {
  const folderName = coverFolderForRecord(record);
  const fileName = file.name || `${safeFolderName(record.artist || "Cover")} - ${safeFolderName(record.title || "Release")}.jpg`;
  const directory = await getOrCreateCoverSubfolder(folderName);
  if (!directory?.getFileHandle) throw new Error("This browser cannot write to the selected cover folder.");
  const fileHandle = await directory.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(file);
  await writable.close();
  addCoverFileToIndex(file, `${folderName}/${fileName}`);
  await saveCoverIndexToStorage();
  return `Covers/${folderName}/${fileName}`;
}

function fileNameFromUrl(url, fallback = "cover.jpg") {
  try {
    const pathname = new URL(url).pathname;
    return decodeURIComponent(pathname.split("/").filter(Boolean).pop() || fallback).replace(/[<>:"/\\|?*]/g, "");
  } catch {
    return fallback;
  }
}

async function saveRemoteCoverToLocalFolder(record, imageUrl) {
  if (!state.coverDirectoryHandle) return "";
  const response = await fetch(imageUrl, { mode: "cors" });
  if (!response.ok || response.type === "opaque") throw new Error(`Cover image request failed (${response.status || "opaque"}).`);
  const blob = await response.blob();
  const fileName = fileNameFromUrl(imageUrl, `${safeFolderName(record.artist || "Cover")} - ${safeFolderName(record.title || "Release")}.jpg`);
  const file = new File([blob], fileName, { type: blob.type || "image/jpeg" });
  return saveCoverFileToLocalFolder(record, file);
}

function currentCoverRecord() {
  try {
    return readFormRecord();
  } catch {
    return {
      artist: fields.artist.value.trim(),
      title: fields.title.value.trim(),
      format: currentStoredFormat()
    };
  }
}

async function downloadRemoteCoverForManualSave(record, imageUrl) {
  const folderName = coverFolderForRecord(record);
  const fileName = fileNameFromUrl(imageUrl, `${safeFolderName(record.artist || "Cover")} - ${safeFolderName(record.title || "Release")}.jpg`);
  try {
    const response = await fetch(imageUrl, { mode: "cors" });
    if (!response.ok || response.type === "opaque") throw new Error(`Cover image request failed (${response.status || "opaque"}).`);
    const blob = await response.blob();
    downloadBlob(blob, fileName);
  } catch {
    downloadRemoteUrl(imageUrl, fileName);
  }
  return `Covers/${folderName}/${fileName}`;
}

async function saveCurrentCoverImage() {
  const record = currentCoverRecord();
  try {
    if (state.pendingCoverFile) {
      if (state.coverDirectoryHandle) {
        fields.cover.value = await saveCoverFileToLocalFolder(record, state.pendingCoverFile);
        $("#dataStatus").textContent = "Cover image saved to the selected Covers folder.";
      } else {
        downloadBlob(state.pendingCoverFile, state.pendingCoverFile.name || "cover.jpg");
        $("#dataStatus").textContent = "Cover image downloaded. Save or move it into the matching Covers format folder.";
      }
      updateCoverPreview();
      return;
    }
    const source = state.pendingRemoteCoverUrl || fields.cover.value.trim();
    if (!source) {
      alert("Choose or load a cover image first.");
      return;
    }
    if (/^data:/i.test(source)) {
      const response = await fetch(source);
      const blob = await response.blob();
      const fileName = `${safeFolderName(record.artist || "Cover")} - ${safeFolderName(record.title || "Release")}.jpg`;
      if (state.coverDirectoryHandle) {
        fields.cover.value = await saveCoverFileToLocalFolder(record, new File([blob], fileName, { type: blob.type || "image/jpeg" }));
        $("#dataStatus").textContent = "Cover image saved to the selected Covers folder.";
      } else {
        downloadBlob(blob, fileName);
        $("#dataStatus").textContent = "Cover image downloaded. Save or move it into the matching Covers format folder.";
      }
      updateCoverPreview();
      return;
    }
    if (/^https?:/i.test(source)) {
      fields.cover.value = state.coverDirectoryHandle
        ? await saveRemoteCoverToLocalFolder(record, source)
        : await downloadRemoteCoverForManualSave(record, source);
      $("#dataStatus").textContent = state.coverDirectoryHandle
        ? "Cover image saved to the selected Covers folder."
        : "Cover image downloaded. Save or move it into the matching Covers format folder.";
      updateCoverPreview();
      return;
    }
    const localSource = localCoverSrc(source);
    if (localSource) {
      const response = await fetch(localSource);
      const blob = await response.blob();
      downloadBlob(blob, source.split("/").pop() || "cover.jpg");
      $("#dataStatus").textContent = "Cover image downloaded.";
      return;
    }
    alert("This cover is already a local path. Use the Covers button to load that folder, or choose an image file first.");
  } catch (error) {
    alert(`Cover image was not saved: ${error.message}`);
  }
}

async function attachCover(record) {
  if (state.pendingCoverFile && window.vinylVault?.saveCoverFile) {
    const formatFolder = safeFolderName(displayFormat(record.format));
    const fileName = state.pendingCoverFile.name;
    const cover = await window.vinylVault.saveCoverFile({ format: formatFolder, fileName, buffer: await state.pendingCoverFile.arrayBuffer() });
    return { ...record, cover };
  }
  if (state.pendingCoverFile && state.coverDirectoryHandle) {
    return { ...record, cover: await saveCoverFileToLocalFolder(record, state.pendingCoverFile) };
  }
  if (state.pendingCoverFile) {
    return { ...record, cover: await fileToDataUrl(state.pendingCoverFile) };
  }
  if (!state.pendingRemoteCoverUrl) return record;
  if (state.coverDirectoryHandle) {
    try {
      return { ...record, cover: await saveRemoteCoverToLocalFolder(record, state.pendingRemoteCoverUrl) };
    } catch {
      // Fall back to browser download below when folder write is blocked.
    }
  }
  try {
    return { ...record, cover: await downloadRemoteCoverForManualSave(record, state.pendingRemoteCoverUrl) };
  } catch {
    try {
      return { ...record, cover: await imageUrlToDataUrl(state.pendingRemoteCoverUrl) };
    } catch {
      return { ...record, cover: state.pendingRemoteCoverUrl };
    }
  }
}

function coverSaveMessage(record) {
  if (!state.pendingRemoteCoverUrl && !state.pendingCoverFile) return "Release saved locally. Export or Save Database to write a JSON file.";
  const cover = stringValue(record.cover);
  if (/^Covers\//i.test(cover) && !state.coverDirectoryHandle) {
    return "Release saved. The cover image was downloaded; save or move it into the matching Covers format folder, then Save Database.";
  }
  if (/^Covers\//i.test(cover)) {
    return "Release and cover saved locally. Save Database to write the JSON file.";
  }
  if (/^data:/i.test(cover)) {
    return "Release saved with embedded cover image. Save Database to write the JSON file.";
  }
  return "Release saved locally. Save Database to write the JSON file.";
}

function exportFormat(format) {
  if (format === "7\"") return "7' Vinyl";
  if (format === "10\"") return "10' Vinyl";
  if (format === "12\"") return "12' Vinyl";
  return format;
}

function buildDatabasePayload() {
  return {
    metadata: {
      sourceFile: "Vinyl Vault",
      sourceSheet: "Vinyl Vault",
      recordCount: state.records.length,
      fields: ["artist", "title", "genre", "format", "year", "label", "catalogueNumber", "barCode", "speed", "signed", "sealed", "promo", "remaster", "live", "tracks", "copies", "value", "country", "matrixNumber", "vinylColour", "limitedNumber", "limitedTotal", "limitedEdition", "notes", "releaseInfo", "credits", "trackListing", "cover"],
      fieldMap: {
        artist: "Artist",
        title: "Title",
        genre: "Genre",
        format: "Format",
        year: "Release Date",
        label: "Label",
        catalogueNumber: "Catalogue Number",
        barCode: "Bar Code",
        speed: "Speed",
        signed: "Signed",
        sealed: "Sealed",
        promo: "Promo",
        remaster: "Remaster",
        live: "Live",
        tracks: "Tracks",
        copies: "Copies",
        value: "Value",
        country: "Country",
        matrixNumber: "Matrix No.",
        vinylColour: "Vinyl Colour",
        limitedNumber: "Limited Edition Number",
        limitedTotal: "Limited Edition Total",
        limitedEdition: "Limited Edition",
        notes: "Notes",
        releaseInfo: "Release Info",
        credits: "Release Credits",
        trackListing: "Track Listing",
        cover: "Cover"
      },
      exportedAt: new Date().toISOString()
    },
    records: state.records.map((record) => ({
      artist: record.artist,
      title: record.title,
      genre: record.genre,
      format: exportFormat(record.format),
      year: record.year ? Number(record.year) || record.year : "",
      label: record.label,
      catalogueNumber: record.catalogueNumber,
      barCode: record.barCode,
      speed: record.speed,
      signed: record.signed || "No",
      sealed: record.sealed || "No",
      promo: record.promo || "No",
      remaster: record.remaster || "No",
      live: record.live || "No",
      tracks: Number(record.tracks) || 0,
      copies: Number(record.copies) || 0,
      value: cleanMoney(record.value),
      country: record.country,
      matrixNumber: record.matrixNumber,
      vinylColour: record.vinylColour,
      limitedNumber: record.limitedNumber,
      limitedTotal: record.limitedTotal,
      limitedEdition: record.limitedEdition || "No",
      notes: stringValue(record.notes),
      releaseInfo: stringValue(record.releaseInfo),
      credits: normalizeCredits(record.credits),
      trackListing: normalizeTrackListing(record.trackListing),
      cover: record.cover
    }))
  };
}

function downloadJson(payload, fileName) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.hidden = true;
  document.body.appendChild(link);
  link.click();
  // Large ZIP files can take iOS several minutes to finish reading.
  window.setTimeout(() => {
    link.remove();
    URL.revokeObjectURL(url);
  }, 10 * 60 * 1000);
}

function downloadRemoteUrl(imageUrl, fileName) {
  const link = document.createElement("a");
  link.href = imageUrl;
  link.download = fileName;
  link.target = "_blank";
  link.rel = "noopener";
  link.click();
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let index = 0; index < bytes.length; index += 1) {
    crc = crcTable[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zipDateParts(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  };
}

function writeZipHeader(signature, values, size) {
  const buffer = new ArrayBuffer(size);
  const view = new DataView(buffer);
  view.setUint32(0, signature, true);
  values.forEach(([offset, method, value]) => view[method](offset, value, true));
  return new Uint8Array(buffer);
}

function uint16(value, max = 0xffff) {
  return Math.min(Number(value) || 0, max);
}

async function createZipBlob(fileEntries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  const now = zipDateParts();
  for (const entry of fileEntries) {
    const name = normalizeArchivePath(entry.name);
    if (!name) continue;
    const nameBytes = encoder.encode(name);
    const entrySize = entry.blob.size;
    const bytes = new Uint8Array(await entry.blob.arrayBuffer());
    const crc = crc32(bytes);
    const localHeader = writeZipHeader(0x04034b50, [
      [4, "setUint16", 20],
      [6, "setUint16", 0],
      [8, "setUint16", 0],
      [10, "setUint16", now.time],
      [12, "setUint16", now.date],
      [14, "setUint32", crc],
      [18, "setUint32", entrySize],
      [22, "setUint32", entrySize],
      [26, "setUint16", nameBytes.length],
      [28, "setUint16", 0]
    ], 30);
    // Keep the original Blob in the archive parts. Retaining every ArrayBuffer
    // duplicates hundreds of MB of cover data and can make iOS reload the PWA.
    localParts.push(localHeader, nameBytes, entry.blob);
    const centralHeader = writeZipHeader(0x02014b50, [
      [4, "setUint16", 20],
      [6, "setUint16", 20],
      [8, "setUint16", 0],
      [10, "setUint16", 0],
      [12, "setUint16", now.time],
      [14, "setUint16", now.date],
      [16, "setUint32", crc],
      [20, "setUint32", entrySize],
      [24, "setUint32", entrySize],
      [28, "setUint16", nameBytes.length],
      [30, "setUint16", 0],
      [32, "setUint16", 0],
      [34, "setUint16", 0],
      [36, "setUint16", 0],
      [38, "setUint32", 0],
      [42, "setUint32", offset]
    ], 46);
    centralParts.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + entrySize;
  }
  const centralSize = centralParts.reduce((total, part) => total + part.length, 0);
  const endHeader = writeZipHeader(0x06054b50, [
    [4, "setUint16", 0],
    [6, "setUint16", 0],
    [8, "setUint16", uint16(centralParts.length / 2)],
    [10, "setUint16", uint16(centralParts.length / 2)],
    [12, "setUint32", centralSize],
    [16, "setUint32", offset],
    [20, "setUint16", 0]
  ], 22);
  return new Blob([...localParts, ...centralParts, endHeader], { type: "application/zip" });
}

async function inflateZipData(compressedBytes, expectedSize) {
  if (typeof DecompressionStream !== "function") {
    throw new Error("This browser cannot decompress Microsoft Vinyl Vault backups. Update iOS and try again.");
  }
  let inflater;
  try {
    inflater = new DecompressionStream("deflate-raw");
  } catch {
    throw new Error("This browser cannot decompress Microsoft Vinyl Vault backups. Update iOS and try again.");
  }
  const stream = new Blob([compressedBytes]).stream().pipeThrough(inflater);
  const result = new Uint8Array(await new Response(stream).arrayBuffer());
  if (result.length !== expectedSize) throw new Error("A compressed file in this ZIP is damaged.");
  return result;
}

async function readZipEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const decoder = new TextDecoder();
  let endOffset = -1;
  for (let index = bytes.length - 22; index >= Math.max(0, bytes.length - 66000); index -= 1) {
    if (view.getUint32(index, true) === 0x06054b50) {
      endOffset = index;
      break;
    }
  }
  if (endOffset < 0) throw new Error("This is not a readable ZIP backup.");
  const entryCount = view.getUint16(endOffset + 10, true);
  let cursor = view.getUint32(endOffset + 16, true);
  const entries = [];
  for (let index = 0; index < entryCount; index += 1) {
    if (view.getUint32(cursor, true) !== 0x02014b50) throw new Error("ZIP directory is damaged.");
    const flags = view.getUint16(cursor + 8, true);
    const method = view.getUint16(cursor + 10, true);
    const expectedCrc = view.getUint32(cursor + 16, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const uncompressedSize = view.getUint32(cursor + 24, true);
    const fileNameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const name = decoder.decode(bytes.slice(cursor + 46, cursor + 46 + fileNameLength));
    if (flags & 1) throw new Error("Password-protected ZIP backups are not supported.");
    if (method !== 0 && method !== 8) throw new Error(`This ZIP uses unsupported compression method ${method}.`);
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressedBytes = bytes.slice(dataStart, dataStart + compressedSize);
    const entryBytes = method === 8
      ? await inflateZipData(compressedBytes, uncompressedSize)
      : compressedBytes;
    if (entryBytes.length !== uncompressedSize || crc32(entryBytes) !== expectedCrc) {
      throw new Error(`The ZIP entry “${name}” is damaged.`);
    }
    entries.push({ name, blob: new Blob([entryBytes]) });
    cursor += 46 + fileNameLength + extraLength + commentLength;
  }
  return entries;
}

function extensionForBlob(blob) {
  if (/png/i.test(blob.type)) return "png";
  if (/webp/i.test(blob.type)) return "webp";
  if (/gif/i.test(blob.type)) return "gif";
  return "jpg";
}

function mimeForPath(path) {
  if (/\.png$/i.test(path)) return "image/png";
  if (/\.webp$/i.test(path)) return "image/webp";
  if (/\.gif$/i.test(path)) return "image/gif";
  return "image/jpeg";
}

async function dataUrlToBlob(dataUrl) {
  return fetch(dataUrl).then((response) => response.blob());
}

async function buildZipBackupBlob() {
  const payload = buildDatabasePayload();
  const files = new Map();
  for (const [name, file] of state.coverArchiveFiles.entries()) {
    files.set(coverArchivePath(name, file.name), file);
  }
  for (const record of payload.records) {
    if (!/^data:/i.test(record.cover || "")) continue;
    const blob = await dataUrlToBlob(record.cover);
    const fileName = `${safeFolderName(record.artist || "Cover")} - ${safeFolderName(record.title || "Release")}.${extensionForBlob(blob)}`;
    const path = `Covers/${coverFolderForRecord(record)}/${fileName}`;
    files.set(path, blob);
    record.cover = path;
  }
  const entries = [
    {
      name: "Vinyl_Vault_database.json",
      blob: new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" })
    },
    ...[...files.entries()].map(([name, blob]) => ({ name, blob }))
  ];
  return { blob: await createZipBlob(entries), coverCount: files.size };
}

async function saveZipBackup() {
  if (state.zipSaveInProgress) return;
  const saveButton = $("#saveZipBackup");

  // iOS can discard the original user gesture while a large ZIP is built.
  // A second, synchronous tap reliably opens its native Save to Files sheet.
  if (state.preparedZipBlob) {
    const backupDate = new Date().toISOString().slice(0, 10);
    const zipFile = new File([state.preparedZipBlob], `Vinyl_Vault_Backup_${backupDate}.zip`, { type: "application/zip" });
    if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [zipFile] }))) {
      try {
        await navigator.share({ files: [zipFile], title: "Vinyl Vault Backup" });
        state.preparedZipBlob = null;
        state.preparedZipCoverCount = 0;
        if (saveButton) saveButton.textContent = "Full Backup";
        await removeStoredValue(dirtyKey);
        backToCollection();
      } catch (error) {
        if (error.name !== "AbortError") {
          $("#dataStatus").textContent = `Could not open Save to Files: ${error.message}`;
          alert(`Could not open Save to Files: ${error.message}`);
        }
      }
    } else {
      downloadBlob(state.preparedZipBlob, zipFile.name);
      $("#dataStatus").textContent = "ZIP opened. Use Share, then Save to Files.";
    }
    return;
  }

  state.zipSaveInProgress = true;
  if (saveButton) {
    saveButton.disabled = true;
    saveButton.textContent = "Preparing ZIP...";
  }
  try {
    $("#dataStatus").textContent = "Creating ZIP backup...";
    const { blob, coverCount } = await buildZipBackupBlob();
    state.preparedZipBlob = blob;
    state.preparedZipCoverCount = coverCount;
    $("#dataStatus").textContent = `ZIP ready: ${state.records.length} records, ${coverCount} covers. Tap Save ZIP Now.`;
  } catch (error) {
    $("#dataStatus").textContent = `ZIP backup failed: ${error.message}`;
    alert(`ZIP backup failed: ${error.message}`);
  } finally {
    state.zipSaveInProgress = false;
    if (saveButton) {
      saveButton.disabled = false;
      saveButton.textContent = state.preparedZipBlob ? "Save Backup Now" : "Full Backup";
    }
  }
}

async function loadZipBackupFile(file) {
  $("#dataStatus").textContent = "Loading ZIP backup...";
  const entries = await readZipEntries(await file.arrayBuffer());
  const databaseEntry = entries.find((entry) => /(^|\/)vinyl_vault_database\.json$/i.test(entry.name))
    || entries.find((entry) => /\.json$/i.test(entry.name));
  if (!databaseEntry) throw new Error("No database JSON file was found in the ZIP.");
  const payload = JSON.parse(await databaseEntry.blob.text());
  const coverEntries = entries.filter((entry) => /^covers\//i.test(entry.name) && /\.(jpe?g|png|webp|gif)$/i.test(entry.name));
  clearCoverFileIndex();
  coverEntries.forEach((entry) => {
    const fileName = entry.name.split("/").pop() || "cover.jpg";
    addCoverFileToIndex(new File([entry.blob], fileName, { type: mimeForPath(entry.name) }), entry.name);
  });
  await saveCoverIndexToStorage();
  await importPayload(payload, `ZIP loaded: ${coverEntries.length} covers.`);
}

function openLightbox(src) {
  const displaySrc = coverDisplaySrc(src);
  if (!displaySrc || displaySrc === blankCover) return;
  $("#lightboxImage").src = displaySrc;
  $("#coverLightbox").hidden = false;
}

function newRecord(force = false) {
  if (!force && state.activeScreen === "formScreen" && !confirmDiscardFormChanges("Discard unsaved changes and start a new release?")) return;
  cancelBarcodeScan();
  clearPendingCover();
  state.selectedId = null;
  if (!state.activeFormat) state.activeFormat = "Albums";
  setForm({
    signed: "No",
    sealed: "No",
    promo: "No",
    remaster: "No",
    live: "No",
    limitedEdition: "No",
    trackListing: []
  });
  applyFormatDefaults();
  rememberFormBaseline();
  showScreen("formScreen");
}

function editRecord(id, force = false) {
  if (!force && state.activeScreen === "formScreen" && fields.recordId.value !== id && !confirmDiscardFormChanges("Discard unsaved changes and open another release?")) return;
  const record = state.records.find((item) => item.id === id);
  if (!record) return;
  cancelBarcodeScan();
  clearPendingCover();
  setForm(record);
  showScreen("formScreen");
}

function editorNavigationRecords() {
  return state.records
    .filter((record) => recordMatchesActiveFormat(record))
    .sort(compareRecords);
}

function updateEditorNavigation() {
  const previousButton = $('[data-desktop-action="previous"]');
  const nextButton = $('[data-desktop-action="next"]');
  if (!previousButton || !nextButton) return;
  const records = editorNavigationRecords();
  const currentIndex = records.findIndex((record) => record.id === fields.recordId.value);
  const isEditing = state.activeScreen === "formScreen" && currentIndex >= 0;
  previousButton.disabled = !isEditing || currentIndex === 0;
  nextButton.disabled = !isEditing || currentIndex === records.length - 1;
  previousButton.title = previousButton.disabled ? "No previous release" : `Previous: ${records[currentIndex - 1].artist} - ${records[currentIndex - 1].title}`;
  nextButton.title = nextButton.disabled ? "No next release" : `Next: ${records[currentIndex + 1].artist} - ${records[currentIndex + 1].title}`;
}

function navigateEditorRecord(offset) {
  if (!confirmDiscardFormChanges("Discard unsaved changes and move to another release?")) return;
  const records = editorNavigationRecords();
  const currentIndex = records.findIndex((record) => record.id === fields.recordId.value);
  const target = records[currentIndex + offset];
  if (!target) return;
  state.selectedCatalogueId = target.id;
  editRecord(target.id, true);
}

async function saveForm(event) {
  event.preventDefault();
  let record = readFormRecord();
  if (!record.artist || !record.title) {
    alert("Artist and Title are required before saving a release.");
    return;
  }
  if (!record.format) {
    alert("Choose a format before saving this release.");
    return;
  }
  try {
    record = await attachCover(record);
  } catch (error) {
    alert(`Cover image was not saved: ${error.message}`);
    return;
  }
  const index = state.records.findIndex((item) => item.id === record.id);
  if (index >= 0) state.records[index] = record;
  else state.records.unshift(record);
  if (!recordMatchesActiveFormat(record)) {
    state.activeFormat = tabFormat(record.format) || storedFormatLabel(record.format) || state.activeFormat;
  }
  const message = coverSaveMessage(record);
  clearPendingCover();
  await saveLocal(true, message);
  rememberFormBaseline();
  renderAll();
  openDetail(record.id);
}

async function importPayload(payload, message) {
  const incoming = Array.isArray(payload) ? payload : payload.records;
  if (!Array.isArray(incoming)) throw new Error("No records array found.");
  state.records = incoming.map(normalizeImportedRecord);
  await saveLocal(true, message || `Imported ${state.records.length} records.`);
  renderAll();
  showScreen("collectionScreen");
}

function setupEvents() {
  window.addEventListener("beforeunload", (event) => {
    if (!state.zipSaveInProgress && !(state.activeScreen === "formScreen" && formHasChanges())) return;
    event.preventDefault();
    event.returnValue = "";
  });
  $("#sortSelect").innerHTML = `
    <option value="artist">Artist, release date</option>
    <option value="title">Title</option>
    <option value="date-asc">Release date oldest first</option>
    <option value="date-desc">Release date newest first</option>
    <option value="format">Format</option>
    <option value="value">Value high to low</option>
  `;
  setupMobileCombos();
  setupAccordionSections();
  setupIpadFormSections();
  if (ipadLandscapeEditorQuery.addEventListener) {
    ipadLandscapeEditorQuery.addEventListener("change", syncIpadFormLayout);
  } else if (ipadLandscapeEditorQuery.addListener) {
    ipadLandscapeEditorQuery.addListener(syncIpadFormLayout);
  }
  $("#formatTabSelect").addEventListener("change", () => setActiveFormat($("#formatTabSelect").value));
  $("#newRecordTop").addEventListener("click", newRecord);
  $("#toolsTop").addEventListener("click", openToolsScreen);
  $$("[data-desktop-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.desktopAction === "form") newRecord();
      if (button.dataset.desktopAction === "tools") openToolsScreen();
      if (button.dataset.desktopAction === "previous") navigateEditorRecord(-1);
      if (button.dataset.desktopAction === "next") navigateEditorRecord(1);
    });
  });
  $("#discogsSearchForm").addEventListener("click", searchDiscogsFromMobileForm);
  $("#discogsReleaseId").addEventListener("click", openDiscogsIdSearch);
  $("#discogsIdClose").addEventListener("click", closeDiscogsIdSearch);
  $("#discogsIdCancel").addEventListener("click", closeDiscogsIdSearch);
  $("#discogsIdModal").addEventListener("click", (event) => { if (event.target === $("#discogsIdModal")) closeDiscogsIdSearch(); });
  $("#discogsIdForm").addEventListener("submit", (event) => {
    event.preventDefault();
    searchDiscogsByReleaseId($("#discogsIdInput").value);
  });
  $("#manageDropdowns").addEventListener("click", openDropdownManager);
  $("#bulkEditButton").addEventListener("click", openBulkEdit);
  $("#bulkEditClose").addEventListener("click", closeBulkEdit);
  $("#bulkEditCancel").addEventListener("click", closeBulkEdit);
  $("#bulkEditModal").addEventListener("click", (event) => { if (event.target === $("#bulkEditModal")) closeBulkEdit(); });
  $("#bulkEditArtist").addEventListener("change", () => refreshBulkEdit({ rebuildValues: true }));
  $("#bulkEditField").addEventListener("change", () => { $("#bulkEditTo").value = ""; refreshBulkEdit({ rebuildValues: true }); });
  $("#bulkEditFrom").addEventListener("change", refreshBulkEdit);
  $("#bulkEditTo").addEventListener("input", refreshBulkEdit);
  $("#bulkEditApply").addEventListener("click", applyBulkEdit);
  let notesSnapshot = null;
  $("#openNotes").addEventListener("click", () => {
    notesSnapshot = { notes: fields.notes.value, releaseInfo: fields.releaseInfo.value };
    showScreen("notesScreen");
  });
  $("#openTrackListing").addEventListener("click", () => openFormEditorSection("Track Listing"));
  $("#openReleaseCredits").addEventListener("click", () => openFormEditorSection("Release Credits"));
  $("#cancelNotes").addEventListener("click", () => {
    if (notesSnapshot) {
      fields.notes.value = notesSnapshot.notes;
      fields.releaseInfo.value = notesSnapshot.releaseInfo;
    }
    showScreen("formScreen");
  });
  $("#saveNotes").addEventListener("click", submitEditorRecord);
  $("#cancelTrackListing").addEventListener("click", () => closeFormEditorSection("Track Listing", true));
  $("#saveTrackListing").addEventListener("click", submitEditorRecord);
  $("#cancelReleaseCredits").addEventListener("click", () => closeFormEditorSection("Release Credits", true));
  $("#saveReleaseCredits").addEventListener("click", submitEditorRecord);
  [fields.notes, fields.releaseInfo].forEach((field) => {
    field.addEventListener("input", updateFormPreview);
    field.addEventListener("change", updateFormPreview);
  });
  $("#scanBarcode").addEventListener("click", startBarcodeScan);
  fields.barCode.addEventListener("keydown", handleBarcodeScannerKey);
  $("#recordForm").addEventListener("input", () => {
    updateFormPreview();
    renderDesktopFormatDock();
  });
  $("#recordForm").addEventListener("change", () => {
    updateFormPreview();
    renderDesktopFormatDock();
  });
  $("#recordForm").addEventListener("submit", saveForm);
  $("#cancelEdit").addEventListener("click", () => {
    if (!confirmDiscardFormChanges("Discard unsaved changes and leave this release?")) return;
    if (fields.recordId.value) {
      showScreen("detailScreen");
      return;
    }
    newRecord();
    backToCollection();
  });
  $$("[data-back-to]").forEach((button) => button.addEventListener("click", () => {
    if (button.dataset.backTo === "collection" && state.activeScreen === "detailScreen") {
      backToCollection();
      return;
    }
    showScreen(button.dataset.backTo + "Screen");
  }));
  ["searchInput", "countryFilter", "labelFilter", "sortSelect"].forEach((id) => $(`#${id}`).addEventListener("input", () => {
    state.visibleLimit = 120;
    renderCards();
  }));
  window.addEventListener("scroll", handleCollectionScroll, { passive: true });
  window.addEventListener("pageshow", resetFormatNavScrollState);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) resetFormatNavScrollState();
  });
  $("#clearFilters").addEventListener("click", () => {
    $("#searchInput").value = "";
    $("#countryFilter").value = "";
    $("#labelFilter").value = "";
    $("#sortSelect").value = "artist";
    state.activeFormat = "";
    state.visibleLimit = 120;
    refreshOptions();
    renderCards();
  });
  $("#addTrack").addEventListener("click", () => {
    const rows = readTrackEditor();
    rows.push({ type: "track", side: nextTrackSideForCurrentFormat(rows), title: "", duration: "" });
    renderTrackEditor(rows);
  });
  $("#addHeader").addEventListener("click", () => {
    const rows = readTrackEditor();
    rows.push({ type: "header", title: "" });
    renderTrackEditor(rows);
  });
  $("#coverInput").addEventListener("change", () => {
    const [file] = $("#coverInput").files;
    clearPendingCover();
    if (!file) return;
    if (!/^image\//i.test(file.type || "")) {
      alert("Choose an image file.");
      return;
    }
    state.pendingCoverFile = file;
    state.pendingCoverUrl = URL.createObjectURL(file);
    state.pendingRemoteCoverUrl = "";
    if (!fields.cover.value) fields.cover.value = `Covers/${safeFolderName(displayFormat(formatAliases[fields.format.value] || fields.format.value))}/${file.name}`;
    updateCoverPreview();
  });
  $("#loadCoverImage").addEventListener("click", () => $("#coverInput").click());
  fields.cover.addEventListener("input", updateCoverPreview);
  fields.format.addEventListener("change", applyFormatDefaults);
  fields.format.addEventListener("blur", applyFormatDefaults);
  fields.vinylColour.addEventListener("change", () => {
    const colour = fields.vinylColour.value.trim().toLowerCase();
    if (colour && colour !== "black") fields.limitedEdition.value = "Yes";
  });
  $("#removeCover").addEventListener("click", () => {
    if (!confirm("Remove this cover image from this release? The image file itself will not be deleted.")) return;
    clearPendingCover();
    fields.cover.value = "";
    updateCoverPreview();
  });
  $("#saveCoverImage").addEventListener("click", saveCurrentCoverImage);
  $("#deleteRecord").addEventListener("click", async () => {
    const id = fields.recordId.value;
    if (!id) return;
    const record = state.records.find((item) => item.id === id);
    if (!confirm(`Delete ${record?.artist || ""} - ${record?.title || "this release"}?`)) return;
    state.records = state.records.filter((item) => item.id !== id);
    state.selectedId = "";
    await saveLocal(true, "Release deleted locally. Use Save Database or Save ZIP Backup to write a backup file.");
    renderAll();
    showScreen("collectionScreen");
  });
  $("#importInput").addEventListener("change", () => {
    const [file] = $("#importInput").files;
    if (!file) return;
    const reader = new FileReader();
    reader.addEventListener("load", async () => {
      try {
        await importPayload(JSON.parse(reader.result), `Imported ${file.name}.`);
      } catch (error) {
        $("#dataStatus").textContent = `Import failed: ${error.message}`;
      } finally {
        $("#importInput").value = "";
      }
    });
    reader.addEventListener("error", () => {
      $("#dataStatus").textContent = "Import failed: this browser could not read the selected JSON file.";
      $("#importInput").value = "";
    });
    reader.readAsText(file);
  });
  if ($("#zipImportInput")) {
    $("#zipImportInput").addEventListener("change", async () => {
      const [file] = $("#zipImportInput").files;
      if (!file) return;
      try {
        await loadZipBackupFile(file);
      } catch (error) {
        $("#dataStatus").textContent = `ZIP load failed: ${error.message}`;
      } finally {
        $("#zipImportInput").value = "";
      }
    });
  }
  $("#loadDatabase").addEventListener("click", () => $("#importInput").click());
  if ($("#loadZipBackup") && $("#zipImportInput")) {
    $("#loadZipBackup").addEventListener("click", () => $("#zipImportInput").click());
  }
  $("#loadCovers").addEventListener("click", chooseCoverFolder);
  $("#coverFolderInput").addEventListener("change", async () => {
    await loadCoverFilesFromInput($("#coverFolderInput").files || []);
    $("#coverFolderInput").value = "";
  });
  $("#saveDatabase").addEventListener("click", async () => {
    if (!window.vinylVault?.saveDatabase) {
      downloadJson(buildDatabasePayload(), "Vinyl_Vault_database.json");
      await removeStoredValue(dirtyKey);
      $("#dataStatus").textContent = "Database ready. Tap X after saving.";
      return;
    }
    if (!confirm("Overwrite your Vinyl Vault database file?")) return;
    try {
      await window.vinylVault.saveDatabase(buildDatabasePayload());
      await removeStoredValue(dirtyKey);
      $("#dataStatus").textContent = "Database saved.";
    } catch (error) {
      $("#dataStatus").textContent = `Save failed: ${error.message}`;
    }
  });
  if ($("#saveZipBackup")) $("#saveZipBackup").addEventListener("click", saveZipBackup);
  $("#resetDropdowns").addEventListener("click", () => { refreshOptions(); $("#dataStatus").textContent = "Dropdowns rebuilt from current records."; });
  $("#clearLocalData").addEventListener("click", async () => {
    if (!confirm("Clear all local mobile data? Save Database first if you need a backup.")) return;
    await removeStoredValue(storeKey);
    await removeStoredValue(dirtyKey);
    await removeStoredValue(coverStoreKey);
    clearCoverFileIndex();
    state.records = [];
    renderAll();
    $("#dataStatus").textContent = "Local mobile data cleared.";
  });
  $("#hideCollectionValue").addEventListener("change", async () => {
    state.hideCollectionValue = $("#hideCollectionValue").checked;
    await storeValue(hideCollectionValueKey, state.hideCollectionValue);
    renderStats();
    $("#dataStatus").textContent = state.hideCollectionValue ? "Collection value hidden." : "Collection value visible.";
  });
  $("#hideMatrixNumber").addEventListener("change", () => {
    state.vaultSettings.hideMatrixNumber = $("#hideMatrixNumber").checked;
    saveVaultSettings();
    applyVaultSettings();
  });
  $("#yearOnly").addEventListener("change", () => {
    state.vaultSettings.yearOnly = $("#yearOnly").checked;
    saveVaultSettings();
    applyVaultSettings();
  });
  $("#ignoreThe").addEventListener("change", () => {
    state.vaultSettings.ignoreThe = $("#ignoreThe").checked;
    saveVaultSettings();
    renderAll();
    $("#dataStatus").textContent = state.vaultSettings.ignoreThe ? "Leading ‘The’ ignored when sorting." : "Leading ‘The’ included when sorting.";
  });
  $("#resetArtistSorts").addEventListener("click", async () => {
    if (!confirm("Reset all custom artist sorting?")) return;
    state.records.forEach((record) => { record.artistSort = ""; });
    await saveLocal(true, "Artist sorting reset.");
    renderAll();
  });
  $("#manageArtistSorts").addEventListener("click", openArtistSorts);
  $("#artistSortClose").addEventListener("click", () => { $("#artistSortModal").hidden = true; });
  $("#artistSortCancel").addEventListener("click", () => { $("#artistSortModal").hidden = true; });
  $("#artistSortSave").addEventListener("click", saveArtistSorts);
  $("#onThisDayCard").addEventListener("click", () => {
    const record = state.records.find((item) => item.id === state.onThisDayRecordId);
    if (record) editRecord(record.id);
  });
  $("#saveDiscogsToken").addEventListener("click", async () => {
    const token = $("#discogsToken").value.trim();
    state.discogsToken = token;
    if (token) await storeValue(discogsTokenKey, token);
    else await removeStoredValue(discogsTokenKey);
    $("#dataStatus").textContent = token ? "Discogs token saved locally." : "Discogs token cleared.";
  });
  $("#discogsModalClose").addEventListener("click", closeDiscogsModal);
  $("#discogsModal").addEventListener("click", (event) => {
    if (event.target === $("#discogsModal")) closeDiscogsModal();
  });
  $("#discogsFilters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-discogs-filter]");
    if (!button) return;
    state.discogsFormatFilter = button.dataset.discogsFilter;
    state.discogsYearFilter = "all";
    renderDiscogsResults();
  });
  $("#discogsYearFilter").addEventListener("change", () => {
    state.discogsYearFilter = $("#discogsYearFilter").value;
    renderDiscogsResults();
  });
  $("#discogsLoadMore").addEventListener("click", loadMoreDiscogsResults);
  $("#discogsResetSearch").addEventListener("click", resetDiscogsSearch);
  $("#dropdownModalClose").addEventListener("click", closeDropdownManager);
  $("#dropdownModal").addEventListener("click", (event) => {
    if (event.target === $("#dropdownModal")) closeDropdownManager();
  });
  $("#dropdownManageField").addEventListener("change", renderDropdownManager);
  $("#removeDropdownValue").addEventListener("click", removeManagedDropdownValue);
  $("#closeLightbox").addEventListener("click", () => { $("#coverLightbox").hidden = true; $("#lightboxImage").removeAttribute("src"); });
  $("#coverLightbox").addEventListener("click", (event) => {
    if (event.target === $("#coverLightbox")) $("#closeLightbox").click();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !$("#coverLightbox").hidden) $("#closeLightbox").click();
  });
}

async function init() {
  setupEvents();
  const hideValueSetting = await storedValue(hideCollectionValueKey, false);
  state.hideCollectionValue = hideValueSetting === true || hideValueSetting === "true";
  $("#hideCollectionValue").checked = state.hideCollectionValue;
  state.vaultSettings = loadVaultSettings();
  applyVaultSettings();
  document.body.dataset.screen = state.activeScreen;
  state.discogsToken = stringValue(await storedValue(discogsTokenKey, ""));
  $("#discogsToken").value = state.discogsToken;
  const storedCoverCount = await loadCoverIndexFromStorage();
  state.records = await loadLocal();
  if (!state.records.length) {
    try {
      const records = await loadDatabaseFromDesktopOrFetch();
      state.records = records.map(normalizeImportedRecord);
      await saveLocal(false, "Loaded local Vinyl Vault database.");
    } catch {
      $("#dataStatus").textContent = "No data loaded. Load Database or ZIP Backup.";
    }
  } else {
    const isDirty = await storedValue(dirtyKey, false);
    if (isDirty === true || isDirty === "true") {
      $("#dataStatus").textContent = "Unsaved local mobile changes loaded. Save the database or ZIP backup when ready.";
    } else if (storedCoverCount) {
      $("#dataStatus").textContent = `Loaded ${storedCoverCount} stored covers.`;
    }
  }
  renderAll();
  if (window.matchMedia("(min-width: 1024px) and (orientation: landscape)").matches) {
    newRecord();
  }
  resetFormatNavScrollState();
}

init();
