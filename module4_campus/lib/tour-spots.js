'use strict';
// Which spot in UTAR's official 360° virtual tours shows each facility.
// The link opens the tour straight at that spot (3DVista "#media-name=" deep link).
// Facilities that the tours do not cover are left out, so no "Virtual tour" button is shown for them.
// Labels must match the spot names in the tours exactly.

const TOURS = {
  Kampar: 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/',
  'Sungai Long': 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/'
};

const SPOTS = {
  // Kampar
  F01: 'Main Library',
  F04: 'Dewan Tun Dr. Ling Liong Sik - 1',
  F05: 'Faculty of Science',
  F06: 'Faculty of Information and Communication Technology',
  F07: 'Faculty of Engineering and Green Technology',
  F09: 'Faculty of Business and Finance',
  F10: 'Faculty of Arts and Social Science',
  F11: 'Student Pavillion',
  F15: 'Gymnasium',
  F16: 'Sport Complex',
  F19: 'Bird Sanctuary',
  F20: 'UTAR Gallery - 1',
  F21: 'The Bronze Sculpture',
  F39: 'Bamboo Pavilion',
  F40: 'Agriculture Park (Animal Farm)',
  F41: 'Agriculture Park (Aquaculture Facility)',
  F42: 'Agriculture Park (Greenhouse)',
  F43: 'Institute of Chinese Study - 1',
  // Sungai Long
  F22: 'KA North Lobby',
  F23: 'KB Lobby',
  F24: 'Mary KUOK Pick Hoo Library-Spot 1',
  F25: 'Sport Facilities and Gym-Spot 1',
  F27: 'Multipurpose Hall',
  F29: 'Cafeteria-Spot 1',
  F38: 'Student Activity Centre'
};

// Returns the deep link for a facility, or null when the tours have no spot for it.
function tourSpotUrl(facilityID, campus) {
  const label = SPOTS[String(facilityID)];
  const base = TOURS[campus];
  return label && base ? `${base}#media-name=${encodeURIComponent(label)}` : null;
}

module.exports = { TOURS, SPOTS, tourSpotUrl };
