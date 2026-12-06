'use strict';
// Name matching for facilities and accommodation.
// The chatbot used to recognise only a handful of facility names, so questions such as
// "Is the KA Block open now?" or "Tell me about WeStay Coliving" fell back to the Library
// card or to "I'm not completely sure what you mean". This module builds an index of every
// facility and accommodation property in the database (plus common short names) and finds
// the ones a message names, so the chat route can answer with the right records.

const INDEX_TTL_MS = 5 * 60 * 1000;

// Extra names people use for each facility, keyed by facilityID. The official name from the
// database is always included automatically, so only add short forms and alternatives here.
const FACILITY_ALIASES = {
  F01: ['library', 'main library', 'utar library', 'kampar library'],
  F02: ['learning complex', 'learning complex 1', 'learning complex one'],
  F03: ['lecture complex', 'lecture complex 1', 'lecture complex one'],
  F04: ['dewan', 'dewan tun ling liong sik', 'dewan tun dr ling liong sik'],
  F05: ['fsc', 'faculty of science', 'science faculty'],
  F06: ['fict', 'faculty of ict', 'ict faculty', 'faculty of information and communication technology', 'ipsr labs', 'ipsr'],
  F07: ['fegt', 'faculty of engineering', 'engineering faculty', 'faculty of engineering and green technology'],
  F08: ['engineering workshop', 'workshop'],
  F09: ['fbf', 'thp fbf', 'faculty of business', 'faculty of business and finance', 'teh hong piow faculty of business and finance'],
  F10: ['fas', 'faculty of arts', 'faculty of arts and social science', 'faculty of arts and social sciences'],
  F11: ['student pavilion 1', 'student pavilion one'],
  F12: ['centre for healthy minds', 'center for healthy minds', 'healthy minds', 'wellbeing centre', 'counselling centre', 'counseling centre'],
  F13: ['heritage hall'],
  F14: ['administration block', 'admin block', 'university administration'],
  F15: ['gym', 'gymnasium', 'gym room'],
  F16: ['sports complex', 'sport complex', 'running track', 'running routes', 'jogging track'],
  F17: ['cafeteria', 'cafeterias', 'canteen', 'canteens', 'food outlets', 'food court'],
  F18: ['student pavilion 2', 'student pavilion two'],
  F19: ['bird sanctuary'],
  F20: ['utar gallery', 'gallery'],
  F21: ['bronze sculptures', 'bronze sculpture'],
  F22: ['ka block', 'block ka'],
  F23: ['kb block', 'block kb'],
  F24: ['library', 'mary kuok library', 'mary kuok pick hoo library', 'sungai long library', 'sg long library'],
  F25: ['gym', 'gymnasium', 'sport facilities', 'sports facilities'],
  F27: ['multipurpose hall', 'multi purpose hall'],
  F28: ['centre for healthy minds', 'center for healthy minds', 'healthy minds', 'wellbeing centre', 'counselling centre', 'counseling centre'],
  F29: ['cafeteria', 'canteen', 'ka block cafeteria'],
  F30: ['locker', 'lockers', 'locker rental'],
  F31: ['bus', 'shuttle bus', 'campus shuttle', 'shuttle'],
  F32: ['mawang', 'mawang cafe'],
  F33: ['19 refreshment corner', 'refreshment corner', 'mini market', 'minimarket'],
  F34: ['push cart'],
  F35: ['uncle mwt', 'mwt kiosk'],
  F36: ['estore', 'e store', 'utar estore'],
  F37: ['ecdc', 'e commerce delivery centre', 'ecommerce delivery centre', 'delivery centre', 'parcel collection'],
  F38: ['student activity centre', 'student activity center'],
  F39: ['bamboo pavilion'],
  F40: ['animal farm', 'agriculture park'],
  F41: ['aquaculture', 'aquaculture facility', 'agriculture park'],
  F42: ['greenhouse', 'green house', 'agriculture park'],
  F43: ['institute of chinese studies', 'ics'],
  F44: ['bus', 'campus bus', 'kampar bus'],
  F45: ['buggy', 'buggy shuttle', 'buggy service']
};

// Shortened property names that are too generic to use on their own.
const BLOCKED_SHORT_NAMES = new Set(['sungai long', 'kampar', 'landmark', 'good view', 'residence', 'condo', 'garden park']);
const PROPERTY_SUFFIX = /\s+(?:condominium|condo|residence|residences|hostel|coliving|apartment|apartments)$/;

function normName(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/&/g, ' and ')
    .replace(/@/g, ' at ')
    .replace(/[–—-]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

function detectCampus(text = '') {
  const s = ` ${normName(text)} `;
  if (/ (sungai long|sg long|sglong) /.test(s)) return 'Sungai Long';
  if (/ kampar /.test(s)) return 'Kampar';
  return null;
}

function makeEntry(kind, id, record, campus, phrase) {
  const norm = normName(phrase);
  if (!norm) return null;
  return { kind, id, record, campus, phrase: norm, regex: new RegExp(`(?:^| )${escapeRegex(norm)}(?= |$)`) };
}

function buildEntries(facilities = [], accommodation = [], clubs = [], events = [], contacts = []) {
  const entries = [];
  const seen = new Set();
  const add = entry => {
    if (!entry) return;
    const key = `${entry.kind}|${entry.id}|${entry.phrase}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push(entry);
  };
  for (const f of facilities) {
    const id = String(f.facilityID);
    add(makeEntry('facility', id, f, f.campus, f.facilityName));
    for (const alias of FACILITY_ALIASES[id] || []) add(makeEntry('facility', id, f, f.campus, alias));
  }
  const properties = new Map();
  for (const a of accommodation) {
    const name = a.propertyName || a.accommodationName;
    if (!name) continue;
    const key = `${a.campus}|${name}`;
    if (!properties.has(key)) properties.set(key, { propertyName: name, campus: a.campus, rows: [] });
    properties.get(key).rows.push(a);
  }
  for (const p of properties.values()) {
    const id = `${p.campus}|${p.propertyName}`;
    const full = normName(p.propertyName);
    const noBrackets = normName(String(p.propertyName).replace(/\([^)]*\)/g, ' '));
    const noSuffix = noBrackets.replace(PROPERTY_SUFFIX, '');
    add(makeEntry('accommodation', id, p, p.campus, full));
    add(makeEntry('accommodation', id, p, p.campus, noBrackets));
    if (noSuffix !== noBrackets && noSuffix.length >= 5 && !BLOCKED_SHORT_NAMES.has(noSuffix)) add(makeEntry('accommodation', id, p, p.campus, noSuffix));
    // First two words, so "Evergreen Park" finds all three Evergreen Park condos.
    const firstTwo = noBrackets.split(' ').slice(0, 2).join(' ');
    if (firstTwo !== noBrackets && firstTwo.length >= 8 && !BLOCKED_SHORT_NAMES.has(firstTwo)) add(makeEntry('accommodation', id, p, p.campus, firstTwo));
  }
  // Clubs: full name, and the name without the part in brackets ("Toastmasters Club (Drama and Public Speaking Society)").
  for (const c of clubs) {
    const id = String(c.clubID);
    add(makeEntry('club', id, c, c.campus, c.clubName));
    const short = String(c.clubName).replace(/\([^)]*\)/g, ' ');
    if (normName(short).length >= 6) add(makeEntry('club', id, c, c.campus, short));
  }
  // Events: full name, and the part before " – " ("Sports Team Tryout – October 2026 trimester").
  for (const e of events) {
    const id = String(e.eventID);
    add(makeEntry('event', id, e, e.campus || null, e.eventName));
    const head = String(e.eventName).split(/\s+[–—-]\s+/)[0].replace(/\([^)]*\)/g, ' ');
    if (normName(head).split(' ').length >= 2) add(makeEntry('event', id, e, e.campus || null, head));
  }
  // Contacts: full name, and the name without brackets or ", Kampar" / ", Sungai Long" / "– 24h line" endings.
  for (const c of contacts) {
    const id = String(c.contactID);
    const campus = /sungai long/i.test(c.departmentName) ? 'Sungai Long' : /kampar/i.test(c.departmentName) ? 'Kampar' : null;
    add(makeEntry('contact', id, c, campus, c.departmentName));
    const short = String(c.departmentName).replace(/\([^)]*\)/g, ' ').split(/\s+[–—-]\s+|,/)[0];
    if (normName(short).split(' ').length >= 2) add(makeEntry('contact', id, c, campus, short));
    const abbr = (String(c.departmentName).match(/\(([A-Z]{2,5})\)/) || [])[1];
    if (abbr) add(makeEntry('contact', id, c, campus, abbr));
  }
  return entries;
}

// Find the facilities/properties a message names. Longer names win over names they contain
// ("Mary KUOK Pick Hoo Library" beats "library"). When the same name exists at both campuses
// and the message does not say which campus, both are returned (Kampar first).
function findNamed(message, entries, { kinds = ['facility', 'accommodation', 'club', 'event', 'contact'] } = {}) {
  const text = normName(message);
  if (!text) return null;
  const hits = [];
  for (const e of entries) {
    if (!kinds.includes(e.kind)) continue;
    const m = e.regex.exec(text);
    if (!m) continue;
    const start = m.index + (m[0].startsWith(' ') ? 1 : 0);
    hits.push({ ...e, start, end: start + e.phrase.length, length: e.phrase.length });
  }
  if (!hits.length) return null;
  hits.sort((a, b) => b.length - a.length);
  const kept = [];
  for (const h of hits) {
    const inside = kept.some(k => h.start >= k.start && h.end <= k.end && h.length < k.length);
    if (!inside) kept.push(h);
  }
  // Mask the matched names before looking for a campus, because names such as
  // "Uncle MWT @ Sg Long Kiosk" or "Kampar Putra" contain campus words themselves.
  let masked = ` ${text} `;
  for (const k of kept) masked = masked.replace(` ${k.phrase} `, ' ');
  const campus = detectCampus(masked);
  let picked = kept;
  if (campus) picked = picked.filter(k => !k.campus || k.campus === campus);
  if (!picked.length) return null;
  // Keep only the longest match (and equally long matches), then one entry per record.
  const best = Math.max(...picked.map(k => k.length));
  const top = picked.filter(k => k.length === best);
  const byId = new Map();
  for (const k of top) if (!byId.has(`${k.kind}|${k.id}`)) byId.set(`${k.kind}|${k.id}`, k);
  const items = [...byId.values()].sort((a, b) => (a.campus === b.campus ? String(a.id).localeCompare(String(b.id)) : a.campus === 'Kampar' ? -1 : 1));
  const kind = items[0].kind;
  const sameKind = items.filter(i => i.kind === kind);
  return {
    kind,
    items: sameKind.slice(0, 3),
    campusGiven: campus,
    ambiguousCampus: !campus && new Set(sameKind.map(i => i.campus).filter(Boolean)).size > 1,
    maskedMessage: masked.trim(),
    phrase: sameKind[0].phrase
  };
}

function createNameIndex(pool) {
  let cache = { at: 0, entries: [] };
  let loading = null;
  async function load() {
    const [facilities] = await pool.query('SELECT * FROM campus_facility ORDER BY facilityID');
    const [accommodation] = await pool.query(`SELECT a.accommodationID,a.accommodationName,a.propertyName,a.propertyType,a.campus,a.area,a.roomType,a.distanceFromCampus,a.travelInfo,a.description,a.contactInfo,a.website,a.sourceURL,a.verifiedAt,GROUP_CONCAT(am.amenityName ORDER BY am.amenityName SEPARATOR ', ') amenities FROM accommodation a LEFT JOIN accommodation_amenity aa ON aa.accommodationID=a.accommodationID LEFT JOIN amenity am ON am.amenityID=aa.amenityID GROUP BY a.accommodationID ORDER BY a.accommodationID`);
    const [clubs] = await pool.query('SELECT * FROM student_club ORDER BY clubID');
    const [events] = await pool.query('SELECT * FROM campus_event ORDER BY eventID');
    const [contacts] = await pool.query('SELECT * FROM support_contact ORDER BY contactID');
    return buildEntries(facilities, accommodation, clubs, events, contacts);
  }
  async function entries() {
    if (Date.now() - cache.at < INDEX_TTL_MS && cache.entries.length) return cache.entries;
    if (!loading) {
      loading = load()
        .then(list => { cache = { at: Date.now(), entries: list }; return list; })
        .catch(err => { console.warn('[name index]', err.message); return cache.entries; })
        .finally(() => { loading = null; });
    }
    return loading;
  }
  return {
    async find(message, options) { return findNamed(message, await entries(), options); },
    clear() { cache = { at: 0, entries: [] }; }
  };
}

module.exports = { normName, detectCampus, buildEntries, findNamed, createNameIndex, FACILITY_ALIASES };
