// Student Life browse page data (public/student-life.html).
// Read-only: one GET route that returns everything the page shows, straight from the campus_life_module tables.
// Like the chatbot, it never returns rent or fee amounts (price questions belong to Module 3).
// Registered in server.js with:  require('./lib/student-life')(app, pool);

const CAMPUSES = ['Kampar', 'Sungai Long'];
const { TOURS, tourSpotUrl } = require('./tour-spots');

module.exports = function registerStudentLife(app, pool) {
  app.get('/api/student-life', async (req, res) => {
    try {
      const [facilities] = await pool.query(
        `SELECT f.facilityID AS id, f.facilityName AS name, f.campus, f.category, f.description, f.location,
                f.openingHours AS hours, f.photoURL AS photo, f.virtualTourURL AS tour, f.mapURL AS map, f.sourceURL AS source,
                s.status AS state, s.updated_at AS stateUpdated
           FROM campus_facility f
           LEFT JOIN (SELECT x.facilityID, x.status, x.updated_at FROM facility_status x
                        JOIN (SELECT facilityID, MAX(updated_at) mx FROM facility_status GROUP BY facilityID) m
                          ON m.facilityID = x.facilityID AND m.mx = x.updated_at) s ON s.facilityID = f.facilityID
          ORDER BY f.campus, f.facilityID`);   // the IDs follow the module's own order (F01 Library first)

      const [rooms] = await pool.query(
        `SELECT a.accommodationID AS id, a.propertyName AS property, a.propertyType AS type, a.campus, a.area,
                a.roomType AS roomType, a.distanceFromCampus AS km, a.travelInfo AS travel, a.description,
                a.contactInfo AS contact, a.website, a.sourceURL AS source,
                GROUP_CONCAT(DISTINCT am.amenityName ORDER BY am.amenityName SEPARATOR '|') AS amenities
           FROM accommodation a
           LEFT JOIN accommodation_amenity aa ON aa.accommodationID = a.accommodationID
           LEFT JOIN amenity am ON am.amenityID = aa.amenityID
          GROUP BY a.accommodationID
          ORDER BY a.campus, a.distanceFromCampus, a.propertyName`);
      // one card per property: its room types and amenities together (no prices)
      const byProperty = new Map();
      for (const r of rooms) {
        const key = r.campus + '|' + r.property;
        if (!byProperty.has(key)) {
          byProperty.set(key, { property: r.property, type: r.type, campus: r.campus, area: r.area, km: r.km === null ? null : Number(r.km),
            travel: r.travel, description: r.description, contact: r.contact, website: r.website, source: r.source,
            roomTypes: [], amenities: [] });
        }
        const p = byProperty.get(key);
        if (r.roomType && !p.roomTypes.includes(r.roomType)) p.roomTypes.push(r.roomType);
        for (const a of String(r.amenities || '').split('|')) if (a && !p.amenities.includes(a)) p.amenities.push(a);
        if (!p.description && r.description) p.description = r.description;
      }
      const accommodation = [...byProperty.values()].map(p => ({ ...p, description: noPrice(p.description), travel: noPrice(p.travel) }));

      const [clubs] = await pool.query(
        `SELECT clubID AS id, clubName AS name, category, campus, description, contactInfo AS contact, sourceURL AS source
           FROM student_club ORDER BY campus, category, clubName`);
      const [events] = await pool.query(
        `SELECT eventID AS id, eventName AS name, DATE_FORMAT(eventDate, '%Y-%m-%d') AS start,
                DATE_FORMAT(endDate, '%Y-%m-%d') AS end, location, description, sourceURL AS source
           FROM campus_event ORDER BY eventDate`);
      const [contacts] = await pool.query(
        `SELECT contactID AS id, departmentName AS name, supportType AS type, email, phoneNo AS phone, location,
                officeHours AS hours, website, sourceURL AS source
           FROM support_contact ORDER BY supportType, departmentName`);
      const [faqs] = await pool.query(
        `SELECT faqID AS id, category, question, answer, sourceURL AS source FROM faq ORDER BY category, faqID`);

      const campuses = CAMPUSES.map(c => ({
        name: c,
        tour: TOURS[c],
        facilities: facilities.filter(f => f.campus === c).length,
        hostels: accommodation.filter(a => a.campus === c).length,
        clubs: clubs.filter(k => k.campus === c).length
      }));

      res.json({
        campuses,
        // "tour" opens the 360° tour at this facility's own spot; null when the tour has no spot for it
        facilities: facilities.map(f => ({ ...f, tour: tourSpotUrl(f.id, f.campus), description: noPrice(f.description) })),
        accommodation,
        clubs: clubs.map(k => ({ ...k, description: noPrice(k.description) })),
        events,
        contacts,
        faqs: faqs.map(q => ({ ...q, answer: noPrice(q.answer) }))
      });
    } catch (e) {
      res.status(503).json({ error: 'The campus database is not reachable: ' + e.message });
    }
  });
};

// Same rule as the chatbot: no RM amounts on this module's pages
function noPrice(text) {
  if (!text) return text;
  return String(text).replace(/\b(RM|MYR)\s?\d[\d,.]*(?:\s?[–-]\s?(?:RM|MYR)?\s?\d[\d,.]*)?(?:\s*(?:per month|\/month|per session|per year))?/gi,
    'price details available through Module 3');
}
