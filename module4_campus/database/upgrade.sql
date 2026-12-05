-- Run schema.sql first. This upgrade adds operational status, room lookup,
-- verified campus wayfinding and conversation logging to campus_life_module.
USE campus_life_module;

CREATE TABLE IF NOT EXISTS facility_status (
  status_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  facilityID VARCHAR(10) NOT NULL,
  status ENUM('OPEN','CLOSED','MAINTENANCE','UNKNOWN') NOT NULL,
  remarks VARCHAR(500) NULL,
  sourceRef VARCHAR(255) NULL,
  verifiedAt DATETIME NULL,
  updated_by VARCHAR(120) NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_status_latest (facilityID, updated_at),
  CONSTRAINT fk_status_facility FOREIGN KEY (facilityID)
    REFERENCES campus_facility(facilityID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Add source-verification metadata to the original Module 4 tables.
ALTER TABLE campus_facility ADD COLUMN verifiedAt DATETIME NULL;
ALTER TABLE accommodation ADD COLUMN verifiedAt DATETIME NULL;
ALTER TABLE student_club ADD COLUMN verifiedAt DATETIME NULL;
ALTER TABLE campus_event
  ADD COLUMN clubID VARCHAR(10) NULL,
  ADD COLUMN organiser VARCHAR(150) NULL,
  ADD COLUMN registrationURL VARCHAR(255) NULL,
  ADD COLUMN photoURL VARCHAR(255) NULL,
  ADD COLUMN verifiedAt DATETIME NULL,
  ADD INDEX idx_event_date (eventDate),
  ADD INDEX idx_event_club (clubID),
  ADD CONSTRAINT fk_event_club FOREIGN KEY (clubID)
    REFERENCES student_club(clubID) ON DELETE SET NULL;
ALTER TABLE faq ADD COLUMN approvedBy VARCHAR(120) NULL, ADD COLUMN verifiedAt DATETIME NULL;
ALTER TABLE support_contact ADD COLUMN escalationCategory VARCHAR(80) NULL, ADD COLUMN verifiedAt DATETIME NULL;

-- Verified searchable features used by the weighted facility-ranking algorithm.
CREATE TABLE IF NOT EXISTS facility_attribute (
  facilityID VARCHAR(10) NOT NULL,
  attribute_name VARCHAR(80) NOT NULL,
  source_note VARCHAR(300) NULL,
  verifiedAt DATETIME NULL,
  PRIMARY KEY (facilityID, attribute_name),
  CONSTRAINT fk_attribute_facility FOREIGN KEY (facilityID)
    REFERENCES campus_facility(facilityID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed only features explicitly described in the supplied facility records.
INSERT IGNORE INTO facility_attribute(facilityID,attribute_name,source_note) VALUES
('F01','discussion_rooms','Bookable discussion rooms in supplied Library description'),
('F01','reading_corner','Reading Corner in supplied Library description'),
('F01','student_computers','Student computers with internet access'),
('F01','wifi','Full Wi-Fi coverage'),
('F01','printing','Printing and photocopying'),
('F01','lockers','Free day-use lockers'),
('F02','tutorial_rooms','Tutorial rooms B001-B214'),
('F02','lecture_rooms','Lecture rooms B001-B214'),
('F05','laboratories','Science teaching laboratories D001-D220'),
('F05','lecture_theatres','Lecture theatres DDK1-DDK5'),
('F06','laboratory','IPSR lab listed in the supplied description'),
('F11','student_services','Student services hub'),
('F15','gym','Gym room with fitness equipment'),
('F15','air_conditioned','Air-conditioned gym room'),
('F15','aerobic_dance','Aerobic/dance room'),
('F16','badminton','Badminton listed in sports facility description'),
('F16','basketball','Basketball listed in sports facility description'),
('F16','volleyball','Volleyball listed in sports facility description'),
('F16','table_tennis','Table tennis listed in sports facility description'),
('F16','track_field','Track and field listed in sports facility description'),
('F17','food','Cafeterias and food outlets'),
('F17','vending_machines','Cashless vending machines listed in description');

-- Room data are connected to their parent faculty/building record.
-- Ranges are retained as ranges; they are not expanded into unverified room records.
CREATE TABLE IF NOT EXISTS campus_room (
  room_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  facilityID VARCHAR(10) NOT NULL,
  room_label VARCHAR(80) NOT NULL,
  room_kind VARCHAR(80) NULL,
  is_range TINYINT(1) NOT NULL DEFAULT 0,
  details VARCHAR(500) NULL,
  sourceURL VARCHAR(255) NULL,
  verifiedAt DATETIME NULL,
  UNIQUE KEY uq_room_facility_label (facilityID, room_label),
  CONSTRAINT fk_room_facility FOREIGN KEY (facilityID)
    REFERENCES campus_facility(facilityID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed only room references explicitly present in the supplied campus data.
INSERT IGNORE INTO campus_room(facilityID,room_label,room_kind,is_range,details,sourceURL)
SELECT 'F02','B001-B214','Tutorial and lecture rooms',1,'Room range stated in the Learning Complex I description.',sourceURL FROM campus_facility WHERE facilityID='F02';
INSERT IGNORE INTO campus_room(facilityID,room_label,room_kind,is_range,details,sourceURL)
SELECT 'F05','D001-D220','Science teaching laboratories',1,'Laboratory range stated in the Faculty of Science description.',sourceURL FROM campus_facility WHERE facilityID='F05';
INSERT IGNORE INTO campus_room(facilityID,room_label,room_kind,is_range,details,sourceURL)
SELECT 'F11','C113','Department of Student Affairs office',0,'Room number stated in the Student Pavilion I description.',sourceURL FROM campus_facility WHERE facilityID='F11';
INSERT IGNORE INTO campus_room(facilityID,room_label,room_kind,is_range,details,sourceURL)
SELECT 'F15','C108','Gym room',0,'Room number stated in the Gymnasium description.',sourceURL FROM campus_facility WHERE facilityID='F15';

-- Faculty/unit directory derived from Module 3's programmes.category and campus only.
-- No programme names, tuition, fixed fees, scholarships or fee notes are imported.
CREATE TABLE IF NOT EXISTS module3_faculty_directory (
  unit_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  unit_name VARCHAR(180) NOT NULL,
  campus VARCHAR(30) NOT NULL,
  unit_type ENUM('FACULTY','ACADEMIC_CENTRE') NOT NULL DEFAULT 'FACULTY',
  facilityID VARCHAR(10) NULL,
  location_status ENUM('MAPPED','NOT_MAPPED') NOT NULL DEFAULT 'NOT_MAPPED',
  source_note VARCHAR(300) NULL,
  verifiedAt DATETIME NULL,
  UNIQUE KEY uq_module3_unit_campus (unit_name,campus),
  CONSTRAINT fk_module3_unit_facility FOREIGN KEY (facilityID)
    REFERENCES campus_facility(facilityID) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Faculty names/campus values are loaded by database/module3_faculty_extract.sql.

-- Additional room references explicitly present in supplied campus descriptions.
INSERT IGNORE INTO campus_room(facilityID,room_label,room_kind,is_range,details,sourceURL)
SELECT 'F22','KG01-KG03','Lecture theatres',1,'Lecture theatre range stated in the KA Block description.',sourceURL FROM campus_facility WHERE facilityID='F22';
INSERT IGNORE INTO campus_room(facilityID,room_label,room_kind,is_range,details,sourceURL)
SELECT 'F31','KB512','Department of General Services office',0,'Room number stated in the Campus Shuttle Bus description.',sourceURL FROM campus_facility WHERE facilityID='F31';
INSERT IGNORE INTO campus_room(facilityID,room_label,room_kind,is_range,details,sourceURL)
SELECT 'F37','KAG08','UTAR E-commerce Delivery Centre',0,'Room number stated in the E-commerce Delivery Centre description.',sourceURL FROM campus_facility WHERE facilityID='F37';

-- Optional verified interest tags. Events use a direct nullable clubID foreign key
-- added above, matching the one-club-to-many-events relationship in Assignment 2.
CREATE TABLE IF NOT EXISTS club_interest_tag (
  clubID VARCHAR(10) NOT NULL,
  tag VARCHAR(80) NOT NULL,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  source_note VARCHAR(300) NULL,
  PRIMARY KEY (clubID,tag),
  CONSTRAINT fk_club_tag_club FOREIGN KEY (clubID)
    REFERENCES student_club(clubID) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Add verified tag rows only after Student Affairs or the recognised club confirms them.
-- Example:
-- INSERT INTO club_interest_tag(clubID,tag,verified,source_note)
-- VALUES ('C009','computer',1,'Confirmed by the Computer Society representative');
-- Link an event to its organiser club only after confirmation:
-- UPDATE campus_event SET clubID='C009' WHERE eventID='E01';

-- Wayfinding graph. Nodes are linked to campus facility records. Paths are
-- intentionally NOT seeded: enter only paths checked against an approved campus map/site walk.
CREATE TABLE IF NOT EXISTS campus_waypoint (
  waypoint_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  facilityID VARCHAR(10) NOT NULL UNIQUE,
  waypoint_name VARCHAR(150) NOT NULL,
  campus VARCHAR(30) NOT NULL DEFAULT 'Kampar',
  verified TINYINT(1) NOT NULL DEFAULT 0,
  sourceURL VARCHAR(255) NULL,
  CONSTRAINT fk_waypoint_facility FOREIGN KEY (facilityID)
    REFERENCES campus_facility(facilityID) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS campus_path (
  path_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  from_waypoint INT UNSIGNED NOT NULL,
  to_waypoint INT UNSIGNED NOT NULL,
  distance_m DECIMAL(8,2) NOT NULL,
  instruction VARCHAR(500) NOT NULL,
  is_accessible TINYINT(1) NOT NULL DEFAULT 1,
  verified TINYINT(1) NOT NULL DEFAULT 0,
  sourceURL VARCHAR(255) NULL,
  INDEX idx_path_from (from_waypoint),
  CONSTRAINT fk_path_from FOREIGN KEY (from_waypoint) REFERENCES campus_waypoint(waypoint_id) ON DELETE CASCADE,
  CONSTRAINT fk_path_to FOREIGN KEY (to_waypoint) REFERENCES campus_waypoint(waypoint_id) ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT IGNORE INTO campus_waypoint(facilityID,waypoint_name,campus,verified,sourceURL)
SELECT facilityID,facilityName,campus,0,sourceURL FROM campus_facility;

CREATE TABLE IF NOT EXISTS chatbot_interaction_log (
  log_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(100) NOT NULL,
  predicted_intent VARCHAR(50) NOT NULL,
  confidence DECIMAL(5,4) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_chat_session (session_id,created_at),
  INDEX idx_chat_intent (predicted_intent)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS escalation_request (
  request_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  contactID VARCHAR(10) NULL,
  category VARCHAR(80) NOT NULL,
  querySummary VARCHAR(500) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('PENDING','SENT','CONTACT_ONLY','UNMAPPED','CLOSED') NOT NULL DEFAULT 'PENDING',
  INDEX idx_escalation_created (createdAt),
  CONSTRAINT fk_escalation_contact FOREIGN KEY (contactID)
    REFERENCES support_contact(contactID) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Example of a path record (DO NOT run until the route has been physically verified):
-- INSERT INTO campus_path(from_waypoint,to_waypoint,distance_m,instruction,verified,sourceURL)
-- SELECT a.waypoint_id,b.waypoint_id,120,'Walk along the verified covered walkway to the destination.',1,'<approved map URL>'
-- FROM campus_waypoint a,campus_waypoint b
-- WHERE a.facilityID='F01' AND b.facilityID='F06';
