'use strict';
const { parseDirectionEntities, isDirectionsRequest } = require('./directions');

function normalizeRasaPrediction(parsed, message) {
  const intentName = String(parsed?.intent?.name || 'nlu_fallback');
  const confidence = Number(parsed?.intent?.confidence || 0);
  const entities = {};
  for (const entity of (Array.isArray(parsed?.entities) ? parsed.entities : [])) {
    if (entity.entity === 'from_place' && entity.value) entities.from = String(entity.value);
    if (entity.entity === 'to_place' && entity.value) entities.to = String(entity.value);
    if (entity.entity === 'campus' && entity.value) entities.campus = String(entity.value);
  }
  const routeSlots = parseDirectionEntities(message, entities);
  if (isDirectionsRequest(message) && routeSlots.to) {
    entities.from = entities.from || routeSlots.from || null;
    entities.to = entities.to || routeSlots.to || null;
    return { intent: 'directions', entities, confidence: Math.max(confidence, 0.65) };
  }
  if (intentName === 'directions') {
    entities.from = entities.from || routeSlots.from || null;
    entities.to = entities.to || routeSlots.to || null;
  }
  return { intent: intentName, entities, confidence: Number.isFinite(confidence) ? confidence : 0.5 };
}

module.exports = { normalizeRasaPrediction };
