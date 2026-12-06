'use strict';
const { parseDirectionEntities, isDirectionsRequest } = require('./directions');

const GENERIC_WORDS = new Set(['of', 'and', 'the', 'a', 'an', 'at', 'in', 'to', 'utar', 'campus']);
function words(value = '') {
  return String(value).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w && !GENERIC_WORDS.has(w));
}
// True when a Rasa entity names the same place as what the student typed, e.g. typed "Faculty of ICT"
// and Rasa returned "Faculty of Information and Communication Technology". Every typed word must be
// a word of the entity or an abbreviation of its words.
function samePlace(typed, entity) {
  const typedWords = words(typed);
  const entityWords = words(entity);
  if (!typedWords.length || !entityWords.length) return false;
  const known = new Set(entityWords);
  for (let i = 0; i < entityWords.length; i++) {
    for (let j = i + 2; j <= entityWords.length; j++) known.add(entityWords.slice(i, j).map(w => w[0]).join(''));
  }
  return typedWords.every(w => known.has(w));
}
// What the student typed decides the route; a Rasa entity is used only when the sentence gave no
// place for that slot, or when it is just a fuller name for the same place. (Before this, a Rasa
// entity could replace the starting point the student typed with a different place.)
function pickPlace(typed, entity, message) {
  if (typed && /^(?:there|here|it|that|this|that place|this place)$/i.test(typed.trim())) typed = null;
  // With no place typed for this slot, use the entity only if its words are really in the sentence.
  if (!typed) {
    const entityWords = words(entity);
    return entity && entityWords.length && entityWords.every(w => words(message).includes(w)) ? entity : null;
  }
  if (!entity) return typed;
  return samePlace(typed, entity) ? entity : typed;
}

function normalizeRasaPrediction(parsed, message) {
  const intentName = String(parsed?.intent?.name || 'nlu_fallback');
  const confidence = Number(parsed?.intent?.confidence || 0);
  const entities = {};
  for (const entity of (Array.isArray(parsed?.entities) ? parsed.entities : [])) {
    if (entity.entity === 'from_place' && entity.value) entities.from = String(entity.value);
    if (entity.entity === 'to_place' && entity.value) entities.to = String(entity.value);
    if (entity.entity === 'campus' && entity.value) entities.campus = String(entity.value);
  }
  const routeSlots = parseDirectionEntities(message);
  if (isDirectionsRequest(message) && (routeSlots.to || entities.to)) {
    entities.from = pickPlace(routeSlots.from, entities.from, message);
    entities.to = pickPlace(routeSlots.to, entities.to, message);
    return { intent: 'directions', entities, confidence: Math.max(confidence, 0.65) };
  }
  if (intentName === 'directions') {
    entities.from = pickPlace(routeSlots.from, entities.from, message);
    entities.to = pickPlace(routeSlots.to, entities.to, message);
  }
  return { intent: intentName, entities, confidence: Number.isFinite(confidence) ? confidence : 0.5 };
}

module.exports = { normalizeRasaPrediction, samePlace };
