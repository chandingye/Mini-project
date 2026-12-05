-- Safe extract from Module 3 programme data.
-- Reads only the distinct programmes.category and programmes.campus values.
-- Does NOT import programme names, programme IDs, fees, fee notes or scholarships.
-- Run after database/schema.sql and database/upgrade.sql.
USE campus_life_module;

INSERT IGNORE INTO module3_faculty_directory(unit_name,campus,unit_type,facilityID,location_status,source_note) VALUES
('Centre for Foundation Studies','Kampar','ACADEMIC_CENTRE','F13','MAPPED','Module 3 category/campus; mapped to Heritage Hall because its supplied description lists the Centre office'),
('Centre for Foundation Studies','Sungai Long','ACADEMIC_CENTRE',NULL,'NOT_MAPPED','Module 3 category/campus; no matching facility record confirmed in schema.sql'),
('Faculty of Accountancy and Management (FAM)','Sungai Long','FACULTY','F22','MAPPED','Module 3 category/campus; KA Block description explicitly lists FAM'),
('Faculty of Arts and Social Science (FAS)','Kampar','FACULTY','F10','MAPPED','Module 3 category/campus; matched to Faculty of Arts and Social Science facility'),
('Faculty of Chinese Studies (FCS)','Kampar','FACULTY',NULL,'NOT_MAPPED','Module 3 category/campus; Institute of Chinese Studies is not assumed to be the same unit'),
('Faculty of Chinese Studies (FCS)','Sungai Long','FACULTY',NULL,'NOT_MAPPED','Module 3 category/campus; no matching facility record confirmed in schema.sql'),
('Faculty of Creative Industries (FCI)','Sungai Long','FACULTY',NULL,'NOT_MAPPED','Module 3 category/campus; no matching facility record confirmed in schema.sql'),
('Faculty of Education (FEd)','Kampar','FACULTY',NULL,'NOT_MAPPED','Module 3 category/campus; no matching facility record confirmed in schema.sql'),
('Faculty of Education (FEd)','Sungai Long','FACULTY',NULL,'NOT_MAPPED','Module 3 category/campus; no matching facility record confirmed in schema.sql'),
('Faculty of Engineering and Green Technology (FEGT)','Kampar','FACULTY','F07','MAPPED','Module 3 category/campus; matched to Faculty of Engineering and Green Technology facility'),
('Faculty of Information and Communication Technology (FICT)','Kampar','FACULTY','F06','MAPPED','Module 3 category/campus; matched to Faculty of ICT and IPSR Labs facility'),
('Faculty of Science (FSc)','Kampar','FACULTY','F05','MAPPED','Module 3 category/campus; matched to Faculty of Science facility'),
('Lee Kong Chian Faculty of Engineering and Science (LKCFES)','Sungai Long','FACULTY',NULL,'NOT_MAPPED','Module 3 category/campus; no matching facility record confirmed in schema.sql'),
('M. Kandiah Faculty of Medicine and Health Science (MK FMHS)','Sungai Long','FACULTY','F22','MAPPED','Module 3 category/campus; KA Block description explicitly lists Faculty of Medicine and Health Sciences'),
('Teh Hong Piow Faculty of Business and Finance (THP FBF)','Kampar','FACULTY','F09','MAPPED','Module 3 category/campus; matched to Faculty of Business and Finance facility');


SELECT unit_name,campus,unit_type,facilityID,location_status FROM module3_faculty_directory ORDER BY campus,unit_name;
