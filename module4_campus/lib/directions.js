'use strict';

function clean(value = '') {
  return String(value).replace(/[<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1000);
}

function cleanPlacePhrase(value = '') {
  return clean(String(value)
    .replace(/[?!.;,]+$/g, '')
    .replace(/^(?:the|a|an)\s+/i, '')
    .replace(/\s+(?:at|inside|within)\s+utar(?:\s+tunku\s+abdul\s+rahman)?(?:\s+.+)?$/i, '')
    .trim());
}

const KNOWN_PLACE_NAMES = [
  'M. Kandiah Faculty of Medicine and Health Sciences',
  'M. Kandiah Faculty of Medicine and Health Science',
  'Lee Kong Chian Faculty of Engineering and Science',
  'Teh Hong Piow Faculty of Business and Finance',
  'Faculty of Engineering and Green Technology',
  'Faculty of Accountancy and Management',
  'Faculty of Arts and Social Science',
  'Faculty of Information and Communication Technology',
  'Faculty of Chinese Studies',
  'Faculty of Creative Industries',
  'Faculty of Education',
  'Faculty of Science',
  'Centre for Foundation Studies',
  'Sports Complex & Running Routes',
  'Sports Complex', 'Sports Centre', 'Engineering Workshop',
  'Student Pavilion I', 'Student Pavilion', 'Gymnasium', 'Gym Room',
  'Library', 'Main Library', 'Library Block', 'Heritage Hall', 'Main Gate',
  'FICT', 'FEGT', 'FAM', 'FAS', 'FCS', 'FCI', 'FSC', 'FSc', 'FBF',
  'LKCFES', 'FMHS', 'MK FMHS', 'THP FBF', 'FED', 'FEd'
].sort((a, b) => b.length - a.length);

function startsWithKnownPlace(text) {
  const lower = text.toLowerCase();
  return KNOWN_PLACE_NAMES.find(name => {
    if (!lower.startsWith(name.toLowerCase())) return false;
    const next = text.slice(name.length, name.length + 1);
    return !next || /[\s,.;!?]/.test(next);
  }) || null;
}

function parseBetween(raw) {
  const match = raw.match(/\bbetween\s+(.+?)(?:[?.!,]|$)/i);
  if (!match) return null;
  const tail = match[1].trim();
  const knownOrigin = startsWithKnownPlace(tail);
  if (knownOrigin) {
    const remainder = tail.slice(knownOrigin.length).trim().replace(/^and\s+/i, '');
    if (remainder) return { from: cleanPlacePhrase(knownOrigin), to: cleanPlacePhrase(remainder) };
  }
  const split = tail.match(/^(.+?)\s+and\s+(.+)$/i);
  if (split) return { from: cleanPlacePhrase(split[1]), to: cleanPlacePhrase(split[2]) };
  return null;
}

function parseDirectionEntities(message, supplied = {}) {
  const raw = clean(message);
  let from = cleanPlacePhrase(supplied.from || '');
  let to = cleanPlacePhrase(supplied.to || supplied.facility || '');

  // Handle "between A and B" before generic patterns because faculty names
  // such as "Engineering and Green Technology" contain the word "and".
  if ((!from || !to) && /\bbetween\b/i.test(raw)) {
    const between = parseBetween(raw);
    if (between) {
      from = from || between.from;
      to = to || between.to;
    }
  }

  if (!from || !to) {
    const patterns = [
      // "From A, how can I get to B?" must be checked before plain from/to,
      // otherwise the word "to" in "get to" can be mistaken for the separator.
      { regex: /\bfrom\s+(.+?)[,;.]?\s+(?:how|can|could|please)\b.*?\b(?:get|go|walk|travel|reach)\s+(?:to\s+)?(.+?)(?:[?.!,]|$)/i, order: 'from-to' },
      { regex: /\bfrom\s+(.+?)\s+to\s+(.+?)(?:[?.!,]|$)/i, order: 'from-to' },
      { regex: /\b(?:get|go|walk|travel|navigate|move|reach)\s+(?:me\s+)?(?:to\s+)?(.+?)\s+from\s+(.+?)(?:[?.!,]|$)/i, order: 'to-from' },
      { regex: /\b(?:take|guide|lead|bring)\s+(?:me|us)\s+to\s+(.+?)\s+from\s+(.+?)(?:[?.!,]|$)/i, order: 'to-from' },
      { regex: /\b(?:i am at|i'm at|im at|currently at)\s+(.+?)[,;.]?\s+(?:and\s+)?(?:i\s+)?(?:want|need|would like)\s+to\s+(?:go|get|walk|travel|reach)(?:\s+to)?\s+(.+?)(?:[?.!,]|$)/i, order: 'from-to' },
      { regex: /\b(?:i am at|i'm at|im at|currently at)\s+(.+?)[,;.]?\s+(?:please\s+)?(?:take|guide|lead|bring)\s+(?:me|us)\s+to\s+(.+?)(?:[?.!,]|$)/i, order: 'from-to' },
      { regex: /\b(?:i am at|i'm at|im at|i am in|i'm in|currently at|starting at|starting from|at)\s+(.+?)[,;.]?\s+(?:how|can you|could you|please|and|what's|what is)\b.+?\b(?:to|reach)\s+(.+?)(?:[?.!,]|$)/i, order: 'from-to' },
      { regex: /\b(?:route|directions?|walking directions?)\s+(?:from\s+)?(.+?)\s+(?:to|and)\s+(.+?)(?:[?.!,]|$)/i, order: 'from-to' }
    ];
    for (const pattern of patterns) {
      const m = raw.match(pattern.regex);
      if (!m) continue;
      if (pattern.order === 'from-to') {
        from = from || cleanPlacePhrase(m[1]);
        to = to || cleanPlacePhrase(m[2]);
      } else {
        to = to || cleanPlacePhrase(m[1]);
        from = from || cleanPlacePhrase(m[2]);
      }
      break;
    }
  }

  if (!to) {
    const m = raw.match(/\b(?:directions?\s+to|route\s+to|navigate\s+to|how\s+(?:(?:do\s+i|can\s+i)\s+(?:get|go|walk|travel|reach)|to\s+(?:get|go|walk|travel|reach))(?:\s+to)?|take\s+me\s+to|guide\s+me\s+to)\s+(.+?)(?:[?.!,]|$)/i);
    if (m) to = cleanPlacePhrase(m[1]);
  }

  if (from && /^(?:my current location|current location|where i am|here|my location)$/i.test(from)) from = '';
  return { from: from || null, to: to || null };
}

function isDirectionsRequest(message) {
  const s = clean(message).toLowerCase();
  return /\b(directions?|route|navigate|how do i get|how can i get|how to get|how to go|how do i go|how can i go|how do i reach|how can i reach|can you take me|take me from|guide me from|walk to|walk from|walking route|take me to|guide me to|get to|go from|travel from|between|starting at|currently at|current location)\b/i.test(s);
}

function campusAddress(placeName, campus = 'Kampar', location = '') {
  const campusName = campus === 'Sungai Long' ? 'Sungai Long Campus' : 'Kampar Campus';
  const stateName = campus === 'Sungai Long' ? 'Selangor' : 'Perak';
  return [placeName, location, 'Universiti Tunku Abdul Rahman', campusName, stateName, 'Malaysia'].filter(Boolean).join(', ');
}

function googleDirectionsBetween(origin, destination, travelMode = 'walking') {
  const params = new URLSearchParams({ api: '1', destination, travelmode: travelMode });
  if (origin) params.set('origin', origin);
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

module.exports = { cleanPlacePhrase, parseDirectionEntities, isDirectionsRequest, campusAddress, googleDirectionsBetween };
