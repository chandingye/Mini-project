'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { buildEntries, findNamed } = require('../lib/name-match');
const { normalizeRasaPrediction } = require('../lib/rasa');

const facilities = [
  { facilityID: 'F01', facilityName: 'Library', campus: 'Kampar' },
  { facilityID: 'F11', facilityName: 'Student Pavilion I', campus: 'Kampar' },
  { facilityID: 'F12', facilityName: 'Centre for Healthy Minds and Wellbeing', campus: 'Kampar' },
  { facilityID: 'F15', facilityName: 'Gymnasium', campus: 'Kampar' },
  { facilityID: 'F18', facilityName: 'Student Pavilion II', campus: 'Kampar' },
  { facilityID: 'F22', facilityName: 'KA Block', campus: 'Sungai Long' },
  { facilityID: 'F24', facilityName: 'Mary KUOK Pick Hoo Library', campus: 'Sungai Long' },
  { facilityID: 'F25', facilityName: 'Sport Facilities & Gym', campus: 'Sungai Long' },
  { facilityID: 'F28', facilityName: 'Centre for Healthy Minds & Wellbeing', campus: 'Sungai Long' },
  { facilityID: 'F29', facilityName: 'Cafeteria (KA Block)', campus: 'Sungai Long' },
  { facilityID: 'F30', facilityName: 'Locker Rental', campus: 'Sungai Long' },
  { facilityID: 'F35', facilityName: 'Uncle MWT @ Sg Long Kiosk', campus: 'Sungai Long' }
];
const accommodation = [
  { accommodationID: 'A01', propertyName: 'WeStay Coliving', campus: 'Kampar' },
  { accommodationID: 'A02', propertyName: 'Danish House (Westlake Homes)', campus: 'Kampar' },
  { accommodationID: 'A03', propertyName: 'Kampar Putra', campus: 'Kampar' },
  { accommodationID: 'A04', propertyName: 'Evergreen Park Cypress Condo', campus: 'Sungai Long' },
  { accommodationID: 'A05', propertyName: 'Evergreen Park Scotpine Condo', campus: 'Sungai Long' }
];
const entries = buildEntries(facilities, accommodation);
const ids = found => found ? found.items.map(i => i.id) : [];

test('finds a facility by its full name', () => {
  assert.deepEqual(ids(findNamed('Is the KA Block open now?', entries)), ['F22']);
  assert.deepEqual(ids(findNamed('Where is the Uncle MWT @ Sg Long Kiosk?', entries)), ['F35']);
});

test('a longer name wins over a name it contains', () => {
  assert.deepEqual(ids(findNamed('Is the Mary KUOK Pick Hoo Library open?', entries)), ['F24']);
  assert.deepEqual(ids(findNamed('Is the Cafeteria (KA Block) open?', entries)), ['F29']);
  assert.deepEqual(ids(findNamed('Where is Student Pavilion II?', entries)), ['F18']);
  assert.deepEqual(ids(findNamed('Where is Student Pavilion I?', entries)), ['F11']);
});

test('a name used at both campuses returns both unless the campus is given', () => {
  const both = findNamed('Is the gym open now?', entries);
  assert.deepEqual(ids(both), ['F15', 'F25']);
  assert.equal(both.ambiguousCampus, true);
  assert.deepEqual(ids(findNamed('Is the gym at Sungai Long campus open?', entries)), ['F25']);
  assert.deepEqual(ids(findNamed('Is the Centre for Healthy Minds & Wellbeing at Kampar campus open?', entries)), ['F12']);
});

test('campus words inside a name are not read as the campus', () => {
  assert.deepEqual(ids(findNamed('Tell me about Kampar Putra', entries)), ['Kampar|Kampar Putra']);
  assert.deepEqual(ids(findNamed('Uncle MWT @ Sg Long Kiosk at Sungai Long campus', entries)), ['F35']);
});

test('finds accommodation by full or short name', () => {
  assert.deepEqual(ids(findNamed('Tell me about WeStay Coliving', entries)), ['Kampar|WeStay Coliving']);
  assert.deepEqual(ids(findNamed('Tell me about Danish House', entries)), ['Kampar|Danish House (Westlake Homes)']);
  assert.equal(findNamed('Tell me about Evergreen Park', entries).items.length, 2);
});

test('the masked message keeps the rest of the question', () => {
  assert.equal(findNamed('How much is the Locker Rental?', entries).maskedMessage, 'how much is the');
});

test('no match for unrelated text', () => {
  assert.equal(findNamed('blah blah', entries), null);
});

test('a Rasa entity does not replace the starting point the student typed', () => {
  const result = normalizeRasaPrediction({
    intent: { name: 'directions', confidence: 0.9 },
    entities: [{ entity: 'from_place', value: 'Main Gate' }, { entity: 'to_place', value: 'Block N' }]
  }, 'How do I get from Block G to Block N?');
  assert.equal(result.entities.from, 'Block G');
  assert.equal(result.entities.to, 'Block N');
});

test('a Rasa entity that is not in the sentence is ignored', () => {
  const result = normalizeRasaPrediction({
    intent: { name: 'directions', confidence: 0.9 },
    entities: [{ entity: 'from_place', value: 'Library' }, { entity: 'to_place', value: 'Gymnasium' }]
  }, 'Take me to the gym');
  assert.equal(result.entities.from, null);
  assert.equal(result.entities.to, 'gym');
});

test('a Rasa entity made only of filler words such as "the" is ignored', () => {
  const result = normalizeRasaPrediction({
    intent: { name: 'directions', confidence: 0.9 },
    entities: [{ entity: 'from_place', value: 'the' }, { entity: 'to_place', value: 'Heritage Hall' }]
  }, 'How do I get to the Heritage Hall?');
  assert.equal(result.entities.from, null);
  assert.equal(result.entities.to, 'Heritage Hall');
});
