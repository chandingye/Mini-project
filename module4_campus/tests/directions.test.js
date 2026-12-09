const test = require('node:test');
const assert = require('node:assert/strict');
const { parseDirectionEntities, isDirectionsRequest, googleDirectionsBetween, campusAddress } = require('../lib/directions');
const { normalizeRasaPrediction } = require('../lib/rasa');

test('parses destination-from-origin wording', () => {
  assert.deepEqual(parseDirectionEntities('How do I get to the Sports Complex from the Library?'), {from:'Library',to:'Sports Complex'});
});
test('parses origin-to-destination wording', () => {
  assert.deepEqual(parseDirectionEntities('Directions from Faculty of Science to Faculty of ICT'), {from:'Faculty of Science',to:'Faculty of ICT'});
});
test('parses a room-to-faculty request', () => {
  assert.deepEqual(parseDirectionEntities('Take me from Room C113 to Faculty of Engineering and Green Technology'), {from:'Room C113',to:'Faculty of Engineering and Green Technology'});
});
test('parses a generic starting location statement', () => {
  assert.deepEqual(parseDirectionEntities('I am at the Library. How can I reach the Faculty of Science?'), {from:'Library',to:'Faculty of Science'});
});
test('parses abbreviated faculty-to-faculty directions', () => {
  assert.deepEqual(parseDirectionEntities('Please navigate from FICT to FAM.'), {from:'FICT',to:'FAM'});
});
test('parses current-place statement with want to go wording', () => {
  assert.deepEqual(parseDirectionEntities("I'm at Faculty of Science and I want to go to Faculty of ICT"), {from:'Faculty of Science',to:'Faculty of ICT'});
});
test('parses origin-first conversational wording', () => {
  assert.deepEqual(parseDirectionEntities('From the Library, how can I get to the Sports Complex?'), {from:'Library',to:'Sports Complex'});
});
test('parses current-place statement with please take me wording', () => {
  assert.deepEqual(parseDirectionEntities('I am at the Library, please take me to the Gymnasium.'), {from:'Library',to:'Gymnasium'});
});
test('parses between wording when faculty name contains and', () => {
  assert.deepEqual(parseDirectionEntities('What is the route between Faculty of Engineering and Green Technology and the Library?'), {from:'Faculty of Engineering and Green Technology',to:'Library'});
});
test('parses between two abbreviated faculties', () => {
  assert.deepEqual(parseDirectionEntities('Show me the route between FICT and FAM'), {from:'FICT',to:'FAM'});
});
test('parses full faculty names containing and', () => {
  assert.deepEqual(parseDirectionEntities('Directions from Faculty of Accountancy and Management to Faculty of Arts and Social Science'), {from:'Faculty of Accountancy and Management',to:'Faculty of Arts and Social Science'});
});
test('parses destination-only request', () => {
  assert.deepEqual(parseDirectionEntities('How do I get to Gymnasium?'), {from:null,to:'Gymnasium'});
});
test('uses device location when user explicitly says current location', () => {
  assert.deepEqual(parseDirectionEntities('How do I get from my current location to the Gymnasium?'), {from:null,to:'Gymnasium'});
});
test('detects directions requests for rule fallback', () => {
  assert.equal(isDirectionsRequest('How do I get to the Sports Complex from the Library?'), true);
  assert.equal(isDirectionsRequest('Tell me about the Library'), false);
});
test('Google Maps URL contains both origin and destination', () => {
  const url = new URL(googleDirectionsBetween('Library, UTAR Kampar Campus, Malaysia','Faculty of Science, UTAR Kampar Campus, Malaysia'));
  assert.equal(url.hostname, 'www.google.com');
  assert.equal(url.searchParams.get('api'), '1');
  assert.equal(url.searchParams.get('origin'), 'Library, UTAR Kampar Campus, Malaysia');
  assert.equal(url.searchParams.get('destination'), 'Faculty of Science, UTAR Kampar Campus, Malaysia');
  assert.equal(url.searchParams.get('travelmode'), 'walking');
});
test('Google Maps cross-campus route supports driving mode', () => {
  const url = new URL(googleDirectionsBetween('FICT, UTAR Kampar Campus, Malaysia','FAM, UTAR Sungai Long Campus, Malaysia','driving'));
  assert.equal(url.searchParams.get('origin'), 'FICT, UTAR Kampar Campus, Malaysia');
  assert.equal(url.searchParams.get('destination'), 'FAM, UTAR Sungai Long Campus, Malaysia');
  assert.equal(url.searchParams.get('travelmode'), 'driving');
});
test('Google Maps destination-only route leaves origin for device location', () => {
  const url = new URL(googleDirectionsBetween(null, 'Gymnasium, UTAR Kampar Campus, Malaysia'));
  assert.equal(url.searchParams.get('origin'), null);
  assert.equal(url.searchParams.get('destination'), 'Gymnasium, UTAR Kampar Campus, Malaysia');
});
test('campus address includes the correct campus and country', () => {
  assert.match(campusAddress('Faculty of Science','Kampar'), /Kampar Campus, Perak, Malaysia/);
  assert.match(campusAddress('Faculty of Science','Sungai Long'), /Sungai Long Campus, Selangor, Malaysia/);
});

test('maps Rasa origin and destination entities into a two-place route', () => {
  const result = normalizeRasaPrediction({
    intent: { name: 'directions', confidence: 0.96 },
    entities: [
      { entity: 'from_place', value: 'Library' },
      { entity: 'to_place', value: 'Sports Complex' }
    ]
  }, 'How do I get to the Sports Complex from the Library?');
  assert.equal(result.intent, 'directions');
  assert.equal(result.entities.from, 'Library');
  assert.equal(result.entities.to, 'Sports Complex');
});

test('Rasa route prediction keeps faculty-to-faculty endpoints in the correct order', () => {
  const result = normalizeRasaPrediction({
    intent: { name: 'directions', confidence: 0.91 },
    entities: [
      { entity: 'from_place', value: 'Faculty of Science' },
      { entity: 'to_place', value: 'Faculty of Information and Communication Technology' }
    ]
  }, 'Directions from Faculty of Science to Faculty of ICT.');
  assert.equal(result.entities.from, 'Faculty of Science');
  assert.equal(result.entities.to, 'Faculty of Information and Communication Technology');
});

// More ways students ask for a route (added after the demo tests)
const MORE = [
  ['give me some direction of Block c', null, 'Block c'],
  ['directions for the library', null, 'library'],
  ['show me the way to Block C', null, 'Block C'],
  ['I want to go to the library from FICT', 'FICT', 'library'],
  ['walk me to the cafeteria', null, 'cafeteria'],
  ['how far is block C from the library', 'library', 'block C'],
  ['Block C how to go', null, 'Block C'],
  ['library to block c route', 'library', 'block c'],
  ['from block a go to block b', 'block a', 'block b'],
  ['route to Block C from main gate', 'main gate', 'Block C'],
  ['directions to FICT from my current location', null, 'FICT'],
  ['where is Block C and how do I get there', null, 'Block C'],
  ['take me to block e please', null, 'block e']
];
for (const [q, from, to] of MORE) {
  test(`parses "${q}"`, () => {
    assert.deepEqual(parseDirectionEntities(q), { from, to });
    assert.equal(isDirectionsRequest(q), true);
  });
}
test('a pronoun is not a destination (the server looks back in the chat)', () => {
  assert.deepEqual(parseDirectionEntities('how do I get there?'), { from: null, to: null });
});
