-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- 主机： 127.0.0.1
-- 生成日期： 2026-12-05 14:24:27
-- 服务器版本： 10.11.19-MariaDB
-- PHP 版本： 8.5.13

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- 数据库： `utar_campus_chatbot`
--

-- --------------------------------------------------------

--
-- 表的结构 `accommodation`
--

CREATE TABLE `accommodation` (
  `accommodationID` varchar(10) NOT NULL,
  `accommodationName` varchar(150) NOT NULL,
  `propertyName` varchar(120) NOT NULL,
  `propertyType` varchar(40) DEFAULT NULL,
  `campus` varchar(30) NOT NULL,
  `area` varchar(80) DEFAULT NULL,
  `roomType` varchar(40) NOT NULL,
  `rentalPrice` decimal(8,2) DEFAULT NULL,
  `priceRange` varchar(60) DEFAULT NULL,
  `distanceFromCampus` decimal(5,2) NOT NULL,
  `travelInfo` varchar(150) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `contactInfo` varchar(150) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `sourceURL` varchar(255) DEFAULT NULL,
  `dataCheckedAt` date DEFAULT '2026-11-27'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `accommodation`
--

INSERT INTO `accommodation` (`accommodationID`, `accommodationName`, `propertyName`, `propertyType`, `campus`, `area`, `roomType`, `rentalPrice`, `priceRange`, `distanceFromCampus`, `travelInfo`, `description`, `contactInfo`, `website`, `sourceURL`, `dataCheckedAt`) VALUES
('A01', 'Danish House (Westlake Homes) – Single Room', 'Danish House (Westlake Homes)', 'Student Housing', 'Kampar', 'Westlake, Kampar', 'Single Room', 210.00, 'RM210 – RM380', 1.60, '~5 min drive · 4.9 km to KTM Kampar · free van shuttle', 'Single rooms across 8 houses; most share a bathroom. Managed student houses in Westlake with fibre-optic internet, drop-off laundry, housekeeping, a free van shuttle, online maintenance requests, parcel service and security guards.', '0111-060 1622 (WhatsApp)', 'https://www.danishhouse.com.my', 'https://dsa.kpr.utar.edu.my/documents/DanishHouseBrochure2020.pdf', '2026-11-27'),
('A02', 'Danish House (Westlake Homes) – Single Room with attached bathroom', 'Danish House (Westlake Homes)', 'Student Housing', 'Kampar', 'Westlake, Kampar', 'Single Room', 320.00, 'RM320 – RM380', 1.60, '~5 min drive · 4.9 km to KTM Kampar · free van shuttle', 'Larger single rooms with their own bathroom (e.g. Beijing A/1, Cambridge A/2, Oxford A/1). Managed student houses in Westlake with fibre-optic internet, drop-off laundry, housekeeping, a free van shuttle, online maintenance requests, parcel service and security guards.', '0111-060 1622 (WhatsApp)', 'https://www.danishhouse.com.my', 'https://dsa.kpr.utar.edu.my/documents/DanishHouseBrochure2020.pdf', '2026-11-27'),
('A03', 'Danish House (Westlake Homes) – Twin Sharing', 'Danish House (Westlake Homes)', 'Student Housing', 'Kampar', 'Westlake, Kampar', 'Twin Sharing', 200.00, 'RM200 – RM240', 1.60, '~5 min drive · 4.9 km to KTM Kampar · free van shuttle', 'Price per person; some twin rooms have an attached bathroom. Managed student houses in Westlake with fibre-optic internet, drop-off laundry, housekeeping, a free van shuttle, online maintenance requests, parcel service and security guards.', '0111-060 1622 (WhatsApp)', 'https://www.danishhouse.com.my', 'https://dsa.kpr.utar.edu.my/documents/DanishHouseBrochure2020.pdf', '2026-11-27'),
('A04', 'Danish House (Westlake Homes) – Triple Sharing', 'Danish House (Westlake Homes)', 'Student Housing', 'Kampar', 'Westlake, Kampar', 'Triple Sharing', 185.00, 'RM185', 1.60, '~5 min drive · 4.9 km to KTM Kampar · free van shuttle', 'Price per person (Yale house). Managed student houses in Westlake with fibre-optic internet, drop-off laundry, housekeeping, a free van shuttle, online maintenance requests, parcel service and security guards.', '0111-060 1622 (WhatsApp)', 'https://www.danishhouse.com.my', 'https://dsa.kpr.utar.edu.my/documents/DanishHouseBrochure2020.pdf', '2026-11-27'),
('A05', 'Westlake Villas Condominium – Single Room', 'Westlake Villas Condominium', 'Condominium', 'Kampar', 'Westlake, Kampar', 'Single Room', 300.00, 'RM300 – RM550', 1.70, '~8 min drive · 4.7 km to KTM Kampar', 'Price per room, utilities excluded. Fully furnished, air-conditioned condominium rooms managed by Danish House. Rental includes housekeeping, laundry and internet (utilities extra). Swimming pool, eateries and a convenience store on site.', '0111-060 1322', 'https://www.danishhouse.com.my', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/DH%20WestlakeVillas_Student%20Hostel_flyer.pdf', '2026-11-27'),
('A06', 'Westlake Villas Condominium – Twin Sharing', 'Westlake Villas Condominium', 'Condominium', 'Kampar', 'Westlake, Kampar', 'Twin Sharing', 325.00, 'RM325 – RM425', 1.70, '~8 min drive · 4.7 km to KTM Kampar', 'Double room RM650–RM850 per room, i.e. RM325–RM425 per person. Fully furnished, air-conditioned condominium rooms managed by Danish House. Rental includes housekeeping, laundry and internet (utilities extra). Swimming pool, eateries and a convenience store on site.', '0111-060 1322', 'https://www.danishhouse.com.my', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/DH%20WestlakeVillas_Student%20Hostel_flyer.pdf', '2026-11-27'),
('A07', 'Westlake Villas Condominium – Master Room', 'Westlake Villas Condominium', 'Condominium', 'Kampar', 'Westlake, Kampar', 'Master Room', 450.00, 'RM450', 1.70, '~8 min drive · 4.7 km to KTM Kampar', 'Master double room with attached bathroom, RM900 per room (RM450 per person). Fully furnished, air-conditioned condominium rooms managed by Danish House. Rental includes housekeeping, laundry and internet (utilities extra). Swimming pool, eateries and a convenience store on site.', '0111-060 1322', 'https://www.danishhouse.com.my', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/DH%20WestlakeVillas_Student%20Hostel_flyer.pdf', '2026-11-27'),
('A08', 'MH Unilodge Hostel – Single Room', 'MH Unilodge Hostel', 'Student Hostel', 'Kampar', 'Taman Kampar Siswa', 'Single Room', 220.00, 'From RM220', 2.70, '~5 min drive · 4 km to KTM Kampar · paid shuttle to UTAR', 'Standard single room with shared bathroom (lowest rate on the DSA listing). Purpose-built student hostel. Every room is for one person, air-conditioned and furnished with free Wi-Fi. Swimming pool, gym, BBQ area and study room; pastoral care and a student committee.', '05-466 1000 · Ms Joyce 017-513 5088', 'http://www.mhunilodge.com', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/MH%20Unilodge%20Brochure.pdf', '2026-11-27'),
('A09', 'MH Unilodge Hostel – Single En-suite Room', 'MH Unilodge Hostel', 'Student Hostel', 'Kampar', 'Taman Kampar Siswa', 'Single Room', NULL, 'Within RM220–RM460 – ask for rate', 2.70, '~5 min drive · 4 km to KTM Kampar · paid shuttle to UTAR', 'Single room with a private bathroom. The brochure does not give the rate for each room type. Purpose-built student hostel. Every room is for one person, air-conditioned and furnished with free Wi-Fi. Swimming pool, gym, BBQ area and study room; pastoral care and a student committee.', '05-466 1000 · Ms Joyce 017-513 5088', 'http://www.mhunilodge.com', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/MH%20Unilodge%20Brochure.pdf', '2026-11-27'),
('A10', 'MH Unilodge Hostel – Studio', 'MH Unilodge Hostel', 'Student Hostel', 'Kampar', 'Taman Kampar Siswa', 'Studio', NULL, 'Within RM220–RM460 – ask for rate', 2.70, '~5 min drive · 4 km to KTM Kampar · paid shuttle to UTAR', 'Studio with its own bathroom and kitchenette. The brochure does not give the rate for each room type. Purpose-built student hostel. Every room is for one person, air-conditioned and furnished with free Wi-Fi. Swimming pool, gym, BBQ area and study room; pastoral care and a student committee.', '05-466 1000 · Ms Joyce 017-513 5088', 'http://www.mhunilodge.com', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/MH%20Unilodge%20Brochure.pdf', '2026-11-27'),
('A11', 'Kampus West City Condominium – Room', 'Kampus West City Condominium', 'Condominium', 'Kampar', 'Kampar', 'Not specified', 250.00, 'RM250 – RM350', 3.90, '~9 min drive · 7.2 km to KTM Kampar', 'Price per person (DSA listing). Fully or partially furnished condominium units with maintenance services. No brochure is published, so room types are not known.', '+6010-939 5208 (Management Corporation)', NULL, 'https://dsa.kpr.utar.edu.my/Accommodation-Listing.php', '2026-11-27'),
('A12', 'Condominium Timur Perdana – Master Room', 'Condominium Timur Perdana', 'Condominium', 'Kampar', 'Kampar', 'Master Room', NULL, 'Within RM200–RM350 – ask for rate', 3.00, '~8 min drive · 4.3 km to KTM Kampar', 'Master bedroom for 2 with its own bathroom. Fully furnished condominium (Campus Home Realty) with swimming pool, clubhouse and full condominium facilities. Units have a master bedroom, a double bedroom and a single bedroom.', 'Patrick 012-226 5313 · David 012-681 5093', NULL, 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Kondominium%20Timur%20Perdana.zip', '2026-11-27'),
('A13', 'Condominium Timur Perdana – Twin Sharing', 'Condominium Timur Perdana', 'Condominium', 'Kampar', 'Kampar', 'Twin Sharing', NULL, 'Within RM200–RM350 – ask for rate', 3.00, '~8 min drive · 4.3 km to KTM Kampar', 'Double bedroom for 2. Fully furnished condominium (Campus Home Realty) with swimming pool, clubhouse and full condominium facilities. Units have a master bedroom, a double bedroom and a single bedroom.', 'Patrick 012-226 5313 · David 012-681 5093', NULL, 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Kondominium%20Timur%20Perdana.zip', '2026-11-27'),
('A14', 'Condominium Timur Perdana – Single Room', 'Condominium Timur Perdana', 'Condominium', 'Kampar', 'Kampar', 'Single Room', NULL, 'Within RM200–RM350 – ask for rate', 3.00, '~8 min drive · 4.3 km to KTM Kampar', 'Single bedroom. Fully furnished condominium (Campus Home Realty) with swimming pool, clubhouse and full condominium facilities. Units have a master bedroom, a double bedroom and a single bedroom.', 'Patrick 012-226 5313 · David 012-681 5093', NULL, 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Kondominium%20Timur%20Perdana.zip', '2026-11-27'),
('A15', 'Antz Village – Room', 'Antz Village', 'Student Housing', 'Kampar', 'Kampar', 'Not specified', 228.00, 'RM228 – RM338', 3.90, '~9 min drive · 7.2 km to KTM Kampar', 'Price per person (DSA listing). Fully furnished rooms with air-conditioner, water heater, minibar and customer service. Room types are not stated in the listing.', '010-289 8012', NULL, 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Antz%20Brochure.pdf', '2026-11-27'),
('A16', 'JHostel (Westlake) – Single Room', 'JHostel (Westlake)', 'Student Housing', 'Kampar', 'Westlake, Kampar', 'Single Room', 200.00, 'RM200 – RM300', 1.60, '~5 min drive · 4.9 km to KTM Kampar', 'Single room with shared bathroom. Managed student rooms in Westlake houses (Beijing, Oxford, Tsinghua, Cambridge, Imperial) with high-speed Wi-Fi, housekeeping, access-card entry, maintenance and parcel service.', '05-466 5332 · 011-5852 7885', 'https://jhostel.com.my', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/JHostel%20Flyer.pdf', '2026-11-27'),
('A17', 'JHostel (Westlake) – Single Room with attached bathroom', 'JHostel (Westlake)', 'Student Housing', 'Kampar', 'Westlake, Kampar', 'Single Room', 320.00, 'RM320', 1.60, '~5 min drive · 4.9 km to KTM Kampar', 'Larger single room with its own bathroom (e.g. room A1, 142 sq ft). Managed student rooms in Westlake houses (Beijing, Oxford, Tsinghua, Cambridge, Imperial) with high-speed Wi-Fi, housekeeping, access-card entry, maintenance and parcel service.', '05-466 5332 · 011-5852 7885', 'https://jhostel.com.my', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/JHostel%20Flyer.pdf', '2026-11-27'),
('A18', 'JHostel (Westlake) – Twin Sharing', 'JHostel (Westlake)', 'Student Housing', 'Kampar', 'Westlake, Kampar', 'Twin Sharing', 180.00, 'RM180 – RM220', 1.60, '~5 min drive · 4.9 km to KTM Kampar', 'Double room, price per person. Managed student rooms in Westlake houses (Beijing, Oxford, Tsinghua, Cambridge, Imperial) with high-speed Wi-Fi, housekeeping, access-card entry, maintenance and parcel service.', '05-466 5332 · 011-5852 7885', 'https://jhostel.com.my', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/JHostel%20Flyer.pdf', '2026-11-27'),
('A19', 'Kampar Putra – En-suite Studio (twin beds)', 'Kampar Putra', 'Student Housing', 'Kampar', 'Kampar Putra', 'Studio', 300.00, 'From RM300', 3.40, '~7 min drive · 4.2 km to KTM Kampar', 'Starting from RM300 per month. En-suite studio rooms with twin beds, private bathroom with water heater, air-conditioning, kitchen/pantry, living room and private balcony.', '011-2881 5510', NULL, 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Kampar%20Putra.pdf', '2026-11-27'),
('A20', 'Champs Elysees – Studio', 'Champs Elysees', 'Condominium', 'Kampar', 'Kampar', 'Studio', NULL, 'Price on enquiry', 2.40, '~5 min drive · 5.2 km to KTM Kampar', 'The listing and brochure publish no price. Individual fully furnished studios for 1–2 persons, each with its own bathroom. Gym, swimming pool and 24/7 security.', '019-222 0506', NULL, 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Champs%20Elysees_Brochure.pdf', '2026-11-27'),
('A21', 'WeStay Coliving – Single Room', 'WeStay Coliving', 'Co-living', 'Kampar', 'Westlake, Kampar', 'Single Room', 170.00, 'RM170 – RM300', 1.60, '~5 min drive · 4.9 km to KTM Kampar · school bus access', 'Single room with shared bathroom. Co-living rooms in six Westlake houses. Every room has a mattress, bed frame, table and chair, cupboard, fan and water heater. Security, maintenance, cleaning, high-speed Wi-Fi, water dispenser, fridge and washing machine.', '012-891 3982 · admin@westaycoliving.com', 'https://westaycoliving.com/', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Brochure%20WeStay.pdf', '2026-11-27'),
('A22', 'WeStay Coliving – Single Room with attached bathroom', 'WeStay Coliving', 'Co-living', 'Kampar', 'Westlake, Kampar', 'Single Room', 310.00, 'RM310 – RM340', 1.60, '~5 min drive · 4.9 km to KTM Kampar · school bus access', 'Corner rooms with their own bathroom (e.g. Beijing A1/B1, Oxford A1/B1). Co-living rooms in six Westlake houses. Every room has a mattress, bed frame, table and chair, cupboard, fan and water heater. Security, maintenance, cleaning, high-speed Wi-Fi, water dispenser, fridge and washing machine.', '012-891 3982 · admin@westaycoliving.com', 'https://westaycoliving.com/', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Brochure%20WeStay.pdf', '2026-11-27'),
('A23', 'WeStay Coliving – Double Room', 'WeStay Coliving', 'Co-living', 'Kampar', 'Westlake, Kampar', 'Twin Sharing', 225.00, 'RM225', 1.60, '~5 min drive · 4.9 km to KTM Kampar · school bus access', 'Double room as listed (e.g. Beijing A2/B2, Oxford A2/B2). Co-living rooms in six Westlake houses. Every room has a mattress, bed frame, table and chair, cupboard, fan and water heater. Security, maintenance, cleaning, high-speed Wi-Fi, water dispenser, fridge and washing machine.', '012-891 3982 · admin@westaycoliving.com', 'https://westaycoliving.com/', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/Brochure%20WeStay.pdf', '2026-11-27'),
('A24', 'Meadow Park – En-suite Room with air-conditioner', 'Meadow Park', 'Town Villa', 'Kampar', 'Kampar', 'Single Room', 350.00, 'RM350', 4.00, '~10 min drive · 7.1 km to KTM Kampar', 'Security deposit RM875. Gated 3-storey town villas; each unit has 4 bedrooms, all with en-suite bathrooms. Guardhouse, CCTV, 24-hour patrol, clubhouse with café, swimming pool, gym, sports courts and laundromat. Whole unit RM1,200–RM1,400.', '016-382 6266 · 05-468 4311 (Ms Lee)', 'https://www.facebook.com/themeadowpark', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/MeadowPark2020v2.pdf', '2026-11-27'),
('A25', 'Meadow Park – En-suite Room without air-conditioner', 'Meadow Park', 'Town Villa', 'Kampar', 'Kampar', 'Single Room', 300.00, 'RM300', 4.00, '~10 min drive · 7.1 km to KTM Kampar', 'Security deposit RM750. Gated 3-storey town villas; each unit has 4 bedrooms, all with en-suite bathrooms. Guardhouse, CCTV, 24-hour patrol, clubhouse with café, swimming pool, gym, sports courts and laundromat. Whole unit RM1,200–RM1,400.', '016-382 6266 · 05-468 4311 (Ms Lee)', 'https://www.facebook.com/themeadowpark', 'https://dsa.kpr.utar.edu.my/documents/Accommodation/MeadowPark2020v2.pdf', '2026-11-27'),
('A26', 'Flora Green Condo – Master Room', 'Flora Green Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 400.00, 'RM400 – RM850', 0.16, 'Walking distance · ~2 min drive', 'Based on 4 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Closest listing to campus, with sauna, café and jogging track.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=flora', '2026-11-27'),
('A27', 'Flora Green Condo – Master Room with private bathroom', 'Flora Green Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 380.00, 'RM380', 0.16, 'Walking distance · ~2 min drive', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Closest listing to campus, with sauna, café and jogging track.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=flora', '2026-11-27'),
('A28', 'Flora Green Condo – Middle Room', 'Flora Green Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 210.00, 'RM210 – RM800', 0.16, 'Walking distance · ~2 min drive', 'Based on 17 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (4 shared rooms split between 2). Closest listing to campus, with sauna, café and jogging track.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=flora', '2026-11-27'),
('A29', 'Flora Green Condo – Single Room', 'Flora Green Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 350.00, 'RM350 – RM600', 0.16, 'Walking distance · ~2 min drive', 'Based on 19 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person. Closest listing to campus, with sauna, café and jogging track.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=flora', '2026-11-27'),
('A30', 'Evergreen Park Cypress Condo – Master Room', 'Evergreen Park Cypress Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 450.00, 'RM450 – RM1100', 0.70, 'Walking distance · ~5 min drive', 'Based on 7 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (3 shared rooms split between 2). Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=cypress', '2026-11-27'),
('A31', 'Evergreen Park Cypress Condo – Middle Room', 'Evergreen Park Cypress Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 325.00, 'RM325 – RM750', 0.70, 'Walking distance · ~5 min drive', 'Based on 15 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (2 shared rooms split between 2). Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=cypress', '2026-11-27'),
('A32', 'Evergreen Park Cypress Condo – Single Room', 'Evergreen Park Cypress Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 240.00, 'RM240 – RM580', 0.70, 'Walking distance · ~5 min drive', 'Based on 20 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (2 shared rooms split between 2). Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=cypress', '2026-11-27'),
('A33', 'Evergreen Park Scotpine Condo – Master Room', 'Evergreen Park Scotpine Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 500.00, 'RM500 – RM1000', 0.65, 'Walking distance · ~5 min drive', 'Based on 6 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (2 shared rooms split between 2). Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=scot', '2026-11-27'),
('A34', 'Evergreen Park Scotpine Condo – Middle Room', 'Evergreen Park Scotpine Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 185.00, 'RM185 – RM700', 0.65, 'Walking distance · ~5 min drive', 'Based on 18 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (6 shared rooms split between 2). Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=scot', '2026-11-27'),
('A35', 'Evergreen Park Scotpine Condo – Single Room', 'Evergreen Park Scotpine Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 185.00, 'RM185 – RM600', 0.65, 'Walking distance · ~5 min drive', 'Based on 13 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=scot', '2026-11-27'),
('A36', 'Evergreen Park Acorn & Hazel Condo – Master Room', 'Evergreen Park Acorn & Hazel Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 250.00, 'RM250 – RM600', 1.10, '~15 min walk · ~7 min drive', 'Based on 6 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (2 shared rooms split between 2). Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=acorn', '2026-11-27'),
('A37', 'Evergreen Park Acorn & Hazel Condo – Master Room with private bathroom', 'Evergreen Park Acorn & Hazel Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 800.00, 'RM800', 1.10, '~15 min walk · ~7 min drive', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=acorn', '2026-11-27'),
('A38', 'Evergreen Park Acorn & Hazel Condo – Middle Room', 'Evergreen Park Acorn & Hazel Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 380.00, 'RM380 – RM650', 1.10, '~15 min walk · ~7 min drive', 'Based on 9 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person. Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=acorn', '2026-11-27'),
('A39', 'Evergreen Park Acorn & Hazel Condo – Single Room', 'Evergreen Park Acorn & Hazel Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 300.00, 'RM300 – RM450', 1.10, '~15 min walk · ~7 min drive', 'Based on 3 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person. Condominium with covered car park.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=acorn', '2026-11-27'),
('A40', 'Forest Green Condo – Master Room', 'Forest Green Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 325.00, 'RM325 – RM600', 1.30, '~15 min walk · ~6 min drive', 'Based on 4 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Condominium with tennis court.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=forest', '2026-11-27'),
('A41', 'Forest Green Condo – Middle Room', 'Forest Green Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 300.00, 'RM300 – RM500', 1.30, '~15 min walk · ~6 min drive', 'Based on 6 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Condominium with tennis court.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=forest', '2026-11-27'),
('A42', 'Forest Green Condo – Single Room', 'Forest Green Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 300.00, 'RM300 – RM500', 1.30, '~15 min walk · ~6 min drive', 'Based on 2 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person. Condominium with tennis court.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=forest', '2026-11-27'),
('A43', 'Pangsapuri Azalea – Master Room', 'Pangsapuri Azalea', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', NULL, 'Within RM400–RM900 – ask for rate', 1.80, '~20 min walk · ~5 min drive', 'Exclusively for UTAR students, with free shuttle service, access card, 24/7 CCTV, convenience store, laundry and Wi-Fi. Units come with air-conditioner, water heater, water filter, refrigerator, electronic cooker, bed frame, wardrobe, study table and ceiling fan. The flyer lists Master, Middle and Single Rooms but no rate per room type.', '011-1618 4268 (WhatsApp)', NULL, 'https://dsa.sl.utar.edu.my/documents/SSU/Accommodation/Azalea%20Flyer%20-Front&Back.pdf', '2026-11-27'),
('A44', 'Pangsapuri Azalea – Middle Room', 'Pangsapuri Azalea', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', NULL, 'Within RM400–RM900 – ask for rate', 1.80, '~20 min walk · ~5 min drive', 'Exclusively for UTAR students, with free shuttle service, access card, 24/7 CCTV, convenience store, laundry and Wi-Fi. Units come with air-conditioner, water heater, water filter, refrigerator, electronic cooker, bed frame, wardrobe, study table and ceiling fan. The flyer lists Master, Middle and Single Rooms but no rate per room type.', '011-1618 4268 (WhatsApp)', NULL, 'https://dsa.sl.utar.edu.my/documents/SSU/Accommodation/Azalea%20Flyer%20-Front&Back.pdf', '2026-11-27'),
('A45', 'Pangsapuri Azalea – Single Room', 'Pangsapuri Azalea', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', NULL, 'Within RM400–RM900 – ask for rate', 1.80, '~20 min walk · ~5 min drive', 'Exclusively for UTAR students, with free shuttle service, access card, 24/7 CCTV, convenience store, laundry and Wi-Fi. Units come with air-conditioner, water heater, water filter, refrigerator, electronic cooker, bed frame, wardrobe, study table and ceiling fan. The flyer lists Master, Middle and Single Rooms but no rate per room type.', '011-1618 4268 (WhatsApp)', NULL, 'https://dsa.sl.utar.edu.my/documents/SSU/Accommodation/Azalea%20Flyer%20-Front&Back.pdf', '2026-11-27'),
('A46', 'Sungai Long Residence – Master Room', 'Sungai Long Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 500.00, 'RM500 – RM950', 1.60, '~20 min walk · ~5 min drive', 'Based on 4 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Residence with lounge and recreational room.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=sungai%20long%20residence', '2026-11-27'),
('A47', 'Sungai Long Residence – Middle Room', 'Sungai Long Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 450.00, 'RM450 – RM800', 1.60, '~20 min walk · ~5 min drive', 'Based on 4 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Residence with lounge and recreational room.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=sungai%20long%20residence', '2026-11-27'),
('A48', 'Sungai Long Residence – Single Room', 'Sungai Long Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 450.00, 'RM450 – RM700', 1.60, '~20 min walk · ~5 min drive', 'Based on 3 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Residence with lounge and recreational room.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=sungai%20long%20residence', '2026-11-27'),
('A49', 'Green Acre Park Condo – Middle Room', 'Green Acre Park Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 350.00, 'RM350', 1.80, '~15 min walk · ~7 min drive', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Condominium with full recreational facilities.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=acre', '2026-11-27'),
('A50', 'Garden Park Condo', 'Garden Park Condo', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Not specified', 350.00, 'RM350 – RM500', 3.50, '~7 min drive', 'Condominium with tennis court; best for students with transport.', 'DSA Sungai Long: 03-9086 0288 ext 820/830/818/829', NULL, 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('A51', 'Greenview Residence – Master Room', 'Greenview Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 300.00, 'RM300', 1.30, '~15 min walk · ~7 min drive', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person (1 shared room split between 2). Residence with full recreational facilities.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=greenview', '2026-11-27'),
('A52', 'Greenview Residence – Single Room', 'Greenview Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 350.00, 'RM350', 1.30, '~15 min walk · ~7 min drive', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Residence with full recreational facilities.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=greenview', '2026-11-27'),
('A53', 'Landmark Residence', 'Landmark Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Not specified', 400.00, 'RM400 – RM600', 2.60, '~7 min drive', 'Residence with full recreational facilities.', 'DSA Sungai Long: 03-9086 0288 ext 820/830/818/829', NULL, 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('A54', 'Palm Walk', 'Palm Walk', 'Residential Housing', 'Sungai Long', 'Bandar Sungai Long', 'Not specified', 400.00, 'RM400 – RM550', 2.40, '~7 min drive', 'Residential area; no additional facilities listed.', 'DSA Sungai Long: 03-9086 0288 ext 820/830/818/829', NULL, 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('A55', 'Pangsapuri Akasia', 'Pangsapuri Akasia', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Not specified', 400.00, 'RM400 – RM800', 1.50, '~20 min walk · ~5 min drive', 'Fully furnished apartment; no additional facilities listed.', 'DSA Sungai Long: 03-9086 0288 ext 820/830/818/829', NULL, 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('A56', 'Taming Indah 2 – Middle Room', 'Taming Indah 2', 'Residential Housing', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 450.00, 'RM450 – RM580', 1.50, '~12 min walk · ~5 min drive', 'Based on 3 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person. Residential area with the UTAR bus pick-up point nearby.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=taming%20indah', '2026-11-27'),
('A57', 'Taming Indah 2 – Single Room', 'Taming Indah 2', 'Residential Housing', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 350.00, 'RM350 – RM580', 1.50, '~12 min walk · ~5 min drive', 'Based on 4 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person. Residential area with the UTAR bus pick-up point nearby.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=taming%20indah', '2026-11-27'),
('A58', 'Lavender Residence – Master Room with private bathroom', 'Lavender Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 800.00, 'RM800', 2.00, '~25 min walk · ~5 min drive · 11 min walk to UTAR bus pick-up', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Lap pool, gym, café and reading room. Suitable for those with their own transport.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=lavender', '2026-11-27'),
('A59', 'Lavender Residence – Middle Room', 'Lavender Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 350.00, 'RM350 – RM600', 2.00, '~25 min walk · ~5 min drive · 11 min walk to UTAR bus pick-up', 'Based on 2 landlord listings on the UTAR accommodation list (27 Nov 2026); price per person. Lap pool, gym, café and reading room. Suitable for those with their own transport.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=lavender', '2026-11-27'),
('A60', 'Lavender Residence – Single Room', 'Lavender Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 450.00, 'RM450', 2.00, '~25 min walk · ~5 min drive · 11 min walk to UTAR bus pick-up', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Lap pool, gym, café and reading room. Suitable for those with their own transport.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=lavender', '2026-11-27'),
('A61', 'Iris Residence', 'Iris Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Not specified', 400.00, 'RM400 – RM600', 2.00, '~25 min walk · ~5 min drive · 11 min walk to UTAR bus pick-up', 'Swimming pool, jacuzzi and reading room. Suitable for those with their own transport.', 'DSA Sungai Long: 03-9086 0288 ext 820/830/818/829', NULL, 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('A62', 'Camellia Residence', 'Camellia Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Not specified', 400.00, 'RM400 – RM600', 2.30, '~27 min walk · ~7 min drive · 13 min walk to UTAR bus pick-up', 'Swimming pool, gym and jogging track. Suitable for those with their own transport.', 'DSA Sungai Long: 03-9086 0288 ext 820/830/818/829', NULL, 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('A63', 'Good View Residence', 'Good View Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Not specified', 350.00, 'RM350 – RM550', 2.60, '~7 min drive', 'Residence with jogging track and car park.', 'DSA Sungai Long: 03-9086 0288 ext 820/830/818/829', NULL, 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('A64', 'Glen Court – Master Room', 'Glen Court', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Master Room', 500.00, 'RM500', 0.75, '~10 min walk · ~5 min drive', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Most affordable Sungai Long listing; no security or other facilities listed.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=glen', '2026-11-27'),
('A65', 'Glen Court – Middle Room', 'Glen Court', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 450.00, 'RM450', 0.75, '~10 min walk · ~5 min drive', 'Based on 1 landlord listing on the UTAR accommodation list (27 Nov 2026); price per person. Most affordable Sungai Long listing; no security or other facilities listed.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=glen', '2026-11-27'),
('A66', 'Alstonia Residence – Single Room with private bathroom', 'Alstonia Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Single Room', 400.00, 'RM400', 1.60, '~20 min walk · 5.8 km to MRT Bukit Dukung', 'Room with private bathroom (1 person). Condominium with Olympic-size swimming pool, gym, sauna & steam room, library, basketball court, BBQ area and parking lot to let.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=alstonia', '2026-11-27'),
('A67', 'Alstonia Residence – Middle Room with private bathroom', 'Alstonia Residence', 'Condominium / Apartment', 'Sungai Long', 'Bandar Sungai Long', 'Middle Room', 650.00, 'RM650', 1.60, '~20 min walk · 5.8 km to MRT Bukit Dukung', 'Room with private bathroom (1 person). Condominium with Olympic-size swimming pool, gym, sauna & steam room, library, basketball court, BBQ area and parking lot to let.', 'Landlord contacts on the UTAR listing', NULL, 'https://www2.utar.edu.my/accomList.jsp?frenttype=Room&fcode=SL&fkeyword=alstonia', '2026-11-27');

-- --------------------------------------------------------

--
-- 表的结构 `accommodation_amenity`
--

CREATE TABLE `accommodation_amenity` (
  `accommodationID` varchar(10) NOT NULL,
  `amenityID` varchar(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `accommodation_amenity`
--

INSERT INTO `accommodation_amenity` (`accommodationID`, `amenityID`) VALUES
('A01', 'AM04'),
('A01', 'AM05'),
('A01', 'AM06'),
('A01', 'AM07'),
('A01', 'AM08'),
('A01', 'AM09'),
('A01', 'AM10'),
('A02', 'AM01'),
('A02', 'AM04'),
('A02', 'AM05'),
('A02', 'AM06'),
('A02', 'AM07'),
('A02', 'AM08'),
('A02', 'AM09'),
('A02', 'AM10'),
('A03', 'AM04'),
('A03', 'AM05'),
('A03', 'AM06'),
('A03', 'AM07'),
('A03', 'AM08'),
('A03', 'AM09'),
('A03', 'AM10'),
('A04', 'AM04'),
('A04', 'AM05'),
('A04', 'AM06'),
('A04', 'AM07'),
('A04', 'AM08'),
('A04', 'AM09'),
('A04', 'AM10'),
('A05', 'AM02'),
('A05', 'AM04'),
('A05', 'AM05'),
('A05', 'AM06'),
('A05', 'AM07'),
('A05', 'AM08'),
('A05', 'AM11'),
('A05', 'AM14'),
('A06', 'AM02'),
('A06', 'AM04'),
('A06', 'AM05'),
('A06', 'AM06'),
('A06', 'AM07'),
('A06', 'AM08'),
('A06', 'AM11'),
('A06', 'AM14'),
('A07', 'AM01'),
('A07', 'AM02'),
('A07', 'AM04'),
('A07', 'AM05'),
('A07', 'AM06'),
('A07', 'AM07'),
('A07', 'AM08'),
('A07', 'AM11'),
('A07', 'AM14'),
('A08', 'AM02'),
('A08', 'AM04'),
('A08', 'AM05'),
('A08', 'AM06'),
('A08', 'AM07'),
('A08', 'AM09'),
('A08', 'AM11'),
('A08', 'AM12'),
('A09', 'AM01'),
('A09', 'AM02'),
('A09', 'AM04'),
('A09', 'AM05'),
('A09', 'AM06'),
('A09', 'AM07'),
('A09', 'AM09'),
('A09', 'AM11'),
('A09', 'AM12'),
('A10', 'AM01'),
('A10', 'AM02'),
('A10', 'AM04'),
('A10', 'AM05'),
('A10', 'AM06'),
('A10', 'AM07'),
('A10', 'AM09'),
('A10', 'AM11'),
('A10', 'AM12'),
('A11', 'AM04'),
('A11', 'AM05'),
('A11', 'AM10'),
('A12', 'AM01'),
('A12', 'AM04'),
('A12', 'AM05'),
('A12', 'AM06'),
('A12', 'AM11'),
('A13', 'AM04'),
('A13', 'AM05'),
('A13', 'AM06'),
('A13', 'AM11'),
('A14', 'AM04'),
('A14', 'AM05'),
('A14', 'AM06'),
('A14', 'AM11'),
('A15', 'AM02'),
('A15', 'AM03'),
('A15', 'AM04'),
('A15', 'AM12'),
('A16', 'AM04'),
('A16', 'AM05'),
('A16', 'AM06'),
('A16', 'AM08'),
('A16', 'AM10'),
('A17', 'AM01'),
('A17', 'AM04'),
('A17', 'AM05'),
('A17', 'AM06'),
('A17', 'AM08'),
('A17', 'AM10'),
('A18', 'AM04'),
('A18', 'AM05'),
('A18', 'AM06'),
('A18', 'AM08'),
('A18', 'AM10'),
('A19', 'AM01'),
('A19', 'AM02'),
('A19', 'AM03'),
('A19', 'AM04'),
('A20', 'AM01'),
('A20', 'AM04'),
('A20', 'AM06'),
('A20', 'AM11'),
('A20', 'AM12'),
('A21', 'AM03'),
('A21', 'AM04'),
('A21', 'AM05'),
('A21', 'AM06'),
('A21', 'AM07'),
('A21', 'AM08'),
('A21', 'AM10'),
('A22', 'AM01'),
('A22', 'AM03'),
('A22', 'AM04'),
('A22', 'AM05'),
('A22', 'AM06'),
('A22', 'AM07'),
('A22', 'AM08'),
('A22', 'AM10'),
('A23', 'AM03'),
('A23', 'AM04'),
('A23', 'AM05'),
('A23', 'AM06'),
('A23', 'AM07'),
('A23', 'AM08'),
('A23', 'AM10'),
('A24', 'AM01'),
('A24', 'AM02'),
('A24', 'AM04'),
('A24', 'AM05'),
('A24', 'AM06'),
('A24', 'AM07'),
('A24', 'AM11'),
('A24', 'AM12'),
('A25', 'AM01'),
('A25', 'AM04'),
('A25', 'AM05'),
('A25', 'AM06'),
('A25', 'AM07'),
('A25', 'AM11'),
('A25', 'AM12'),
('A26', 'AM04'),
('A26', 'AM05'),
('A26', 'AM06'),
('A26', 'AM11'),
('A26', 'AM12'),
('A26', 'AM14'),
('A26', 'AM15'),
('A27', 'AM01'),
('A27', 'AM04'),
('A27', 'AM05'),
('A27', 'AM06'),
('A27', 'AM07'),
('A27', 'AM11'),
('A27', 'AM12'),
('A27', 'AM14'),
('A27', 'AM15'),
('A28', 'AM04'),
('A28', 'AM05'),
('A28', 'AM06'),
('A28', 'AM11'),
('A28', 'AM12'),
('A28', 'AM14'),
('A28', 'AM15'),
('A29', 'AM04'),
('A29', 'AM05'),
('A29', 'AM06'),
('A29', 'AM11'),
('A29', 'AM12'),
('A29', 'AM14'),
('A29', 'AM15'),
('A30', 'AM04'),
('A30', 'AM05'),
('A30', 'AM06'),
('A30', 'AM11'),
('A30', 'AM12'),
('A30', 'AM13'),
('A30', 'AM14'),
('A31', 'AM04'),
('A31', 'AM05'),
('A31', 'AM06'),
('A31', 'AM11'),
('A31', 'AM12'),
('A31', 'AM13'),
('A31', 'AM14'),
('A32', 'AM04'),
('A32', 'AM05'),
('A32', 'AM06'),
('A32', 'AM11'),
('A32', 'AM12'),
('A32', 'AM13'),
('A32', 'AM14'),
('A33', 'AM04'),
('A33', 'AM05'),
('A33', 'AM06'),
('A33', 'AM11'),
('A33', 'AM12'),
('A33', 'AM13'),
('A33', 'AM14'),
('A34', 'AM04'),
('A34', 'AM05'),
('A34', 'AM06'),
('A34', 'AM11'),
('A34', 'AM12'),
('A34', 'AM13'),
('A34', 'AM14'),
('A35', 'AM04'),
('A35', 'AM05'),
('A35', 'AM06'),
('A35', 'AM11'),
('A35', 'AM12'),
('A35', 'AM13'),
('A35', 'AM14'),
('A36', 'AM04'),
('A36', 'AM05'),
('A36', 'AM06'),
('A36', 'AM11'),
('A36', 'AM13'),
('A36', 'AM15'),
('A37', 'AM01'),
('A37', 'AM02'),
('A37', 'AM03'),
('A37', 'AM04'),
('A37', 'AM05'),
('A37', 'AM06'),
('A37', 'AM07'),
('A37', 'AM11'),
('A37', 'AM13'),
('A37', 'AM15'),
('A38', 'AM04'),
('A38', 'AM05'),
('A38', 'AM06'),
('A38', 'AM11'),
('A38', 'AM13'),
('A38', 'AM15'),
('A39', 'AM04'),
('A39', 'AM05'),
('A39', 'AM06'),
('A39', 'AM11'),
('A39', 'AM13'),
('A39', 'AM15'),
('A40', 'AM04'),
('A40', 'AM05'),
('A40', 'AM06'),
('A40', 'AM11'),
('A40', 'AM12'),
('A40', 'AM13'),
('A40', 'AM14'),
('A40', 'AM15'),
('A41', 'AM04'),
('A41', 'AM05'),
('A41', 'AM06'),
('A41', 'AM11'),
('A41', 'AM12'),
('A41', 'AM13'),
('A41', 'AM14'),
('A41', 'AM15'),
('A42', 'AM02'),
('A42', 'AM04'),
('A42', 'AM05'),
('A42', 'AM06'),
('A42', 'AM11'),
('A42', 'AM12'),
('A42', 'AM13'),
('A42', 'AM14'),
('A42', 'AM15'),
('A43', 'AM02'),
('A43', 'AM03'),
('A43', 'AM04'),
('A43', 'AM05'),
('A43', 'AM06'),
('A43', 'AM07'),
('A43', 'AM09'),
('A43', 'AM12'),
('A43', 'AM13'),
('A43', 'AM14'),
('A44', 'AM02'),
('A44', 'AM03'),
('A44', 'AM04'),
('A44', 'AM05'),
('A44', 'AM06'),
('A44', 'AM07'),
('A44', 'AM09'),
('A44', 'AM12'),
('A44', 'AM13'),
('A44', 'AM14'),
('A45', 'AM02'),
('A45', 'AM03'),
('A45', 'AM04'),
('A45', 'AM05'),
('A45', 'AM06'),
('A45', 'AM07'),
('A45', 'AM09'),
('A45', 'AM12'),
('A45', 'AM13'),
('A45', 'AM14'),
('A46', 'AM04'),
('A46', 'AM06'),
('A46', 'AM12'),
('A47', 'AM04'),
('A47', 'AM06'),
('A47', 'AM12'),
('A48', 'AM04'),
('A48', 'AM06'),
('A48', 'AM12'),
('A49', 'AM03'),
('A49', 'AM04'),
('A49', 'AM05'),
('A49', 'AM06'),
('A49', 'AM07'),
('A49', 'AM11'),
('A49', 'AM12'),
('A49', 'AM13'),
('A49', 'AM14'),
('A49', 'AM15'),
('A50', 'AM04'),
('A50', 'AM05'),
('A50', 'AM06'),
('A50', 'AM11'),
('A50', 'AM12'),
('A50', 'AM13'),
('A50', 'AM14'),
('A51', 'AM04'),
('A51', 'AM05'),
('A51', 'AM06'),
('A51', 'AM11'),
('A51', 'AM12'),
('A51', 'AM13'),
('A51', 'AM14'),
('A51', 'AM15'),
('A52', 'AM04'),
('A52', 'AM05'),
('A52', 'AM06'),
('A52', 'AM11'),
('A52', 'AM12'),
('A52', 'AM13'),
('A52', 'AM14'),
('A52', 'AM15'),
('A53', 'AM04'),
('A53', 'AM05'),
('A53', 'AM06'),
('A53', 'AM11'),
('A53', 'AM12'),
('A53', 'AM13'),
('A53', 'AM14'),
('A53', 'AM15'),
('A54', 'AM04'),
('A54', 'AM06'),
('A55', 'AM04'),
('A55', 'AM06'),
('A56', 'AM04'),
('A56', 'AM06'),
('A57', 'AM04'),
('A57', 'AM05'),
('A57', 'AM06'),
('A58', 'AM01'),
('A58', 'AM04'),
('A58', 'AM06'),
('A58', 'AM11'),
('A58', 'AM12'),
('A59', 'AM02'),
('A59', 'AM04'),
('A59', 'AM06'),
('A59', 'AM11'),
('A59', 'AM12'),
('A60', 'AM04'),
('A60', 'AM06'),
('A60', 'AM11'),
('A60', 'AM12'),
('A61', 'AM04'),
('A61', 'AM06'),
('A61', 'AM11'),
('A62', 'AM04'),
('A62', 'AM06'),
('A62', 'AM11'),
('A62', 'AM12'),
('A62', 'AM15'),
('A63', 'AM04'),
('A63', 'AM05'),
('A63', 'AM06'),
('A63', 'AM13'),
('A63', 'AM15'),
('A64', 'AM04'),
('A65', 'AM04'),
('A66', 'AM01'),
('A66', 'AM11'),
('A66', 'AM12'),
('A66', 'AM13'),
('A67', 'AM01'),
('A67', 'AM11'),
('A67', 'AM12'),
('A67', 'AM13');

-- --------------------------------------------------------

--
-- 表的结构 `amenity`
--

CREATE TABLE `amenity` (
  `amenityID` varchar(10) NOT NULL,
  `amenityName` varchar(60) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `amenity`
--

INSERT INTO `amenity` (`amenityID`, `amenityName`) VALUES
('AM06', '24-Hour Security'),
('AM02', 'Air-Conditioning'),
('AM13', 'Car Park'),
('AM08', 'Cleaning / Housekeeping'),
('AM04', 'Furnished'),
('AM12', 'Gym'),
('AM15', 'Jogging Track'),
('AM07', 'Laundry / Washing Machine'),
('AM10', 'Maintenance Service'),
('AM14', 'Mini Mart'),
('AM01', 'Private Bathroom'),
('AM09', 'Shuttle Service'),
('AM11', 'Swimming Pool'),
('AM03', 'Water Heater'),
('AM05', 'Wi-Fi');

-- --------------------------------------------------------

--
-- 表的结构 `campus_edges`
--

CREATE TABLE `campus_edges` (
  `edgeID` bigint(20) NOT NULL,
  `fromNodeID` int(11) NOT NULL,
  `toNodeID` int(11) NOT NULL,
  `distance_m` int(11) NOT NULL,
  `instruction` varchar(500) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- 表的结构 `campus_event`
--

CREATE TABLE `campus_event` (
  `eventID` varchar(10) NOT NULL,
  `clubID` varchar(10) DEFAULT NULL,
  `eventName` varchar(150) NOT NULL,
  `eventDate` date NOT NULL,
  `endDate` date DEFAULT NULL,
  `location` varchar(150) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `registrationURL` varchar(255) DEFAULT NULL,
  `photoURL` varchar(255) DEFAULT NULL,
  `sourceURL` varchar(255) DEFAULT NULL,
  `dataCheckedAt` date DEFAULT '2026-11-27'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `campus_event`
--

INSERT INTO `campus_event` (`eventID`, `clubID`, `eventName`, `eventDate`, `endDate`, `location`, `description`, `registrationURL`, `photoURL`, `sourceURL`, `dataCheckedAt`) VALUES
('E01', NULL, 'Orientation website for October 2026 intake released', '2026-09-08', NULL, 'Online – orientation.utar.edu.my', 'Orientation information for new students of the October 2026 intake, including experiential programmes.', NULL, NULL, 'https://orientation.utar.edu.my/', '2026-11-27'),
('E02', NULL, 'Vehicle Sticker application – October 2026 trimester', '2026-10-12', '2026-10-22', 'Online', 'Online application period; first ballot collection 26–29 Oct 2026.', NULL, NULL, 'https://dsa.kpr.utar.edu.my/', '2026-11-27'),
('E03', NULL, 'Sports Team Tryout – October 2026 trimester', '2026-10-27', '2026-11-06', 'Sports & Recreation Unit, Kampar', 'Tryouts for UTAR sports teams, held every trimester. Follow DSA social media for each sport’s schedule.', NULL, NULL, 'https://dsa.kpr.utar.edu.my/', '2026-11-27'),
('E04', NULL, 'Clubs & Societies Recruitment Drive (Kampar)', '2026-11-02', '2026-11-04', 'Kampar Campus', 'Meet the clubs and societies and sign up as a new member (Sungai Long: 3–5 Nov 2026).', NULL, NULL, 'https://dsa.kpr.utar.edu.my/', '2026-11-27'),
('E05', NULL, 'Additional bus trips for mid-term tests', '2026-11-23', '2026-11-26', 'UTAR bus routes', 'Extra bus trips on 23, 24 and 26 Nov 2026 for mid-term tests.', NULL, NULL, 'https://dsa.kpr.utar.edu.my/Bus-Services.php', '2026-11-27'),
('E06', NULL, 'Postgraduate Vehicle Sticker application opens', '2026-11-30', NULL, 'Online', 'Online vehicle sticker application for postgraduate students, October 2026 trimester.', NULL, NULL, 'https://dsa.kpr.utar.edu.my/', '2026-11-27'),
('E07', NULL, 'UTAR Bus Monthly Pass – December application', '2026-12-01', '2026-12-15', 'DSA, Kampar Campus', 'Monthly bus pass application and payment runs from the 1st to the 15th of every month.', NULL, NULL, 'https://dsa.kpr.utar.edu.my/', '2026-11-27');

-- --------------------------------------------------------

--
-- 表的结构 `campus_facility`
--

CREATE TABLE `campus_facility` (
  `facilityID` varchar(10) NOT NULL,
  `facilityName` varchar(150) NOT NULL,
  `campus` varchar(30) NOT NULL,
  `category` varchar(60) NOT NULL,
  `description` text NOT NULL,
  `location` varchar(150) DEFAULT NULL,
  `openingHours` varchar(255) DEFAULT NULL,
  `capacity` int(11) DEFAULT NULL,
  `attributes` text DEFAULT NULL,
  `photoURL` varchar(255) DEFAULT NULL,
  `virtualTourURL` varchar(255) DEFAULT NULL,
  `mapURL` varchar(255) DEFAULT NULL,
  `sourceURL` varchar(255) DEFAULT NULL,
  `dataCheckedAt` date DEFAULT '2026-11-27'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `campus_facility`
--

INSERT INTO `campus_facility` (`facilityID`, `facilityName`, `campus`, `category`, `description`, `location`, `openingHours`, `capacity`, `attributes`, `photoURL`, `virtualTourURL`, `mapURL`, `sourceURL`, `dataCheckedAt`) VALUES
('F01', 'Library', 'Kampar', 'Academic & Learning', 'The library occupies the first floor of the Library Block, with a cafeteria and an ATM on the lower ground floor. It offers bookable discussion rooms, a Reading Corner for small-group study, student computers with internet access, full Wi-Fi coverage, printing and photocopying, and free day-use lockers (borrow a key at the Circulation Desk).', 'Library Block (Block G)', 'Mon–Fri 8:00am–9:00pm · Sat–Sun 9:00am–5:00pm · Closed on public holidays. Reading Corner: daily 8:00am–11:00pm', NULL, NULL, 'images/facilities/F01.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Library%20UTAR%20Kampar', 'https://library.utar.edu.my/Opening-Hours.php', '2026-11-27'),
('F02', 'Learning Complex I', 'Kampar', 'Academic & Learning', 'Main teaching block with tutorial and lecture rooms (B001–B214) over three floors. The Department of General Services is on the ground floor and the IT Infrastructure and Support Centre (ITISC) counter is on the second floor.', 'Block B', NULL, NULL, NULL, 'images/facilities/F02.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Learning%20Complex%20I%20UTAR%20Kampar', 'https://utar.edu.my/Learning-Complex-I.php', '2026-11-27'),
('F03', 'Lecture Complex I', 'Kampar', 'Academic & Learning', 'Lecture hall building with the large IDK lecture halls used for lectures, talks and briefings. A cafeteria is located in the building.', 'Lecture Complex I', NULL, NULL, NULL, 'images/facilities/F03.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Lecture%20Complex%20I%20UTAR%20Kampar', 'https://utar.edu.my/Lecture-Complex-I.php', '2026-11-27'),
('F04', 'Dewan Tun Dr Ling Liong Sik', 'Kampar', 'Academic & Learning', 'Lecture hall building named after Tun Dr Ling Liong Sik, used for lectures and larger university events, with a cafeteria nearby.', 'Dewan Tun Dr Ling Liong Sik', NULL, NULL, NULL, 'images/facilities/F04.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Dewan%20Tun%20Dr%20Ling%20Liong%20Sik%20UTAR%20Kampar', 'https://utar.edu.my/Dewan-Tun-Dr-Ling-Liong-Sik.php', '2026-11-27'),
('F05', 'Faculty of Science', 'Kampar', 'Academic & Learning', 'Science teaching laboratories (D001–D220), lecture theatres DDK1–DDK5, the faculty general office and academic staff rooms. The building also has an open cafeteria and a KK Mart convenience store (open 6am–12 midnight daily).', 'Block D (FSC)', NULL, NULL, NULL, 'images/facilities/F05.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Faculty%20of%20Science%20UTAR%20Kampar', 'https://utar.edu.my/Faculty-of-Science.php', '2026-11-27'),
('F06', 'Faculty of Information & Communication Technology and IPSR Labs', 'Kampar', 'Academic & Learning', 'Home of the Faculty of ICT. The IPSR lab and an ATM are on the ground floor; the faculty general office and staff rooms are on the first floor. The Olive Place Cafe (7am–6pm, Mon–Sat) is in this building.', 'Block N (FICT)', NULL, NULL, NULL, 'images/facilities/F06.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Faculty%20of%20Information%20and%20Communication%20Technology%20UTAR%20Kampar', 'https://utar.edu.my/Faculty-of-Information-and-Communication-Technology-and-IPSR-Labs.php', '2026-11-27'),
('F07', 'Faculty of Engineering and Green Technology', 'Kampar', 'Academic & Learning', 'Faculty building for engineering and green technology programmes.', 'FEGT Building', NULL, NULL, NULL, 'images/facilities/F07.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Faculty%20of%20Engineering%20and%20Green%20Technology%20UTAR%20Kampar', 'https://utar.edu.my/Kampar-Campus.php', '2026-11-27'),
('F08', 'Engineering Workshop', 'Kampar', 'Academic & Learning', 'Workshop facility used for practical work in engineering programmes.', 'Engineering Workshop', NULL, NULL, NULL, 'images/facilities/F08.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Engineering%20Workshop%20UTAR%20Kampar', 'https://utar.edu.my/Engineering-Workshop.php', '2026-11-27'),
('F09', 'Faculty of Business and Finance', 'Kampar', 'Academic & Learning', 'Faculty building for business and finance programmes, with an open cafeteria serving light refreshments and ready meals.', 'Block H (FBF)', NULL, NULL, NULL, 'images/facilities/F09.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Faculty%20of%20Business%20and%20Finance%20UTAR%20Kampar', 'https://utar.edu.my/Kampar-Campus.php', '2026-11-27'),
('F10', 'Faculty of Arts and Social Science', 'Kampar', 'Academic & Learning', 'Faculty building for arts and social science programmes, which it shares with the Institute of Chinese Studies.', 'Block P (FAS)', NULL, NULL, NULL, 'images/facilities/F10.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Faculty%20of%20Arts%20and%20Social%20Science%20UTAR%20Kampar', 'https://utar.edu.my/Kampar-Campus.php', '2026-11-27'),
('F11', 'Student Pavilion I', 'Kampar', 'Student Services', 'The main student services hub. It houses the Department of Student Affairs (Room C113), International Student Services, Alumni Relations and Placement, Estates and Facilities, and Safety and Security. Also inside: UTAR Wellness Centre, a bookshop, the gymnasium, a Public Bank branch with ATM, an open cafeteria and ZUS Coffee.', 'Block C', 'DSA office: Mon–Fri 8:30am–5:30pm', NULL, NULL, 'images/facilities/F11.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Student%20Pavilion%20I%20UTAR%20Kampar', 'https://utar.edu.my/Student-Pavilion-I.php', '2026-11-27'),
('F12', 'Centre for Healthy Minds and Wellbeing', 'Kampar', 'Student Services', 'Free and confidential counselling for all UTAR students by counsellors registered with Lembaga Kaunselor Malaysia. Sessions are 50 minutes, by walk-in or online appointment. Also runs the Peer Helping and Peer Mentoring programmes, Happy M@il and self-enrichment workshops.', 'DSA, Student Pavilion I (Block C)', 'Mon–Fri 8:30am–5:30pm', NULL, NULL, 'images/facilities/F12.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Student%20Pavilion%20I%20UTAR%20Kampar', 'https://dsa.kpr.utar.edu.my/Centre-for-Healthy-Minds-and-Wellbeing.php', '2026-11-27'),
('F13', 'Heritage Hall', 'Kampar', 'Administration', 'Houses the Division of Programme Promotion and the Division of Admissions and Credit Evaluation (ground floor), plus the UTAR Gallery, IT Infrastructure and Support Centre, Centre for Extension Education and Centre for Foundation Studies offices on the upper floors.', 'Block A', NULL, NULL, NULL, 'images/facilities/F13.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Heritage%20Hall%20UTAR%20Kampar', 'https://utar.edu.my/Heritage-Hall.php', '2026-11-27'),
('F14', 'University Administration Block', 'Kampar', 'Administration', 'Administrative offices including the Division of Finance (where gym/sports complex coupons can be bought), Division of Examinations, Awards and Scholarships, the Registrar’s Office, Human Resource and Community & International Networking.', 'University Administration Block', NULL, NULL, NULL, 'images/facilities/F14.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=University%20Administration%20Block%20UTAR%20Kampar', 'https://utar.edu.my/University-Administration-Block.php', '2026-11-27'),
('F15', 'Gymnasium', 'Kampar', 'Sports & Recreation', 'Air-conditioned gym room with fitness equipment and an aerobic/dance room with mirrors. RM2.00 per 2-hour session (Touch ’n Go e-wallet or coupon), or a season pass: RM100 per long trimester, RM50 per short trimester, RM220 per year. Book online with your UTAR email.', 'Gym Room C108, Student Pavilion I', 'Mon–Fri 9:00am–7:15pm (5 two-hour sessions) · Closed Sat, Sun & public holidays · Wednesday 5:30–7:15pm: Ladies Session', NULL, NULL, 'images/facilities/F15.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Student%20Pavilion%20I%20UTAR%20Kampar', 'https://dsa.kpr.utar.edu.my/recreation-sports.php', '2026-11-27'),
('F16', 'Sports Complex & Running Routes', 'Kampar', 'Sports & Recreation', 'Indoor and outdoor facilities for basketball, volleyball, table tennis, badminton, dodgeball, and track & field. New on-campus running routes start from the Sports Complex Parking Zone and the East Gate parking area. Managed by the Sports & Recreation Unit (ext 2281).', 'Sports Complex', NULL, NULL, NULL, 'images/facilities/F16.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Sports%20Complex%20UTAR%20Kampar', 'https://dsa.kpr.utar.edu.my/Sports--and--Recreation-Unit.php', '2026-11-27'),
('F17', 'Cafeterias & Food Outlets', 'Kampar', 'Food & Dining', 'Open cafeterias in Student Pavilion I (Western, Malay, Chinese economy rice, noodles), Student Pavilion II (mixed rice, vegetarian, Chinese cold dish), FSC, the Library Block and FBF, plus push carts and cashless vending machines in most blocks.', 'Student Pavilion I & II, FSC, Library, FBF, FICT', 'Open cafeterias: Mon–Fri 7am–5pm · ZUS Coffee: Mon–Fri 9am–4:40pm · Olive Place Cafe: Mon–Sat 7am–6pm · KK Mart: daily 6am–12 midnight · Vending machines: 24/7', NULL, NULL, 'images/facilities/F17.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Cafeteria%20UTAR%20Kampar', 'https://dsa.kpr.utar.edu.my/Cafeterias.php', '2026-11-27'),
('F18', 'Student Pavilion II', 'Kampar', 'Food & Dining', 'Cafeteria building with mixed rice, vegetarian and Chinese cold dish & Thai tea stalls, plus a staff lounge.', 'Block K', 'Mon–Fri 7am–5pm', NULL, NULL, 'images/facilities/F18.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Student%20Pavilion%20II%20UTAR%20Kampar', 'https://dsa.kpr.utar.edu.my/Cafeterias.php', '2026-11-27'),
('F19', 'Bird Sanctuary', 'Kampar', 'Campus Landmarks', 'A bird sanctuary on the Kampar campus grounds.', 'Kampar Campus', NULL, NULL, NULL, 'images/facilities/F19.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Bird%20Sanctuary%20UTAR%20Kampar', 'https://utar.edu.my/Bird-Sanctuary.php', '2026-11-27'),
('F20', 'UTAR Gallery', 'Kampar', 'Campus Landmarks', 'The university art gallery, located on the first floor of Heritage Hall.', 'First floor, Heritage Hall', NULL, NULL, NULL, 'images/facilities/F20.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Heritage%20Hall%20UTAR%20Kampar', 'https://utar.edu.my/UTAR-Gallery.php', '2026-11-27'),
('F21', 'Bronze Sculptures', 'Kampar', 'Campus Landmarks', 'Outdoor bronze sculptures displayed on the campus grounds.', 'Kampar Campus', NULL, NULL, NULL, 'images/facilities/F21.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Bronze%20Sculptures%20UTAR%20Kampar', 'https://utar.edu.my/Bronze-Sculptures.php', '2026-11-27'),
('F22', 'KA Block', 'Sungai Long', 'Academic & Learning', 'Main teaching block with the reception, lecture theatres KG01–KG03, labs and tutorial rooms, the Multimedia Resource Centre, a display museum, bookstore and Taiwan Education Centre. The Faculty of Medicine and Health Sciences and the Faculty of Accountancy and Management are here; the Department of Student Affairs and Division of Finance counters are on the mezzanine.', 'KA Block (Ground – 8th floor)', NULL, NULL, NULL, 'images/facilities/F22.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KA%20Block%20UTAR%20Sungai%20Long', 'https://utar.edu.my/KA-Block.php', '2026-11-27'),
('F23', 'KB Block', 'Sungai Long', 'Academic & Learning', 'Ten-storey block housing the library, sport facilities and gym, the Student Activity Centre, a multipurpose hall, engineering and science labs, and the President’s and Registrar’s offices on the 10th floor.', 'KB Block (Ground – 10th floor)', NULL, NULL, NULL, 'images/facilities/F23.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://utar.edu.my/KB-Block.php', '2026-11-27'),
('F24', 'Mary KUOK Pick Hoo Library', 'Sungai Long', 'Academic & Learning', 'The Sungai Long campus library, with bookable discussion rooms, a Reading Corner, student computers, full Wi-Fi coverage, printing and photocopying, and day-use lockers (standard access code from the Circulation Desk).', '3A Floor, KB Block', 'Mon–Fri 8:00am–9:00pm · Sat–Sun 9:00am–5:00pm · Closed on public holidays. Reading Corner: daily 8:00am–11:00pm', NULL, NULL, 'images/facilities/F24.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=Library%20KB%20Block%20UTAR%20Sungai%20Long', 'https://library.utar.edu.my/Opening-Hours.php', '2026-11-27'),
('F25', 'Sport Facilities & Gym', 'Sungai Long', 'Sports & Recreation', 'Sport facilities and a gym on the first floor of KB Block, with a further gymnasium on the third floor of KA Block. Managed by the Sports & Recreational Unit of DSA Sungai Long.', '1st Floor, KB Block · Gymnasium: 3rd Floor, KA Block', NULL, NULL, NULL, 'images/facilities/F25.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://utar.edu.my/KB-Block.php', '2026-11-27'),
('F27', 'Multipurpose Hall', 'Sungai Long', 'Student Services', 'Large hall with a stage, stage lighting rig and three projection screens, used for talks, briefings, performances and university events.', 'Ground Floor, KB Block', NULL, NULL, NULL, 'images/facilities/F27.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://utar.edu.my/KB-Block.php', '2026-11-27'),
('F28', 'Centre for Healthy Minds & Wellbeing', 'Sungai Long', 'Student Services', 'Free counselling by counsellors registered with Lembaga Kaunselor Malaysia, plus career guidance, peer helping and mentoring and self-enrichment workshops. Walk in or make an appointment (ext 823/824, cgusl@utar.edu.my).', 'DSA, Ground Floor, KB Block', 'DSA office: Mon–Fri 8:30am–5:30pm', NULL, NULL, 'images/facilities/F28.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Centre_for_Healthy_Minds_-and-_Wellbeing.php', '2026-11-27'),
('F29', 'Cafeteria (KA Block)', 'Sungai Long', 'Food & Dining', 'The main student cafeteria, run by Bee 2 Tea Catering and Events, with a large seating hall on the KA Block mezzanine.', 'Mezzanine Floor, KA Block', 'Mon–Fri 7:00am–5:00pm', NULL, NULL, 'images/facilities/F29.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KA%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Cafeteria.php', '2026-11-27'),
('F30', 'Locker Rental', 'Sungai Long', 'Student Services', 'Lockers for rent: RM15 for 6 months or RM30 for 1 year, plus a refundable RM20 deposit. Contact Ms Chew, ext 829.', 'Ground Floor, KA Block · 1st Floor, KB Block', NULL, NULL, NULL, 'images/facilities/F30.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KA%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Locker_Rental.php', '2026-11-27'),
('F31', 'Campus Shuttle Bus', 'Sungai Long', 'Student Services', 'Shuttle routes to Bandar Sungai Long & Palm Walk, Bandar Mahkota Cheras, KTM Serdang and MRT Bukit Dukung. Track buses live in the JustNaik app.', 'Department of General Services, Room KB 512', 'Mon–Sat, except public holidays', NULL, NULL, 'images/facilities/F31.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://dgs.sl.utar.edu.my/Bus-Services.php', '2026-11-27'),
('F32', 'Mawang Cafe', 'Sungai Long', 'Food & Dining', 'Café on the KA Block mezzanine, and the only food outlet listed as open on weekends as well as weekday evenings.', 'Mezzanine Floor, KA Block', 'Mon–Fri 8:00am–8:00pm · Sat–Sun 9:00am–5:00pm', NULL, NULL, 'images/facilities/F32.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KA%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Cafeteria.php', '2026-11-27'),
('F33', '19 Refreshment Corner Mini Market', 'Sungai Long', 'Food & Dining', 'Mini market for snacks, drinks and daily essentials, open until 9pm every day.', '1st Floor, KB Block', 'Mon–Fri 7:00am–9:00pm · Sat–Sun 9:00am–9:00pm', NULL, NULL, 'images/facilities/F33.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Cafeteria.php', '2026-11-27'),
('F34', 'Push Cart (KB Block)', 'Sungai Long', 'Food & Dining', 'Food push cart run by NZ Mutiara Kasih Enterprise on the first floor of KB Block.', '1st Floor, KB Block', 'Mon–Fri 7:00am–5:00pm', NULL, NULL, 'images/facilities/F34.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Cafeteria.php', '2026-11-27'),
('F35', 'Uncle MWT @ Sg Long Kiosk', 'Sungai Long', 'Food & Dining', 'Food kiosk run by Dapur Nasi Ayam Hainan Uncle PTL on the third floor of KB Block.', '3rd Floor, KB Block', 'Mon–Fri 8:00am–6:00pm', NULL, NULL, 'images/facilities/F35.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Cafeteria.php', '2026-11-27'),
('F36', 'UTAR eStore', 'Sungai Long', 'Student Services', 'The university store in the KA Block North Lobby.', 'North Lobby, KA Block', NULL, NULL, NULL, 'images/facilities/F36.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KA%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Cafeteria.php', '2026-11-27'),
('F37', 'UTAR E-commerce Delivery Centre', 'Sungai Long', 'Student Services', 'Parcel collection point for online orders, in room KAG08 of KA Block.', 'KAG08, KA Block', 'Mon–Fri 10:00am–5:00pm', NULL, NULL, 'images/facilities/F37.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KA%20Block%20UTAR%20Sungai%20Long', 'https://dsa.sl.utar.edu.my/Cafeteria.php', '2026-11-27'),
('F38', 'Student Activity Centre', 'Sungai Long', 'Student Services', 'Open, high-ceilinged space with tables for group work and club activities; clubs set up event boards and promotion booths here.', '1st Floor, KB Block', NULL, NULL, NULL, 'images/facilities/F38.jpg', 'https://about.utar.edu.my/virtual-tour/utar-sungai-long-campus/', 'https://www.google.com/maps/search/?api=1&query=KB%20Block%20UTAR%20Sungai%20Long', 'https://utar.edu.my/KB-Block.php', '2026-11-27'),
('F39', 'Bamboo Pavilion', 'Kampar', 'Campus Landmarks', 'A woven bamboo shelter set among bamboo and shade trees on an open lawn, a quiet outdoor spot to sit between classes.', 'Bamboo Garden, Kampar Campus', NULL, NULL, NULL, 'images/facilities/F39.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Bamboo%20Pavilion%20UTAR%20Kampar', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', '2026-11-27'),
('F40', 'Agriculture Park – Animal Farm', 'Kampar', 'Academic & Learning', 'Covered animal farm with raised timber pens where goats are kept, used for practical classes in the agricultural and food science programmes.', 'Agriculture Park, Faculty of Science', NULL, NULL, NULL, 'images/facilities/F40.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Agriculture%20Park%20UTAR%20Kampar', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', '2026-11-27'),
('F41', 'Agriculture Park – Aquaculture Facility', 'Kampar', 'Academic & Learning', 'Open-sided shed with large circular and rectangular fish tanks and water-treatment equipment for aquaculture practicals and research.', 'Agriculture Park, Faculty of Science', NULL, NULL, NULL, 'images/facilities/F41.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Agriculture%20Park%20UTAR%20Kampar', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', '2026-11-27'),
('F42', 'Agriculture Park – Greenhouse', 'Kampar', 'Academic & Learning', 'Netted greenhouse with rows of potted crops grown on trellises, used for plant cultivation and crop science practicals.', 'Agriculture Park, Faculty of Science', NULL, NULL, NULL, 'images/facilities/F42.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Agriculture%20Park%20UTAR%20Kampar', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', '2026-11-27'),
('F43', 'Institute of Chinese Studies', 'Kampar', 'Academic & Learning', 'The institute for Chinese studies, housed in the Faculty of Arts and Social Science building. Its entrance and faculty general office are lined with Chinese calligraphy and paintings.', 'Block P (FAS building)', NULL, NULL, NULL, 'images/facilities/F43.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Institute%20of%20Chinese%20Studies%20UTAR%20Kampar', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', '2026-11-27'),
('F44', 'Campus Bus', 'Kampar', 'Student Services', 'UTAR buses link the campus with nearby residential areas such as Westlake Homes. The October 2026 trimester timetable runs from 26 Oct 2026, and the Department of General Services posts the route map, pit-stops and any cancellations on its Bus Service page. Track buses live in the JustNaik app (Google Play / App Store). Monthly bus passes are applied for and paid from the 1st to the 15th of each month.', 'Bus pit-stops around Kampar Campus (see route map)', NULL, NULL, NULL, 'images/facilities/F44.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Bus%20Stop%20UTAR%20Kampar', 'https://dgs.kpr.utar.edu.my/Bus_Service.php', '2026-11-27'),
('F45', 'Buggy Shuttle Service', 'Kampar', 'Student Services', 'Free electric buggies for all students and staff, running between key spots on campus. Pick-up points: (1) Learning Complex I, (2) FSc Block bus stop, (3) East Gate, (4) Administration Block bus stop, (5) Lecture Complex II near LDK 3, (6) FICT Block main entrance, (7) Zone Sport Complex. There is no service during rain; it resumes once the rain stops and the routes are safe. Students who are unwell can ask the driver for a one-way ride to UTAR Hospital and must arrange their own way back.', '7 pick-up points around Kampar Campus', 'Mon–Fri, excluding public holidays · October 2026 trimester schedule: 12 Oct – 31 Dec 2026', NULL, NULL, 'images/facilities/F45.jpg', 'https://about.utar.edu.my/virtual-tour/utar-kampar-campus/', 'https://www.google.com/maps/search/?api=1&query=Learning%20Complex%20I%20UTAR%20Kampar', 'https://dgs.kpr.utar.edu.my/Buggy_Service.php', '2026-11-27');

-- --------------------------------------------------------

--
-- 表的结构 `campus_nodes`
--

CREATE TABLE `campus_nodes` (
  `nodeID` int(11) NOT NULL,
  `nodeName` varchar(150) NOT NULL,
  `campus` varchar(30) NOT NULL,
  `aliases` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- 表的结构 `chat_log`
--

CREATE TABLE `chat_log` (
  `logID` bigint(20) NOT NULL,
  `predicted_intent` varchar(60) NOT NULL,
  `confidence` decimal(5,4) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `chat_log`
--

INSERT INTO `chat_log` (`logID`, `predicted_intent`, `confidence`, `created_at`) VALUES
(1, 'fee_query', 0.6200, '2026-12-05 07:20:07'),
(2, 'nlu_fallback', 0.2000, '2026-12-05 07:20:33'),
(3, 'nlu_fallback', 0.2000, '2026-12-05 07:20:43'),
(4, 'accommodation_search', 0.6200, '2026-12-05 07:20:52'),
(5, 'nlu_fallback', 0.2000, '2026-12-05 07:20:54'),
(6, 'nlu_fallback', 0.2000, '2026-12-05 07:20:57'),
(7, 'directions', 0.6200, '2026-12-05 07:20:58'),
(8, 'club_search', 0.6200, '2026-12-05 07:20:58'),
(9, 'emergency', 1.0000, '2026-12-05 07:21:44'),
(10, 'nlu_fallback', 0.2000, '2026-12-05 07:21:56');

-- --------------------------------------------------------

--
-- 表的结构 `clubs`
--

CREATE TABLE `clubs` (
  `club_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) DEFAULT NULL,
  `tags` varchar(255) DEFAULT NULL,
  `contact_email` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `clubs`
--

INSERT INTO `clubs` (`club_id`, `name`, `category`, `tags`, `contact_email`) VALUES
(1, 'UTAR Photography Society', 'Arts', 'photography,art,camera,outdoor', 'photo.club@utar.edu.my'),
(2, 'UTAR Outdoor & Hiking Club', 'Sports', 'hiking,outdoor,fitness,nature', 'hiking.club@utar.edu.my'),
(3, 'UTAR Computer Society', 'Technology', 'coding,programming,technology,ai,competition', 'cs.club@utar.edu.my');

-- --------------------------------------------------------

--
-- 表的结构 `departments`
--

CREATE TABLE `departments` (
  `dept_id` int(11) NOT NULL,
  `name` varchar(120) DEFAULT NULL,
  `handled_topic` varchar(50) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(80) DEFAULT NULL,
  `is_emergency` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `departments`
--

INSERT INTO `departments` (`dept_id`, `name`, `handled_topic`, `email`, `phone`, `is_emergency`) VALUES
(1, 'UTAR General Inquiry Desk', 'general', 'info@utar.edu.my', '+605-468-8888', 0),
(2, 'Department of Student Affairs (Hostel)', 'hostel', 'dsa.kpr@utar.edu.my', '+605-468-8888 ext 2280', 0),
(3, 'Department of Estates & Facilities', 'maintenance', 'def.kpr@utar.edu.my', '+605-468-8888 ext 2240', 0),
(4, 'Department of Student Affairs (Clubs)', 'clubs', 'clubs.kpr@utar.edu.my', '+605-468-8888 ext 2285', 0),
(5, 'UTAR Campus Security (24/7 Emergency)', 'emergency', 'security.kpr@utar.edu.my', '+605-468-8888 (Hotline: 016-223-3557)', 1);

-- --------------------------------------------------------

--
-- 表的结构 `events`
--

CREATE TABLE `events` (
  `event_id` int(11) NOT NULL,
  `club_id` int(11) DEFAULT NULL,
  `title` varchar(150) NOT NULL,
  `start_time` datetime DEFAULT NULL,
  `venue` varchar(100) DEFAULT NULL,
  `reg_link` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `events`
--

INSERT INTO `events` (`event_id`, `club_id`, `title`, `start_time`, `venue`, `reg_link`) VALUES
(1, 1, 'Campus Golden Hour Photo Walk', '2026-12-10 17:00:00', 'UTAR Lake Park', 'https://utar.edu.my/events/photowalk'),
(2, 2, 'Bukit Batu Putih Morning Hike', '2026-12-14 06:30:00', 'Main Gate Assembly', 'https://utar.edu.my/events/hike'),
(3, 3, 'UTAR Mini Hackathon 2026', '2026-12-18 09:00:00', 'Block N Computer Lab 1', 'https://utar.edu.my/events/hackathon');

-- --------------------------------------------------------

--
-- 表的结构 `facilities`
--

CREATE TABLE `facilities` (
  `facility_id` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) DEFAULT NULL,
  `building` varchar(100) DEFAULT NULL,
  `open_time` time DEFAULT NULL,
  `close_time` time DEFAULT NULL,
  `capacity` int(11) DEFAULT 50,
  `attributes` varchar(255) DEFAULT NULL,
  `photo_url` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `facilities`
--

INSERT INTO `facilities` (`facility_id`, `name`, `category`, `building`, `open_time`, `close_time`, `capacity`, `attributes`, `photo_url`) VALUES
('FAC01', 'Main Library Quiet Zone', 'study', 'Library', '08:00:00', '22:00:00', 120, 'quiet,aircond,wifi,power', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Leiden_University_Library%2C_Group_Study_Room.jpg/960px-Leiden_University_Library%2C_Group_Study_Room.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail'),
('FAC02', 'Block N Discussion Room', 'study', 'Block N', '08:00:00', '21:00:00', 30, 'aircond,wifi,group,power', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Leiden_University_Library%2C_Group_Study_Room.jpg/960px-Leiden_University_Library%2C_Group_Study_Room.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail'),
('FAC03', 'Campus Gymnasium', 'sports', 'Sports Complex', '07:00:00', '21:00:00', 50, 'indoor,aircond,gym', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Calhan_Colorado_High_School_Gymnasium_by_David_Shankbone.jpg/960px-Calhan_Colorado_High_School_Gymnasium_by_David_Shankbone.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail'),
('FAC04', 'Badminton Courts', 'sports', 'Sports Complex', '07:00:00', '22:00:00', 40, 'indoor,sports', 'https://placehold.co/400x200?text=Badminton+Courts'),
('FAC05', 'Computer Lab 1', 'laboratory', 'Block N', '08:30:00', '18:00:00', 45, 'aircond,wifi,computers,power', 'https://placehold.co/400x200?text=Computer+Lab+1'),
('FAC06', 'Student Pavilion Cafeteria', 'food', 'Student Pavilion', '07:30:00', '20:00:00', 200, 'seating,wifi,food', 'https://placehold.co/400x200?text=Student+Pavilion');

-- --------------------------------------------------------

--
-- 表的结构 `facility_status`
--

CREATE TABLE `facility_status` (
  `facilityID` varchar(10) NOT NULL,
  `state` enum('OPEN','BUSY','CLOSED','MAINTENANCE','UNKNOWN') NOT NULL DEFAULT 'UNKNOWN',
  `occupancy` int(11) DEFAULT NULL,
  `note` varchar(500) DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `updated_by` varchar(120) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- 表的结构 `facility_status_history`
--

CREATE TABLE `facility_status_history` (
  `historyID` bigint(20) NOT NULL,
  `facilityID` varchar(10) NOT NULL,
  `state` enum('OPEN','BUSY','CLOSED','MAINTENANCE','UNKNOWN') NOT NULL,
  `occupancy` int(11) DEFAULT NULL,
  `note` varchar(500) DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_by` varchar(120) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- 表的结构 `faq`
--

CREATE TABLE `faq` (
  `faqID` varchar(10) NOT NULL,
  `category` varchar(60) NOT NULL,
  `question` text NOT NULL,
  `answer` text NOT NULL,
  `sourceURL` varchar(255) DEFAULT NULL,
  `dataCheckedAt` date DEFAULT '2026-11-27'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `faq`
--

INSERT INTO `faq` (`faqID`, `category`, `question`, `answer`, `sourceURL`, `dataCheckedAt`) VALUES
('Q01', 'Accommodation', '[Both] Does UTAR provide accommodation for students?', 'Students live in private housing near campus. DSA publishes an Accommodation Listing for each campus showing the price range, distance from campus and facilities of each property. Use the Accommodation Finder on this site to filter and compare them.', 'https://dsa.kpr.utar.edu.my/Accommodation-Listing.php', '2026-11-27'),
('Q02', 'Accommodation', '[Both] How much should I budget per month?', 'DSA estimates monthly living expenses at about RM500–RM900 (accommodation, food, transport and books). Listed rooms near Kampar campus start from about RM170–RM300 per person; near Sungai Long they are about RM300–RM900.', 'https://dsa.kpr.utar.edu.my/Accommodation-Listing.php', '2026-11-27'),
('Q03', 'Accommodation', '[Both] Is UTAR responsible for my tenancy arrangement?', 'No. Once you take up a listed property, all arrangements are strictly between you and the landlord. UTAR is not responsible for problems, misunderstandings or accidents arising from the arrangement.', 'https://dsa.kpr.utar.edu.my/Accommodation-Listing.php', '2026-11-27'),
('Q04', 'Accommodation', '[Kampar] Is there help for students who cannot afford accommodation?', 'Yes. DSA Kampar offers free accommodation for needy students. Request the application form from Ms Serena Chai (chails@utar.edu.my) or call 05-468 8888 ext 2280.', 'https://dsa.kpr.utar.edu.my/Accommodation-Listing.php', '2026-11-27'),
('Q05', 'Accommodation', '[Sungai Long] Should I rent a partitioned room?', 'DSA advises against it. Partitioned rooms can have poor ventilation and electrical hazards, and may face demolition or eviction.', 'https://dsa.sl.utar.edu.my/Accommodation.php', '2026-11-27'),
('Q06', 'Accommodation', '[Kampar] I am a landlord. How do I list my property?', 'Listing is free. Email the form with a copy of your IC to dsa@utar.edu.my, or submit it at the DSA Office, Room C113, Student Pavilion I, Kampar Campus (05-468 8888 ext 2280).', 'https://dsa.kpr.utar.edu.my/Accommodation-Listing.php', '2026-11-27'),
('Q07', 'Campus Safety', '[Kampar] Who do I call in an emergency on campus?', 'Call the Department of Safety and Security (DSS) Emergency Hotline at 016-210 0863. It runs 24 hours, 7 days a week, for accidents, fire or smoke, intruders, medical emergencies or any danger to people or property.', 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('Q08', 'Campus Safety', '[Kampar] What should I do if someone is injured?', 'During office hours, report to DSS immediately; they will contact first aiders and arrange transport to the nearest clinic or hospital. After hours, call the emergency number posted on each floor or the nearest security guard. First aid kits are placed around campus under First Aid signage.', 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('Q09', 'Campus Safety', '[Kampar] Can I stay on campus after midnight?', 'You must inform the guard at the guard house. Between midnight and 6:00am, the guard records your name, department, room, extension, mobile number and time in/out.', 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('Q10', 'Campus Safety', '[Kampar] How do I report a suspicious person or an unauthorised promoter?', 'On campus, call DSS at 016-210 0863 or 05-468 8888 ext 2222. For incidents outside campus, contact DSA at 016-210 0864 or ext 2280.', 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('Q11', 'Campus Safety', '[Kampar] What should I do if I lose my belongings?', 'Report the loss to the Department of Safety and Security. You will be contacted if the item is found.', 'https://dsa.kpr.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q12', 'Campus Safety', '[Kampar] What if I think I am being scammed?', 'Call the National Scam Response Centre at 997 (8am–8pm), and check suspicious bank accounts or phone numbers at semakmule.rmp.gov.my.', 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('Q13', 'Campus Safety', '[Kampar] Am I covered by insurance as a local student?', 'Registered local students are covered by a Group Personal Accident policy for accidental death or permanent disablement. Notify the university no later than 14 days after an accident (DSA Kampar ext 2280, dsa@utar.edu.my).', 'https://dsa.kpr.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q14', 'Campus Safety', '[Kampar] Where can I ride or park my bicycle or e-bike?', 'Riding in building corridors is prohibited. Park only at designated bicycle racks; offenders may be clamped, fined or face disciplinary action.', 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('Q15', 'International Students', '[Both] What medical insurance do international students have?', 'International students are covered by an International Student Medical Insurance plan arranged through EMGS, covering outpatient, inpatient and hospitalisation within Malaysia only. See diss.utar.edu.my for details.', 'https://dsa.kpr.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q16', 'International Students', '[Both] Where is the International Student Services office?', 'In Kampar, the Department of International Student Services (DISS) is on the upper ground floor of Student Pavilion I (Block C), ext 2298/2554. At Sungai Long, call 03-9086 0288 ext 717/719/229 or email diss-sl@utar.edu.my.', 'https://utar.edu.my/Student-Pavilion-I.php', '2026-11-27'),
('Q17', 'International Students', '[Both] What does the Department of International Student Services (DISS) help with?', 'DISS runs a \"meet and greet\" and pick-up service for new students at the airport, handles new student pass applications and renewals, helps arrange accommodation, advises on living costs, health insurance, student bond, deposits and refunds, monitors academic performance and attendance, and runs orientation and briefings.', 'https://diss.utar.edu.my/Our_Services.php', '2026-11-27'),
('Q18', 'International Students', '[Both] Are there events for international students?', 'Yes. DISS organises free cultural events for international students, such as a Hari Raya Aidilfitri open house, a Chinese New Year celebration and a Global Iftar gathering, each with a free meal. Registration is first come, first served; announcements are posted on the DISS website and its social media.', 'https://diss.utar.edu.my/Events.php', '2026-11-27'),
('Q19', 'International Students', '[Both] Someone called claiming to be from immigration. What should I do?', 'It may be a scam targeting international students. Never share your passport number, bank details or personal data over the phone; official authorities do not ask for payment by phone. Contact DISS immediately if in doubt.', 'https://diss.utar.edu.my/', '2026-11-27'),
('Q20', 'International Students', '[Kampar] Are there communities for international students?', 'Yes. The International Friendship Society, UTAR China Student Association and Asian Cultural Society welcome international students. See the Clubs & Societies tab for their pages.', 'https://dsa.kpr.utar.edu.my/Clubs--and--Societies-List.php', '2026-11-27'),
('Q21', 'Facilities & Sports', '[Kampar] What are the library opening hours?', 'Mon–Fri 8:00am–9:00pm and Sat–Sun 9:00am–5:00pm; closed on public holidays. The Reading Corner is open daily 8:00am–11:00pm, including public holidays.', 'https://library.utar.edu.my/Opening-Hours.php', '2026-11-27'),
('Q22', 'Facilities & Sports', '[Kampar] How much does it cost to use the gym?', 'RM2.00 per 2-hour session, paid by Touch ’n Go e-wallet at Gym Room C108 or with a coupon from the Division of Finance. Season passes cost RM100 (long trimester), RM50 (short trimester) or RM220 (whole year).', 'https://dsa.kpr.utar.edu.my/recreation-sports.php', '2026-11-27'),
('Q23', 'Facilities & Sports', '[Kampar] Is there a dress code for the gym and courts?', 'Yes. Wear sports attire and proper sports shoes (no slippers, sandals or bare feet). Jeans, skirts and restrictive clothing are not allowed, and bringing a towel is encouraged.', 'https://dsa.kpr.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q24', 'Facilities & Sports', '[Kampar] How can I represent UTAR in sports?', 'Team tryouts are held every trimester. Watch DSA social media or contact the Sports & Recreation Unit (ext 2281) for schedules.', 'https://dsa.kpr.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q25', 'Counselling & Well-being', '[Kampar] Is counselling free?', 'Yes. All counselling services by the Centre for Healthy Minds and Wellbeing are free and confidential for UTAR students.', 'https://dsa.kpr.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q26', 'Counselling & Well-being', '[Kampar] How do I make a counselling appointment?', 'Walk in to the DSA office (Mon–Fri, 8:30am–5:30pm) or book online at tinyurl.com/chmwkpronlineappt. A counsellor will contact you within 3 working days of your intake form.', 'https://dsa.kpr.utar.edu.my/Centre-for-Healthy-Minds-and-Wellbeing.php', '2026-11-27'),
('Q27', 'Clubs & Activities', '[Kampar] How do I join a club or society?', 'Each intake has a Clubs & Societies Recruitment Drive (Kampar: 2–4 Nov 2026 for the October intake). You can also contact clubs directly through their pages in the Clubs & Societies list.', 'https://dsa.kpr.utar.edu.my/', '2026-11-27'),
('Q28', 'Clubs & Activities', '[Kampar] How do I start a new club?', 'Follow Regulation XIV. Submit the preliminary registration application, pro-tem committee list and meeting documents to the Student Affairs Committee. Approved societies receive a recognition notice from DSA.', 'https://dsa.kpr.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q29', 'Student Services', '[Sungai Long] How do I apply for or replace my student ID card?', 'You can apply only after your tuition fees are fully paid, or if you are on the instalment scheme. Ask at the Department of Student Affairs (DSA) for the application details.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q30', 'Student Services', '[Sungai Long] Can I transfer, alter or re-write my UTAR vehicle sticker?', 'No. Student vehicle stickers cannot be transferred to anyone else, and altering one leads to disciplinary action. If the writing is unclear or has rubbed off, bring the sticker to DSA to have it amended instead of re-writing it yourself.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q31', 'Student Services', '[Sungai Long] My vehicle is being repaired. Can I move my sticker to another vehicle?', 'No. The sticker belongs to the registered vehicle number. Get a temporary pass letter from DSA instead; it is valid for 2 weeks and only one is issued per student per trimester. If you are changing vehicles, renew the sticker for RM5.00.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q32', 'Student Services', '[Sungai Long] What should I do if I lose my car or motorbike sticker?', 'Submit a vehicle application form together with a formal letter to DSA asking for a new sticker. A reissue fee of RM5.00 applies.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q33', 'Student Services', '[Sungai Long] What vehicle passes are available?', 'There are three: the student vehicle parking sticker, the Night Pass (valid after 6:00pm), and the Final Year Project Pass for final-year science or engineering research students, which needs the supervisor\'s recommendation and the Faculty Dean\'s approval. At Sungai Long, passes are handled by the Department of Safety and Security (DSS).', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q34', 'Campus Safety', '[Sungai Long] What should I do if I lose my personal items?', 'Report the loss to the Department of Safety and Security (DSS). You will be contacted if the item is found.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q35', 'Campus Safety', '[Sungai Long] Can I claim insurance for an accident that happens before the trimester starts?', 'Local students can. The Group Personal Accident Insurance covers them 24/7 worldwide, including during trimester breaks, inside or outside UTAR. International students are covered by the AIA International Student Medical Insurance arranged through EMGS, for outpatient, inpatient and hospitalisation within Malaysia only.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q36', 'Clubs & Activities', '[Sungai Long] How do we start a club or society?', 'Follow Regulation XIV (Societies and Student Activities). Submit the preliminary registration application, the pro-tem executive committee list, the advisor recommendation, the notice of meeting and the meeting minutes. The Student Affairs Committee (SAC) reviews them, and successful societies receive a notice of recognition from DSA.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q37', 'Clubs & Activities', '[Sungai Long] How do we write a club or society constitution?', 'The pro-tem committee drafts a constitution following DSA\'s guidelines. There are separate templates for course-based and non-course-based student societies.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q38', 'Clubs & Activities', '[Sungai Long] How can a club get funding for its events?', 'Through fund-raising with external organisations or authorities, or through sponsorship in money or in kind. Get prior approval from the Head of Student Affairs before signing any agreement or contract with an external organisation.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q39', 'Clubs & Activities', '[Sungai Long] How do we write a sponsorship letter?', 'Use DSA\'s sponsorship letter and sponsorship appreciation letter formats. The letter must be checked by a Languages and Linguistics lecturer before it is sent.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q40', 'Clubs & Activities', '[Sungai Long] How can we advertise our club or society events?', 'Ask DSA to post the event on its Facebook page and event calendar, post on your own club website or Facebook page, send details by email, WhatsApp or Messenger, ask for a post on the UTAR Portal, or run a booth or information table on campus.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q41', 'Clubs & Activities', '[Sungai Long] How do I contact the DSA officer in charge of clubs or sports?', 'Visit the DSA office during office hours and speak to an officer from the Clubs & Societies Unit or the Sports & Recreation Unit.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q42', 'Clubs & Activities', '[Sungai Long] What is the Outstanding Club & Society Award?', 'It recognises a club or society committee that performed excellently during its elected term. DSA publishes the award criteria.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q43', 'Clubs & Activities', '[Sungai Long] What is the Outstanding Leadership Award?', 'It rewards students in significant leadership roles, such as the chair or vice-chair of a registered club or society, a university committee or project committee, or the UTAR Student Representative Council. Winners receive a challenge trophy, RM200 cash and a certificate. The Student Affairs Committee recommends the winner, the SMC approves, and the award is announced at the UTAR Ball.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q44', 'Counselling & Well-being', '[Sungai Long] Do I need to pay for counselling?', 'No. All counselling and guidance services are free of charge.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q45', 'Counselling & Well-being', '[Sungai Long] How do I make a counselling appointment?', 'An appointment is needed. Call ext 823/824, walk in to the DSA office (Ground Floor, Block KB), email cgusl@utar.edu.my, or message the UTAR Counseling and Guidance Unit on Facebook Messenger.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q46', 'Counselling & Well-being', '[Sungai Long] What can counselling help with?', 'Anything you want to talk through, whether you want to explore your thoughts and feelings or resolve a problem. Common topics include addiction, bereavement, bullying, illness, mental health, relationships and trauma.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q47', 'Counselling & Well-being', '[Sungai Long] How does counselling help, and is it confidential?', 'A counsellor listens, helps you work through your thoughts and feelings, and helps you find possible solutions. Sessions are private and confidential, except in certain circumstances.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q48', 'Counselling & Well-being', '[Sungai Long] Is counselling available for disciplinary cases?', 'Yes. Counselling is offered for disciplinary cases as well as to students who come voluntarily, and it is private and confidential.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27'),
('Q49', 'Counselling & Well-being', '[Sungai Long] Do I have to attend every counselling session?', 'No. The number of sessions depends on your needs and is voluntary. You can agree on how many sessions you want and end them with prior notice.', 'https://dsa.sl.utar.edu.my/Frequently_Asked_Questions.php', '2026-11-27');

-- --------------------------------------------------------

--
-- 表的结构 `faqs`
--

CREATE TABLE `faqs` (
  `faq_id` int(11) NOT NULL,
  `category` varchar(50) DEFAULT NULL,
  `question` varchar(255) DEFAULT NULL,
  `answer` text DEFAULT NULL,
  `source_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `faqs`
--

INSERT INTO `faqs` (`faq_id`, `category`, `question`, `answer`, `source_url`) VALUES
(1, 'HOSTEL', 'How do I find student hostels near UTAR Kampar?', 'UTAR DSA maintains an off-campus accommodation list covering Westlake Homes, Taman Bandar Baru, and Kampar Putra.', 'https://dsa.utar.edu.my'),
(2, 'SECURITY', 'What are the campus safety rules at night?', 'Carry your student ID after 10 PM, walk along well-lit paths, and contact the 24/7 Campus Security desk for escort assistance.', 'https://utar.edu.my/security');

-- --------------------------------------------------------

--
-- 表的结构 `programmes`
--

CREATE TABLE `programmes` (
  `programme_id` varchar(10) NOT NULL,
  `name` varchar(150) NOT NULL,
  `level` varchar(20) NOT NULL,
  `category` varchar(120) DEFAULT NULL,
  `campus` varchar(60) NOT NULL,
  `duration_years` decimal(3,1) NOT NULL,
  `total_fee_local_rm` decimal(10,2) NOT NULL,
  `fixed_fees_rm` decimal(8,2) NOT NULL,
  `total_fee_intl` decimal(10,2) DEFAULT NULL,
  `intl_currency` varchar(3) DEFAULT NULL,
  `intakes` varchar(40) DEFAULT NULL,
  `fee_note` text DEFAULT NULL,
  `source_url` varchar(255) DEFAULT NULL,
  `date_accessed` date DEFAULT NULL,
  `source_type` varchar(20) DEFAULT NULL,
  `status` varchar(160) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `programmes`
--

INSERT INTO `programmes` (`programme_id`, `name`, `level`, `category`, `campus`, `duration_years`, `total_fee_local_rm`, `fixed_fees_rm`, `total_fee_intl`, `intl_currency`, `intakes`, `fee_note`, `source_url`, `date_accessed`, `source_type`, `status`) VALUES
('P001', 'Bachelor of Computer Science (Honours)', 'Bachelor', 'Faculty of Information and Communication Technology (FICT)', 'Kampar', 3.0, 58500.00, 1209.00, 82050.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/computer-science.php', '2026-11-24', 'official', 'official page checked'),
('P002', 'Foundation in Science', 'Foundation', 'Centre for Foundation Studies', 'Kampar/Sungai Long', 1.0, 14850.00, 1209.00, 28250.00, 'RM', 'Jan/Jun/Oct', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/foundation-in-science.php', '2026-11-24', 'official', 'official page checked'),
('P003', 'Bachelor of Technology (Honours) in Electronic Systems', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 3.0, 59850.00, 1209.00, 83700.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; Work-based Learning fee (non-WBL: RM62,600 local / RM86,950 intl); intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/electronic-systems.php', '2026-11-24', 'official', 'official page checked'),
('P004', 'Bachelor of Telecommunications Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71600.00, 1209.00, 98300.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/telecommunications-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P005', 'Bachelor of Accounting (Honours)', 'Bachelor', 'Faculty of Accountancy and Management (FAM)', 'Sungai Long', 3.5, 58450.00, 1209.00, 82250.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/accounting.php', '2026-11-24', 'official', 'official page checked'),
('P006', 'Bachelor of Civil Engineering (Environmental) with Honours', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 4.0, 72100.00, 1209.00, 98650.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/environmental-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P007', 'Bachelor of Business Administration (Honours)', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 54400.00, 1209.00, 76650.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/business-administration.php', '2026-11-24', 'official', 'official page checked'),
('P008', 'Bachelor of Business Administration (Honours) Banking and Finance', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 55700.00, 1209.00, 78250.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/banking-finance.php', '2026-11-24', 'official', 'official page checked'),
('P009', 'Bachelor of Business Administration (Honours) Entrepreneurship', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 55800.00, 1209.00, 78450.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/entrepreneurship.php', '2026-11-24', 'official', 'official page checked'),
('P010', 'Bachelor of Business Administration (Honours) with Healthcare Management', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 57850.00, 1209.00, 80750.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/healthcare-management.php', '2026-11-24', 'official', 'official page checked'),
('P011', 'Bachelor in Logistics and Supply Chain Management (Honours)', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 57450.00, 1209.00, 80450.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/LSC.php', '2026-11-24', 'official', 'official page checked'),
('P012', 'Bachelor of Business Administration (Honours) Retail Management', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 55100.00, 1209.00, 77550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/retail-management.php', '2026-11-24', 'official', 'official page checked'),
('P013', 'Bachelor of Business Administration (Honours) (Risk Management)', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 56400.00, 1209.00, 79100.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/risk-management.php', '2026-11-24', 'official', 'official page checked'),
('P014', 'Bachelor of Business Administration (Honours) (Tourism Destination Marketing)', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 55800.00, 1209.00, 78450.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/tourism-destination-marketing.php', '2026-11-24', 'official', 'official page checked'),
('P015', 'Bachelor of Commerce (Honours) Accounting', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 56350.00, 1209.00, 79050.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/commerce-accounting.php', '2026-11-24', 'official', 'official page checked'),
('P016', 'Bachelor in Financial Economics Analytics (Honours)', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 54450.00, 1209.00, 76550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/financial-economics.php', '2026-11-24', 'official', 'official page checked'),
('P017', 'Bachelor of Economics (Honours) Global Economics', 'Bachelor', 'Faculty of Accountancy and Management (FAM)', 'Sungai Long', 3.0, 55500.00, 1209.00, 78150.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/global-economics.php', '2026-11-24', 'official', 'official page checked'),
('P018', 'Bachelor of Finance (Honours)', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 54450.00, 1209.00, 76850.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/finance.php', '2026-11-24', 'official', 'official page checked'),
('P019', 'Bachelor of Finance (Financial Technology) with Honours', 'Bachelor', 'Faculty of Accountancy and Management (FAM)', 'Sungai Long', 3.0, 57800.00, 1209.00, 81000.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/financial-technology.php', '2026-11-24', 'official', 'official page checked'),
('P020', 'Bachelor of International Business (Honours)', 'Bachelor', 'Faculty of Accountancy and Management (FAM)', 'Sungai Long', 3.0, 56700.00, 1209.00, 79650.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/international-business.php', '2026-11-24', 'official', 'official page checked'),
('P021', 'Bachelor of Marketing (Honours)', 'Bachelor', 'Teh Hong Piow Faculty of Business and Finance (THP FBF)', 'Kampar', 3.0, 54300.00, 1209.00, 76550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/marketing.php', '2026-11-24', 'official', 'official page checked'),
('P022', 'Bachelor of Science (Honours) Logistics and International Shipping', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 58400.00, 1209.00, 81900.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/logistics-international-shipping.php', '2026-11-24', 'official', 'official page checked'),
('P023', 'Bachelor of Arts (Honours) Applied Chinese Language', 'Bachelor', 'Faculty of Chinese Studies (FCS)', 'Sungai Long', 3.0, 57050.00, 1209.00, 80200.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/ACL.php', '2026-11-24', 'official', 'official page checked'),
('P024', 'Bachelor of Arts (Honours) Chinese Studies', 'Bachelor', 'Faculty of Chinese Studies (FCS)', 'Kampar', 3.0, 54850.00, 1209.00, 77550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/chinese-studies.php', '2026-11-24', 'official', 'official page checked'),
('P025', 'Bachelor of Arts (Honours) Digital Animation', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 59050.00, 1209.00, 82750.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/digital-animation.php', '2026-11-24', 'official', 'official page checked'),
('P026', 'Bachelor of Education in Teaching English as a Second Language (TESL) with Honours', 'Bachelor', 'Faculty of Education (FEd)', 'Kampar', 3.0, 55250.00, 1209.00, 78150.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/english-education.php', '2026-11-24', 'official', 'official page checked'),
('P027', 'Bachelor of Arts (Honours) English Language', 'Bachelor', 'Faculty of Arts and Social Science (FAS)', 'Kampar', 3.0, 54300.00, 1209.00, 76850.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/english-language.php', '2026-11-24', 'official', 'official page checked'),
('P028', 'Bachelor of Arts (Honours) Game Design', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 59650.00, 1209.00, 83500.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/game-design.php', '2026-11-24', 'official', 'official page checked'),
('P029', 'Bachelor of Arts (Honours) Graphic Design and Multimedia', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 59550.00, 1209.00, 83400.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/graphic-design-multimedia.php', '2026-11-24', 'official', 'official page checked'),
('P030', 'Bachelor of Arts (Honours) Journalism in Chinese Media', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 56650.00, 1209.00, 79700.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/journalism-chinese-media.php', '2026-11-24', 'official', 'official page checked'),
('P031', 'Bachelor of Communication (Honours) Advertising', 'Bachelor', 'Faculty of Arts and Social Science (FAS)', 'Kampar', 3.0, 56550.00, 1209.00, 79550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/advertising.php', '2026-11-24', 'official', 'official page checked'),
('P032', 'Bachelor of Communication (Honours) Broadcasting', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 56950.00, 1209.00, 80000.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/broadcasting.php', '2026-11-24', 'official', 'official page checked'),
('P033', 'Bachelor of Communication (Honours) Journalism', 'Bachelor', 'Faculty of Arts and Social Science (FAS)', 'Kampar', 3.0, 56000.00, 1209.00, 78900.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/journalism.php', '2026-11-24', 'official', 'official page checked'),
('P034', 'Bachelor of Communication (Honours) Public Relations', 'Bachelor', 'Faculty of Arts and Social Science (FAS)', 'Kampar', 3.0, 56150.00, 1209.00, 79050.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/public-relations.php', '2026-11-24', 'official', 'official page checked'),
('P035', 'Bachelor in Corporate Communication (Honours)', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 56850.00, 1209.00, 79950.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/corporate-communication.php', '2026-11-24', 'official', 'official page checked'),
('P036', 'Bachelor of Early Childhood Education (Honours)', 'Bachelor', 'Faculty of Education (FEd)', 'Sungai Long', 3.0, 55250.00, 1209.00, 78150.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/early-childhood-education.php', '2026-11-24', 'official', 'official page checked'),
('P037', 'Bachelor in Creative Media (Honours)', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 56950.00, 1209.00, 80050.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/media-creative-studies.php', '2026-11-24', 'official', 'official page checked'),
('P038', 'Bachelor of Science (Honours) Game Development', 'Bachelor', 'Faculty of Creative Industries (FCI)', 'Sungai Long', 3.0, 58650.00, 1209.00, 82300.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/game-development.php', '2026-11-24', 'official', 'official page checked'),
('P039', 'Bachelor of Social Science (Honours) Guidance and Counselling', 'Bachelor', 'Faculty of Arts and Social Science (FAS)', 'Kampar', 4.0, 56150.00, 1209.00, 78500.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/guidance-counselling.php', '2026-11-24', 'official', 'official page checked'),
('P040', 'Bachelor of Social Science (Honours) Psychology', 'Bachelor', 'Faculty of Arts and Social Science (FAS)', 'Kampar', 3.0, 57550.00, 1209.00, 80750.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/psychology.php', '2026-11-24', 'official', 'official page checked'),
('P041', 'Bachelor of Chinese Medicine (Honours)', 'Bachelor', 'M. Kandiah Faculty of Medicine and Health Science (MK FMHS)', 'Sungai Long', 5.0, 113700.00, 1209.00, 147650.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/chinese-medicine.php', '2026-11-24', 'official', 'official page checked'),
('P042', 'Bachelor of Medicine and Bachelor of Surgery (M.B.B.S.)', 'Bachelor', 'M. Kandiah Faculty of Medicine and Health Science (MK FMHS)', 'Sungai Long', 5.0, 320950.00, 1209.00, 393750.00, 'RM', 'Oct', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/medicine-surgery.php', '2026-11-24', 'official', 'official page checked'),
('P043', 'Bachelor of Nursing (Honours)', 'Bachelor', 'M. Kandiah Faculty of Medicine and Health Science (MK FMHS)', 'Sungai Long', 4.0, 76050.00, 1209.00, 102750.00, 'RM', 'Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/nursing.php', '2026-11-24', 'official', 'official page checked'),
('P044', 'Bachelor of Physiotherapy (Honours)', 'Bachelor', 'M. Kandiah Faculty of Medicine and Health Science (MK FMHS)', 'Sungai Long', 4.0, 84850.00, 1209.00, 114000.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/physiotherapy.php', '2026-11-24', 'official', 'official page checked'),
('P045', 'Bachelor of Science (Honours) Agricultural Science', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 63600.00, 1209.00, 88200.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/agricultural-science.php', '2026-11-24', 'official', 'official page checked'),
('P046', 'Bachelor of Science (Honours) Biochemistry', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 63600.00, 1209.00, 88200.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/biochemistry.php', '2026-11-24', 'official', 'official page checked'),
('P047', 'Bachelor of Science (Honours) Biomedical Science', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.5, 66300.00, 1209.00, 90900.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/biomedical-science.php', '2026-11-24', 'official', 'official page checked'),
('P048', 'Bachelor of Science (Honours) Biotechnology', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 63650.00, 1209.00, 88250.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/biotechnology.php', '2026-11-24', 'official', 'official page checked'),
('P049', 'Bachelor of Science (Honours) Chemistry', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 63650.00, 1209.00, 87850.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/chemistry.php', '2026-11-24', 'official', 'official page checked'),
('P050', 'Bachelor of Science (Honours) Dietetics', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 4.0, 72200.00, 1209.00, 98750.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/dietetics.php', '2026-11-24', 'official', 'official page checked'),
('P051', 'Bachelor of Science (Honours) Occupational Safety and Health with Environmental Health', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 3.5, 64300.00, 1209.00, 88550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/OSHEH.php', '2026-11-24', 'official', 'official page checked'),
('P052', 'Bachelor of Science (Honours) Food Science', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 63600.00, 1209.00, 88200.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/food-science.php', '2026-11-24', 'official', 'official page checked'),
('P053', 'Bachelor of Plantation Technology (Management) with Honours', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 62650.00, 1209.00, 87000.00, 'RM', 'Jan/Jun/Oct', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/Plantation_Management.php', '2026-11-24', 'official', 'official page checked'),
('P054', 'Bachelor of Information Systems (Honours) (Business Information Systems)', 'Bachelor', 'Faculty of Information and Communication Technology (FICT)', 'Kampar', 3.0, 58400.00, 1209.00, 81950.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/business-information-system.php', '2026-11-24', 'official', 'official page checked'),
('P055', 'Bachelor of Information Systems (Honours) (Digital Economy Technology)', 'Bachelor', 'Faculty of Information and Communication Technology (FICT)', 'Kampar', 3.0, 57250.00, 1209.00, 80400.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/digital-economy-technology.php', '2026-11-24', 'official', 'official page checked'),
('P056', 'Bachelor of Information Systems (Honours) (Information Systems Engineering)', 'Bachelor', 'Faculty of Information and Communication Technology (FICT)', 'Kampar', 3.0, 58450.00, 1209.00, 81950.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/information-systems-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P057', 'Bachelor of Information Technology (Honours) (Communications and Networking)', 'Bachelor', 'Faculty of Information and Communication Technology (FICT)', 'Kampar', 3.0, 58050.00, 1209.00, 81450.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/communications-networking.php', '2026-11-24', 'official', 'official page checked'),
('P058', 'Bachelor of Information Technology (Honours) (Computer Engineering)', 'Bachelor', 'Faculty of Information and Communication Technology (FICT)', 'Kampar', 3.0, 58500.00, 1209.00, 82050.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/computer-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P059', 'Bachelor of Information Technology (Honours) (Industrial Intelligent Systems)', 'Bachelor', 'Faculty of Information and Communication Technology (FICT)', 'Kampar', 3.0, 58050.00, 1209.00, 81450.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; Work-based Learning programme; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/industrial-intelligent-systems.php', '2026-11-24', 'official', 'official page checked'),
('P060', 'Bachelor of Science (Honours) Actuarial Science', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 3.0, 58900.00, 1209.00, 82500.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/actuarial-science.php', '2026-11-24', 'official', 'official page checked'),
('P061', 'Bachelor of Science (Honours) Applied Mathematics with Computing', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 3.0, 59450.00, 1209.00, 83250.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/applied-math-computing.php', '2026-11-24', 'official', 'official page checked'),
('P062', 'Bachelor of Science (Honours) Financial Mathematics', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 3.0, 58700.00, 1209.00, 82250.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/financial-math.php', '2026-11-24', 'official', 'official page checked'),
('P063', 'Bachelor of Software Engineering (Honours)', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 3.0, 56900.00, 1209.00, 80050.00, 'RM', 'Jan/Jun/Oct', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/software-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P064', 'Bachelor of Software Engineering (Honours) - 2u2i Mode', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 3.0, 56900.00, 1209.00, 80050.00, 'RM', 'Jan/Jun/Oct', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/SE_2u2i.php', '2026-11-24', 'official', 'official page checked'),
('P065', 'Bachelor of Science (Honours) Statistical Computing and Decision Analytics', 'Bachelor', 'Faculty of Science (FSc)', 'Kampar', 3.0, 58950.00, 1209.00, 82600.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/statistical-computing-operations-research.php', '2026-11-24', 'official', 'official page checked'),
('P066', 'Bachelor of Biomedical Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71800.00, 1209.00, 98550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/biomedical-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P067', 'Bachelor of Building and Property Management (Honours)', 'Bachelor', 'Faculty of Accountancy and Management (FAM)', 'Sungai Long', 3.0, 55500.00, 1209.00, 78150.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/building-property-management.php', '2026-11-24', 'official', 'official page checked'),
('P068', 'Bachelor of Chemical Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71800.00, 1209.00, 98550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/chemical-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P069', 'Bachelor of Chemical Engineering (Process) with Honours', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 4.0, 72100.00, 1209.00, 98650.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/petrochemical-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P070', 'Bachelor of Civil Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71800.00, 1209.00, 98550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/civil-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P071', 'Bachelor of Electrical and Electronic Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71600.00, 1209.00, 98300.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/electrical-electronic-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P072', 'Bachelor of Electronics Engineering with Honours', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 4.0, 71950.00, 1209.00, 98500.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/electronic-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P073', 'Bachelor of Engineering (Honours) Industrial Engineering', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 4.0, 71700.00, 1209.00, 98150.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/industrial-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P074', 'Bachelor of Materials Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71800.00, 1209.00, 98550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/materials-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P075', 'Bachelor of Mechanical Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71800.00, 1209.00, 98550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/mechanical-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P076', 'Bachelor of Mechatronics Engineering with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 71800.00, 1209.00, 98550.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/mechatronics-engineering.php', '2026-11-24', 'official', 'official page checked'),
('P077', 'Bachelor of Technology (Honours) in Industrial Management', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 3.0, 56950.00, 1209.00, 80100.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; Work-based Learning fee (non-WBL: RM58,950 local / RM82,450 intl); intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/industrial-management.php', '2026-11-24', 'official', 'official page checked'),
('P078', 'Bachelor of Science (Honours) Architecture', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 3.0, 63600.00, 1209.00, 85100.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/architecture.php', '2026-11-24', 'official', 'official page checked'),
('P079', 'Bachelor of Science (Honours) Physics', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 3.0, 62000.00, 1209.00, 83700.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/physics.php', '2026-11-24', 'official', 'official page checked'),
('P080', 'Bachelor in Quantity Surveying with Honours', 'Bachelor', 'Lee Kong Chian Faculty of Engineering and Science (LKCFES)', 'Sungai Long', 4.0, 65200.00, 1209.00, 90400.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/quantity-surveying.php', '2026-11-24', 'official', 'official page checked'),
('P081', 'Bachelor of Technology (Honours) Construction Management', 'Bachelor', 'Faculty of Engineering and Green Technology (FEGT)', 'Kampar', 3.0, 63700.00, 1209.00, 88350.00, 'RM', 'Feb/Jun/Nov', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/construction-management.php', '2026-11-24', 'official', 'official page checked'),
('P082', 'Foundation in Arts', 'Foundation', 'Centre for Foundation Studies', 'Kampar/Sungai Long', 1.0, 14350.00, 1209.00, 27700.00, 'RM', 'Jan/Jun/Oct', 'May vary by 10%; intl fee EXCLUDES 6% SST; Fixed fees RM1,209 from 2022 UTAR guide (outdated, to verify)', 'https://study.utar.edu.my/foundation-in-arts.php', '2026-11-24', 'official', 'official page checked'),
('P083', 'Postgraduate Diploma in Data Science', 'Postgraduate', 'Postgraduate Diploma', 'Kampar', 1.0, 17172.00, 0.00, 31710.00, 'RM', 'Jan/May/Sep', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM18,344 local / RM33,370 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PGDipDMA_PK.php', '2026-11-24', 'official', 'official page checked'),
('P084', 'Master of Business Administration (Corporate Management)', 'Postgraduate', 'Masters by Coursework', 'Kampar', 1.0, 27340.00, 0.00, 44956.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM28,512 local / RM46,616 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MBACM.php', '2026-11-24', 'official', 'official page checked'),
('P085', 'Master in Data Science', 'Postgraduate', 'Masters by Coursework', 'Kampar', 1.5, 23344.00, 0.00, 39870.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM23,344 local / RM39,870 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MDMA_PK.php', '2026-11-24', 'official', 'official page checked'),
('P086', 'Master of Environmental Technology', 'Postgraduate', 'Masters by Coursework', 'Kampar', 1.0, 21672.00, 0.00, 33170.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM22,844 local / RM39,220 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/met.php', '2026-11-24', 'official', 'official page checked'),
('P087', 'Master of Sustainable Construction Management', 'Postgraduate', 'Masters by Coursework', 'Kampar', 1.0, 21672.00, 0.00, 37560.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM22,844 local / RM39,220 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MSCM.php', '2026-11-24', 'official', 'official page checked'),
('P088', 'Master of Strategic Communication', 'Postgraduate', 'Masters by Coursework', 'Kampar', 1.0, 21672.00, 0.00, 37560.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM22,844 local / RM39,220 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MSComm.php', '2026-11-24', 'official', 'official page checked'),
('P089', 'Master of Engineering in Electronic Systems', 'Postgraduate', 'Masters by Coursework', 'Kampar', 1.0, 21672.00, 0.00, 37560.00, 'RM', NULL, 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM22,844 local / RM39,220 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Dual Degree option with OTH Regensburg, Germany', 'https://ipsr.utar.edu.my/MEngES_PK.php', '2026-11-24', 'official', 'official page checked'),
('P090', 'Master of Industrial and Organisational Psychology', 'Postgraduate', 'Masters by Coursework', 'Kampar', 1.5, 23844.00, 0.00, 40520.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM25,016 local / RM42,180 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MPsyIoP.php', '2026-11-24', 'official', 'official page checked'),
('P091', 'Master of Architecture', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 2.0, 32844.00, 0.00, 52220.00, 'RM', NULL, 'Total indicative fee for full-time study, effective January 2027 intake; part-time: not offered; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Full-time only', 'https://ipsr.utar.edu.my/MArch.php', '2026-11-24', 'official', 'official page checked'),
('P092', 'Master of Business Administration', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 23992.00, 0.00, 40600.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM25,164 local / RM42,260 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MBA.php', '2026-11-24', 'official', 'official page checked'),
('P093', 'Master of Business Administration (Corporate Governance)', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 28456.00, 0.00, 46408.00, 'RM', 'Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM29,628 local / RM48,068 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MBACG.php', '2026-11-24', 'official', 'official page checked'),
('P094', 'Master in Data Science', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.5, 23344.00, 0.00, 39870.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM23,344 local / RM39,870 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Pathway to a Purdue University master\'s also offered: RM35,944 local / RM52,470 intl', 'https://ipsr.utar.edu.my/MDMA_SL.php', '2026-11-24', 'official', 'official page checked'),
('P095', 'Master of Civil Engineering', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 22172.00, 0.00, 38210.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM23,344 local / RM39,870 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MEngCivil.php', '2026-11-24', 'official', 'official page checked'),
('P096', 'Master in Electrical Engineering', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 22672.00, 0.00, 38860.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM23,844 local / RM40,520 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MEngEE.php', '2026-11-24', 'official', 'official page checked'),
('P097', 'Master of Mechanical Engineering', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 21672.00, 0.00, 37560.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM22,844 local / RM39,220 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MEngME.php', '2026-11-24', 'official', 'official page checked'),
('P098', 'Master of Mathematics', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 22844.00, 0.00, 39220.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM22,844 local / RM39,220 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MM.php', '2026-11-24', 'official', 'official page checked'),
('P099', 'Master of Project Management', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 21672.00, 0.00, 37560.00, 'RM', 'Feb', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM22,844 local / RM39,220 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; February intake is part-time', 'https://ipsr.utar.edu.my/MPM.php', '2026-11-24', 'official', 'official page checked'),
('P100', 'Master of Real Estate Development', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.0, 23992.00, 0.00, 40600.00, 'RM', 'Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM25,164 local / RM42,260 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MRED.php', '2026-11-24', 'official', 'official page checked'),
('P101', 'Master of Physiotherapy (Sports)', 'Postgraduate', 'Masters by Coursework', 'Sungai Long', 1.3, 30894.00, 0.00, 46870.00, 'RM', 'Jan/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM32,066 local / RM48,530 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Normal duration 1 year 4 months', 'https://ipsr.utar.edu.my/MPhysioSports.php', '2026-11-24', 'official', 'official page checked'),
('P102', 'Master of Educational Technology', 'Postgraduate', 'Masters by Mixed Mode', 'Sungai Long', 1.5, 16494.00, 0.00, 33170.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM16,494 local / RM33,170 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MEduTech.php', '2026-11-24', 'official', 'official page checked'),
('P103', 'Master of Chinese Studies', 'Postgraduate', 'Masters by Mixed Mode', 'Sungai Long', 1.7, 14424.00, 0.00, 30584.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM14,424 local / RM30,584 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Minimum duration 1 year 8 months', 'https://ipsr.utar.edu.my/MChs.php', '2026-11-24', 'official', 'official page checked'),
('P104', 'Master of Arts (Communication)', 'Postgraduate', 'Masters by Research', 'Not stated', 2.0, 11764.00, 0.00, 25140.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,436 local / RM27,600 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Campus not stated on the programme page', 'https://ipsr.utar.edu.my/mcomm.php', '2026-11-24', 'official', 'official page checked'),
('P105', 'Master of Engineering Science', 'Postgraduate', 'Masters by Research', 'Kampar', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MEngSc_PK.php', '2026-11-24', 'official', 'official page checked'),
('P106', 'Master of Philosophy', 'Postgraduate', 'Masters by Research', 'Kampar', 2.0, 11764.00, 0.00, 25140.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,436 local / RM27,600 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MPhil_PK.php', '2026-11-24', 'official', 'official page checked'),
('P107', 'Master of Philosophy (Social Science)', 'Postgraduate', 'Masters by Research', 'Kampar', 2.0, 11764.00, 0.00, 25140.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,436 local / RM27,600 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MPhil-SocSc-.php', '2026-11-24', 'official', 'official page checked'),
('P108', 'Master of Science', 'Postgraduate', 'Masters by Research', 'Kampar', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MSc_PK.php', '2026-11-24', 'official', 'official page checked'),
('P109', 'Master of Science (Computer Science)', 'Postgraduate', 'Masters by Research', 'Kampar', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MScCS.php', '2026-11-24', 'official', 'official page checked'),
('P110', 'Master of Science in Mathematics', 'Postgraduate', 'Masters by Research', 'Not stated', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Campus not stated on the programme page', 'https://ipsr.utar.edu.my/MScMM.php', '2026-11-24', 'official', 'official page checked'),
('P111', 'Master of Science in Biological Science', 'Postgraduate', 'Masters by Research', 'Kampar', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MScBioSc.php', '2026-11-24', 'official', 'official page checked'),
('P112', 'Master of Arts (Chinese Studies)', 'Postgraduate', 'Masters by Research', 'Sungai Long', 2.0, 11524.00, 0.00, 24828.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,436 local / RM27,288 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MAChs.php', '2026-11-24', 'official', 'official page checked'),
('P113', 'Master of Communication', 'Postgraduate', 'Masters by Mixed Mode', 'Not stated', 1.5, 16494.00, 0.00, 33170.00, 'RM', 'Feb/Jun/Oct', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM16,494 local / RM33,170 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Campus not stated on the programme page', 'https://ipsr.utar.edu.my/mcomm.php', '2026-11-24', 'official', 'official page checked'),
('P114', 'Master of Engineering Science', 'Postgraduate', 'Masters by Research', 'Sungai Long', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MEngSc_SL.php', '2026-11-24', 'official', 'official page checked'),
('P115', 'Master of Medical Science', 'Postgraduate', 'Masters by Research', 'Sungai Long', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MMedSc.php', '2026-11-24', 'official', 'official page checked'),
('P116', 'Master of Philosophy', 'Postgraduate', 'Masters by Research', 'Sungai Long', 2.0, 11764.00, 0.00, 25140.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,436 local / RM27,600 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MPhil_SL.php', '2026-11-24', 'official', 'official page checked'),
('P117', 'Master of Science (NEC 0530 Physical Science)', 'Postgraduate', 'Masters by Research', 'Sungai Long', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MSc_SL.php', '2026-11-24', 'official', 'official page checked');
INSERT INTO `programmes` (`programme_id`, `name`, `level`, `category`, `campus`, `duration_years`, `total_fee_local_rm`, `fixed_fees_rm`, `total_fee_intl`, `intl_currency`, `intakes`, `fee_note`, `source_url`, `date_accessed`, `source_type`, `status`) VALUES
('P118', 'Master of Science (NEC 0540 Mathematics & Statistics)', 'Postgraduate', 'Masters by Research', 'Sungai Long', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MSc.php', '2026-11-24', 'official', 'official page checked'),
('P119', 'Master of Medical Science (Chinese Medicine)', 'Postgraduate', 'Masters by Research', 'Sungai Long', 2.0, 12124.00, 0.00, 26640.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM13,796 local / RM29,100 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/MMedScCM.php', '2026-11-24', 'official', 'official page checked'),
('P120', 'Doctor of Philosophy', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 16916.00, 0.00, 36040.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM18,588 local / RM39,120 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhD_PK.php', '2026-11-24', 'official', 'official page checked'),
('P121', 'Doctor of Philosophy (Computer Science)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDCS.php', '2026-11-24', 'official', 'official page checked'),
('P122', 'Doctor of Philosophy (Economics)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 16916.00, 0.00, 36040.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM18,588 local / RM39,120 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDEconomics.php', '2026-11-24', 'official', 'official page checked'),
('P123', 'Doctor of Philosophy (Engineering)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDEng_PK.php', '2026-11-24', 'official', 'official page checked'),
('P124', 'Doctor of Philosophy (Mathematics)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDMM.php', '2026-11-24', 'official', 'official page checked'),
('P125', 'Doctor of Philosophy (Science)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDSc_PK.php', '2026-11-24', 'official', 'official page checked'),
('P126', 'Doctor of Philosophy (Social Science)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 16916.00, 0.00, 36040.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM18,588 local / RM39,120 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDSocSc.php', '2026-11-24', 'official', 'official page checked'),
('P127', 'Doctor of Philosophy in Biological Science', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Kampar', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDBioSc.php', '2026-11-24', 'official', 'official page checked'),
('P128', 'Doctor of Philosophy', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 16916.00, 0.00, 36040.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM18,588 local / RM39,120 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhD_SL.php', '2026-11-24', 'official', 'official page checked'),
('P129', 'Doctor of Philosophy (Chinese Medicine)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDMedScMC.php', '2026-11-24', 'official', 'official page checked'),
('P130', 'Doctor of Philosophy (Chinese Studies)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 18056.00, 0.00, 37522.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,728 local / RM40,602 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDChS.php', '2026-11-24', 'official', 'official page checked'),
('P131', 'Doctor of Philosophy (Creative Arts)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 15416.00, 0.00, 34090.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM17,088 local / RM37,170 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDCA.php', '2026-11-24', 'official', 'official page checked'),
('P132', 'Doctor of Philosophy (Education)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 16916.00, 0.00, 36040.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM18,588 local / RM39,120 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDEducation.php', '2026-11-24', 'official', 'official page checked'),
('P133', 'Doctor of Philosophy (Engineering)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDEng_SL.php', '2026-11-24', 'official', 'official page checked'),
('P134', 'Doctor of Philosophy (Medical Science)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDMedSc.php', '2026-11-24', 'official', 'official page checked'),
('P135', 'Doctor of Philosophy (NEC 0540 Mathematics & Statistics)', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Not stated', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf; Campus not stated on the programme page', 'https://ipsr.utar.edu.my/PhD_NEC0540.php', '2026-11-24', 'official', 'official page checked'),
('P136', 'Doctor of Philosophy (Science) NEC 0530 Physical Science', 'Postgraduate', 'Doctors of Philosophy (PhDs)', 'Sungai Long', 3.0, 17396.00, 0.00, 37240.00, 'RM', 'Open throughout the year', 'Total indicative fee for full-time study, effective January 2027 intake; part-time: RM19,068 local / RM40,320 intl; intl fee EXCLUDES 6% SST and student visa fees; Fees from https://ipsr.utar.edu.my/Billing1.pdf', 'https://ipsr.utar.edu.my/PhDSc_SL.php', '2026-11-24', 'official', 'official page checked');

-- --------------------------------------------------------

--
-- 表的结构 `scholarships`
--

CREATE TABLE `scholarships` (
  `rule_id` varchar(10) NOT NULL,
  `name` varchar(160) NOT NULL,
  `applies_to` varchar(100) NOT NULL,
  `qualification` varchar(40) NOT NULL,
  `metric` varchar(200) NOT NULL,
  `min_value` decimal(6,4) DEFAULT NULL,
  `max_value` decimal(6,4) DEFAULT NULL,
  `income_cap_rm` decimal(10,2) DEFAULT NULL,
  `citizenship` varchar(20) NOT NULL,
  `award_type` varchar(20) NOT NULL,
  `award_value` decimal(10,2) DEFAULT NULL,
  `auto_awarded` tinyint(1) NOT NULL DEFAULT 1,
  `conditions` text DEFAULT NULL,
  `application` varchar(255) DEFAULT NULL,
  `source_url` varchar(255) DEFAULT NULL,
  `date_accessed` date DEFAULT NULL,
  `source_type` varchar(20) DEFAULT NULL,
  `status` varchar(160) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `scholarships`
--

INSERT INTO `scholarships` (`rule_id`, `name`, `applies_to`, `qualification`, `metric`, `min_value`, `max_value`, `income_cap_rm`, `citizenship`, `award_type`, `award_value`, `auto_awarded`, `conditions`, `application`, `source_url`, `date_accessed`, `source_type`, `status`) VALUES
('S001', 'UTAR Scholarship for Top Achievers (Foundation) 100%', 'Foundation', 'SPM', 'A_count (A+ and A only)', 8.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 100.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S002', 'UTAR Scholarship for Top Achievers (Foundation) 50%', 'Foundation', 'SPM', 'A_count', 8.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S003', 'UTAR Scholarship for Top Achievers (Foundation) 25%', 'Foundation', 'SPM', 'A_count', 7.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S004', 'UTAR Scholarship for Top Achievers (Foundation) 20%', 'Foundation', 'SPM', 'A_count', 6.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 20.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S005', 'UTAR Scholarship for Top Achievers (Foundation) 15%', 'Foundation', 'SPM', 'A_count', 5.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 15.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S006', 'UTAR Scholarship for Top Achievers (Foundation) 100%', 'Foundation', 'O-Level', 'A_count', 8.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 100.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S007', 'UTAR Scholarship for Top Achievers (Foundation) 50%', 'Foundation', 'O-Level', 'A_count', 7.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S008', 'UTAR Scholarship for Top Achievers (Foundation) 25%', 'Foundation', 'O-Level', 'A_count', 6.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S009', 'UTAR Scholarship for Top Achievers (Foundation) 20%', 'Foundation', 'O-Level', 'A_count', 5.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 20.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S010', 'UTAR Scholarship for Top Achievers (Foundation) 15%', 'Foundation', 'O-Level', 'A_count', 4.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 15.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; automatically awarded to Malaysian students (SPM 5As / O-Level 4As and above)', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR-Scholarship-for-Top-Achievers--Foundation-.php', '2026-11-24', 'official', 'official page checked'),
('S011', 'UTAR Scholarship for Top Achievers (Undergraduate) 100%', 'Undergraduate (except MK FMHS)', 'STPM', 'A_count', 3.0000, NULL, NULL, 'unspecified', 'percent_tuition', 100.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S012', 'UTAR Scholarship for Top Achievers (Undergraduate) 50%', 'Undergraduate (except MK FMHS)', 'STPM', 'A_count', 2.0000, NULL, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S013', 'UTAR Scholarship for Top Achievers (Undergraduate) 25%', 'Undergraduate (except MK FMHS)', 'STPM', 'A_count', 1.0000, NULL, NULL, 'unspecified', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S014', 'UTAR Scholarship for Top Achievers (Undergraduate) 100%', 'Undergraduate (except MK FMHS)', 'A-Level', 'A_count', 3.0000, NULL, NULL, 'unspecified', 'percent_tuition', 100.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S015', 'UTAR Scholarship for Top Achievers (Undergraduate) 50%', 'Undergraduate (except MK FMHS)', 'A-Level', 'A_count', 2.0000, NULL, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S016', 'UTAR Scholarship for Top Achievers (Undergraduate) 25%', 'Undergraduate (except MK FMHS)', 'A-Level', 'A_count', 1.0000, NULL, NULL, 'unspecified', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S017', 'UTAR Scholarship for Top Achievers (Undergraduate) 100%', 'Undergraduate (except MK FMHS)', 'UEC', 'A_count', 8.0000, NULL, NULL, 'unspecified', 'percent_tuition', 100.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S018', 'UTAR Scholarship for Top Achievers (Undergraduate) 50%', 'Undergraduate (except MK FMHS)', 'UEC', 'A_count', 7.0000, NULL, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S019', 'UTAR Scholarship for Top Achievers (Undergraduate) 25%', 'Undergraduate (except MK FMHS)', 'UEC', 'A_count', 6.0000, NULL, NULL, 'unspecified', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S020', 'UTAR Scholarship for Top Achievers (Undergraduate) 20%', 'Undergraduate (except MK FMHS)', 'UEC', 'A_count', 5.0000, NULL, NULL, 'unspecified', 'percent_tuition', 20.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S021', 'UTAR Scholarship for Top Achievers (Undergraduate) 10%', 'Undergraduate (except MK FMHS)', 'UEC', 'A_count', 4.0000, NULL, NULL, 'unspecified', 'percent_tuition', 10.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S022', 'UTAR Scholarship for Top Achievers (Undergraduate) 100%', 'Undergraduate (except MK FMHS)', 'Foundation/Diploma', 'CGPA', 3.9000, NULL, NULL, 'unspecified', 'percent_tuition', 100.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake; Foundation/Matriculation/Diploma', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S023', 'UTAR Scholarship for Top Achievers (Undergraduate) 50%', 'Undergraduate (except MK FMHS)', 'Foundation/Diploma', 'CGPA', 3.8000, 3.8999, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; effective from October 2024 intake; Foundation/Matriculation/Diploma', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S024', 'UTAR Scholarship for Top Achievers (Health Sciences) 50%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'STPM', 'A_count', 3.0000, NULL, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S025', 'UTAR Scholarship for Top Achievers (Health Sciences) 25%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'STPM', 'A_count', 2.0000, NULL, NULL, 'unspecified', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S026', 'UTAR Scholarship for Top Achievers (Health Sciences) 50%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'A-Level', 'A_count', 3.0000, NULL, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S027', 'UTAR Scholarship for Top Achievers (Health Sciences) 25%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'A-Level', 'A_count', 2.0000, NULL, NULL, 'unspecified', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S028', 'UTAR Scholarship for Top Achievers (Health Sciences) 50%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'UEC', 'A_count', 8.0000, NULL, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S029', 'UTAR Scholarship for Top Achievers (Health Sciences) 25%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'UEC', 'A_count', 7.0000, NULL, NULL, 'unspecified', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S030', 'UTAR Scholarship for Top Achievers (Health Sciences) 50%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'Foundation/Diploma', 'CGPA', 3.9000, NULL, NULL, 'unspecified', 'percent_tuition', 50.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy; UTAR Foundation only', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S031', 'UTAR Scholarship for Top Achievers (Health Sciences) 25%', 'Undergraduate (MK FMHS, except M.B.B.S.)', 'Foundation/Diploma', 'CGPA', 3.8000, 3.8999, NULL, 'unspecified', 'percent_tuition', 25.00, 1, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; for Chinese Medicine, Nursing and Physiotherapy; UTAR Foundation only', 'Automatic upon admission - no application needed', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S032', 'UTAR Scholarship for Top Achievers (M.B.B.S.) 15%', 'Undergraduate (M.B.B.S. only)', 'STPM', 'A_count (or average grade point 4.0000 over 4 subjects)', 4.0000, NULL, 60000.00, 'unspecified', 'percent_tuition', 15.00, 0, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; limited to 3 scholarships per year; combined monthly income of applicant/spouse/parents must not exceed RM5,000 (RM60,000 a year)', 'Apply via the student portal; shortlisted candidates are interviewed (listed as Closed on the DSFA page)', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S033', 'UTAR Scholarship for Top Achievers (M.B.B.S.) 15%', 'Undergraduate (M.B.B.S. only)', 'A-Level', 'A_count (or average grade point 4.0000 over 4 subjects)', 4.0000, NULL, 60000.00, 'unspecified', 'percent_tuition', 15.00, 0, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; limited to 3 scholarships per year; combined monthly income of applicant/spouse/parents must not exceed RM5,000 (RM60,000 a year)', 'Apply via the student portal; shortlisted candidates are interviewed (listed as Closed on the DSFA page)', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S034', 'UTAR Scholarship for Top Achievers (M.B.B.S.) 15%', 'Undergraduate (M.B.B.S. only)', 'UEC', 'A_count', 8.0000, NULL, 60000.00, 'unspecified', 'percent_tuition', 15.00, 0, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; limited to 3 scholarships per year; combined monthly income of applicant/spouse/parents must not exceed RM5,000 (RM60,000 a year)', 'Apply via the student portal; shortlisted candidates are interviewed (listed as Closed on the DSFA page)', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S035', 'UTAR Scholarship for Top Achievers (M.B.B.S.) 15%', 'Undergraduate (M.B.B.S. only)', 'Foundation/Diploma', 'CGPA', 3.9500, NULL, 60000.00, 'unspecified', 'percent_tuition', 15.00, 0, 'Straight passes in all courses; all results obtained in ONE sitting; no regain policy; based on actual examination results; limited to 3 scholarships per year; combined monthly income of applicant/spouse/parents must not exceed RM5,000 (RM60,000 a year); UTAR Foundation only', 'Apply via the student portal; shortlisted candidates are interviewed (listed as Closed on the DSFA page)', 'https://dsfa.utar.edu.my/UTAR_Scholarship_for_Top_Achievers_-Undergraduate-.php', '2026-11-24', 'official', 'official page checked'),
('S036', 'UTAR Study Grant for Sibling/Parent Alumni', 'Foundation/Undergraduate', 'family_link', 'sibling studying at or graduated from UTAR, or parent is a UTAR alumnus', NULL, NULL, NULL, 'Malaysian', 'fixed_rm', 1000.00, 0, 'First-time enrolment in a UTAR Foundation or undergraduate programme; RM1,000 credited to tuition fees, balance carried to next trimester; not for returning, repeating or final-trimester students', 'Apply via UTAR Student Portal in weeks 1-4 of the trimester with NRIC, birth certificate, graduation certificate', 'https://study.utar.edu.my/Study-Grant-for-Sibling-Parent-Alumni.php', '2026-11-24', 'official', 'official page checked'),
('S037', 'Fee Rebate for Sibling (International Students)', 'Foundation/Undergraduate', 'family_link', 'sibling studying at or graduated from UTAR', NULL, NULL, NULL, 'International', 'fixed_rm', 1000.00, 0, 'New first-time Foundation or full-time Bachelor student of foreign nationality who has paid the first trimester fees; not for students introduced by ISRR agents; only ONE fee rebate per student', 'Apply via UTAR Student Portal before week 4 of the first trimester', 'https://study.utar.edu.my/International-Students-Fee-Rebate.php', '2026-11-24', 'official', 'official page checked'),
('S038', 'Fee Rebate for Parent Alumni (International Students)', 'Foundation/Undergraduate', 'family_link', 'parent completed studies at UTAR', NULL, NULL, NULL, 'International', 'fixed_rm', 1000.00, 0, 'New first-time Foundation or full-time Bachelor student of foreign nationality who has paid the first trimester fees; not for students introduced by ISRR agents; only ONE fee rebate per student', 'Apply via UTAR Student Portal before week 4 of the first trimester', 'https://study.utar.edu.my/International-Students-Fee-Rebate.php', '2026-11-24', 'official', 'official page checked'),
('S039', 'UTAR Alumni Fee Rebate for Postgraduate Studies (International)', 'Postgraduate', 'UTAR alumni', 'returning international UTAR alumni', NULL, NULL, NULL, 'International', 'fixed_rm', 2000.00, 1, 'RM2,000 rebate on Administrative Fees (2); only ONE fee rebate per student', 'Automatic deduction on Administrative Fees (2)', 'https://study.utar.edu.my/International-Students-Fee-Rebate.php', '2026-11-24', 'official', 'official page checked'),
('S040', 'Alumni Scholarship for Postgraduate Studies', 'Postgraduate', 'UTAR alumni', 'Malaysian UTAR alumni pursuing a Postgraduate Diploma, Master\'s or PhD at UTAR', NULL, NULL, NULL, 'Malaysian', 'fixed_rm', 500.00, 1, 'One-off RM500, only to offset postgraduate tuition fees; not exchangeable for cash', 'Automatically deducted from tuition fees', 'https://study.utar.edu.my/Alumni-Scholarship-for-Postgraduate-Studies.php', '2026-11-24', 'official', 'official page checked'),
('S041', 'UTAR Prihatin Grant', 'Foundation + 12 selected undergraduate programmes', 'Any', 'January 2027 intake into a Foundation programme or one of the 12 selected Bachelor programmes', NULL, NULL, NULL, 'unspecified', 'percent_rebate', 20.00, 0, '20% tuition fee rebate. Selected Bachelor programmes: Accounting; Applied Chinese Language; Graphic Design and Multimedia; BBA Retail Management; BBA with Healthcare Management; Chemical Engineering (Process); Early Childhood Education; Information Systems (Digital Economy Technology); Plantation Technology (Management); Financial Mathematics; Quantity Surveying; Guidance and Counselling', 'Eligibility details not stated on the page - contact UTAR', 'https://study.utar.edu.my/Prihatin-Grant.php', '2026-11-24', 'official', 'official page checked; eligibility terms not published, verify'),
('S042', 'UTAR Care Scholarships', 'Foundation', 'Any', 'financial need (priority: orphans, single-parent B40 families, OKU)', NULL, NULL, NULL, 'Malaysian', 'varies', 100.00, 0, 'Full-time Foundation students admitted to UTAR with SPM/O-Level/UEC/STPM/A-Level; full or partial tuition fee waiver subject to approval', 'Apply 5 Oct - 1 Nov 2026 via Student Portal > Information Gateway', 'https://dsfa.utar.edu.my/UTAR-Care-Scholarships.php', '2026-11-24', 'official', 'official page checked'),
('S043', 'UTAR Sports Scholarship', 'Foundation/Undergraduate', 'Any', 'excellence in sports at state or national level', NULL, NULL, NULL, 'Malaysian', 'varies', 100.00, 0, 'Full-time Foundation or Bachelor\'s students (prospective students may also apply); must keep CGPA 2.5000 every trimester; full or partial tuition fee waiver subject to approval', 'Apply 5 Oct - 15 Nov 2026 via Student Portal > Information Gateway (prospective students: download form)', 'https://dsfa.utar.edu.my/UTAR-Sports-Talent-Scholarship.php', '2026-11-24', 'official', 'official page checked'),
('S044', 'UTAR Talent Scholarship', 'Foundation/Undergraduate', 'Any', 'talent in music, theatre, art or writing at state or national level', NULL, NULL, NULL, 'Malaysian', 'varies', 100.00, 0, 'Full-time Foundation or Bachelor\'s students (prospective students may also apply); must keep CGPA 2.5000 every trimester; full or partial tuition fee waiver subject to approval', 'Apply 5 Oct - 15 Nov 2026 via Student Portal > Information Gateway (prospective students: download form)', 'https://dsfa.utar.edu.my/UTAR-Sports-Talent-Scholarship.php', '2026-11-24', 'official', 'official page checked'),
('S045', 'Dunkin-UTAR Unity Scholarship', 'Foundation/Undergraduate (except Health Sciences and M.B.B.S.)', 'Any', 'Orang Asli students with financial need', NULL, NULL, 60000.00, 'Malaysian', 'varies', 100.00, 0, 'Malaysian Orang Asli; household income not more than RM5,000 a month; active student status; full or partial tuition fee waiver subject to approval', 'Apply 5 Oct - 15 Nov 2026', 'https://dsfa.utar.edu.my/Dunkin-UTAR-Unity-Scholarship.php', '2026-11-24', 'official', 'official page checked'),
('S046', 'Tan Sri (Dr.) Lim Goh Tong-UTAR Scholarship Fund (Foundation) 100%', 'Foundation', 'SPM', 'A_count', 9.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 100.00, 0, 'For needy and deserving full-time Foundation students; awarded from the following trimester', 'Apply 8 Jun - 5 Jul 2026 via Student Portal > Information Gateway (currently closed)', 'https://dsfa.utar.edu.my/Tan-Sri--Dr---Lim-Goh-Tong-UTAR-Scholarship-Fund.php', '2026-11-24', 'official', 'official page checked'),
('S047', 'Tan Sri (Dr.) Lim Goh Tong-UTAR Scholarship Fund (Foundation) 75%', 'Foundation', 'SPM', 'A_count', 8.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 75.00, 0, 'For needy and deserving full-time Foundation students; awarded from the following trimester', 'Apply 8 Jun - 5 Jul 2026 via Student Portal > Information Gateway (currently closed)', 'https://dsfa.utar.edu.my/Tan-Sri--Dr---Lim-Goh-Tong-UTAR-Scholarship-Fund.php', '2026-11-24', 'official', 'official page checked'),
('S048', 'Tan Sri (Dr.) Lim Goh Tong-UTAR Scholarship Fund (Foundation) 50%', 'Foundation', 'SPM', 'A_count', 7.0000, NULL, NULL, 'Malaysian', 'percent_tuition', 50.00, 0, 'For needy and deserving full-time Foundation students; awarded from the following trimester', 'Apply 8 Jun - 5 Jul 2026 via Student Portal > Information Gateway (currently closed)', 'https://dsfa.utar.edu.my/Tan-Sri--Dr---Lim-Goh-Tong-UTAR-Scholarship-Fund.php', '2026-11-24', 'official', 'official page checked'),
('S049', 'Tan Sri (Dr.) Lim Goh Tong-UTAR Scholarship Fund (Undergraduate)', 'Undergraduate (except MK FMHS)', 'Any', 'STPM/A-Level 4As, UEC 8As, UTAR Foundation or TAR UMT Diploma CGPA 3.8000+, Canadian Pre-U 95%, SAM all As', NULL, NULL, NULL, 'Malaysian', 'varies', 100.00, 0, 'For needy and deserving full-time Bachelor\'s students; up to 100% tuition fee waiver; awarded from the following trimester', 'Apply 8 Jun - 5 Jul 2026 via Student Portal > Information Gateway (currently closed)', 'https://dsfa.utar.edu.my/Tan-Sri--Dr---Lim-Goh-Tong-UTAR-Scholarship-Fund.php', '2026-11-24', 'official', 'official page checked'),
('S050', 'Star Education Fund Scholarship', 'Foundation/Undergraduate/Postgraduate', 'Any', 'good SPM/STPM/UEC or degree results and active in extra-curricular activities or sports', NULL, NULL, NULL, 'Malaysian', 'varies', NULL, 0, 'Malaysian citizens not older than 25 (except Master\'s); not receiving other financial aid; run by Star Media Group, only shortlisted applicants are notified', 'Apply within 2 weeks after SPM/STPM results are released (official Star Education Fund website)', 'https://dsfa.utar.edu.my/Star-Education-Fund-Scholarship.php', '2026-11-24', 'official', 'official page checked'),
('S051', 'UTAR-Sin Chew Daily Education Fund', 'Undergraduate', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Apply within 2 weeks after SPM/STPM results are released', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S052', 'UTAR ACCA Scholarship', 'Undergraduate', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Ongoing', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S053', 'OSK Foundation Emergency Assistant Bursary', 'Foundation', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Ongoing', 'https://dsfa.utar.edu.my/internal-foundation-scholarships.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S054', 'UTAR Nursing Scholarship', 'Undergraduate (Nursing)', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Closed', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S055', 'UTAR-Lee Foundation Scholarship (M.B.B.S.)', 'Undergraduate (M.B.B.S. only)', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Closed', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S056', 'UTAR-UEC Scholarship (February 2026 new intake only)', 'Undergraduate', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Closed', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S057', 'Mr. Ng Chin Kiat S.M.J. Scholarship', 'Undergraduate', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Closed', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S058', 'Mr. Heng Hua Kian UTAR Care Scholarships', 'Undergraduate', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Closed', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S059', 'Muhibbah Students Program (MSP)', 'Undergraduate', 'Any', 'see the DSFA website', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'Listed on the DSFA scholarship page; details are not published there', 'Closed', 'https://dsfa.utar.edu.my/Internal-Undergraduate-Scholarship.php', '2026-11-24', 'official', 'listed on official page; details not published'),
('S060', 'External postgraduate scholarships (Chevening, Fulbright, MEXT, DAAD and others)', 'Postgraduate', 'Any', 'set by each external sponsor', NULL, NULL, NULL, 'unspecified', 'varies', NULL, 0, 'About 30 external scholarships listed by DSFA, each with its own rules and deadlines', 'See each scholarship on the DSFA postgraduate page', 'https://dsfa.utar.edu.my/Postgraduate_Scholarships.php', '2026-11-24', 'official', 'listed on official page'),
('S061', 'Scholarships for international students (CIMB ASEAN, Maybank ASEAN, Commonwealth, TUM Asia-DAAD)', 'Foundation/Undergraduate/Postgraduate', 'Any', 'set by each external sponsor', NULL, NULL, NULL, 'International', 'varies', NULL, 0, 'Most are closed; TUM Asia-DAAD MSc Scholarship is ongoing', 'See the DSFA international student page', 'https://dsfa.utar.edu.my/International-Student.php', '2026-11-24', 'official', 'listed on official page');

-- --------------------------------------------------------

--
-- 表的结构 `student_club`
--

CREATE TABLE `student_club` (
  `clubID` varchar(10) NOT NULL,
  `clubName` varchar(150) NOT NULL,
  `category` varchar(60) NOT NULL,
  `campus` varchar(30) NOT NULL,
  `description` text DEFAULT NULL,
  `interestTags` text DEFAULT NULL,
  `contactInfo` varchar(255) DEFAULT NULL,
  `sourceURL` varchar(255) DEFAULT NULL,
  `dataCheckedAt` date DEFAULT '2026-11-27'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `student_club`
--

INSERT INTO `student_club` (`clubID`, `clubName`, `category`, `campus`, `description`, `interestTags`, `contactInfo`, `sourceURL`, `dataCheckedAt`) VALUES
('C001', 'Accounting Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/uaskampar', NULL, '2026-11-27'),
('C002', 'Agricultural and Food Science Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/AGFDsociety', NULL, '2026-11-27'),
('C003', 'Banking and Finance Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/bankingfinancesocietyUTAR/', NULL, '2026-11-27'),
('C004', 'Biological Science Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarbiosciencesociety', NULL, '2026-11-27'),
('C005', 'Built Environment Society', 'Course-Based', 'Kampar', NULL, NULL, NULL, NULL, '2026-11-27'),
('C006', 'Business Administration Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARBA/', NULL, '2026-11-27'),
('C007', 'Chemistry Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTAR.ChemistrySociety/', NULL, '2026-11-27'),
('C008', 'Chinese Studies Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarcss/', NULL, '2026-11-27'),
('C009', 'Computer Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarcompsoc', NULL, '2026-11-27'),
('C010', 'Dietetics Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTAR-Dietetics-Society-110121350738810', NULL, '2026-11-27'),
('C011', 'Engineering Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/Utar-Kampar-Engineering-Society-2320898418183801/', NULL, '2026-11-27'),
('C012', 'IEM Student Section (Engineering Society)', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/IEM-Student-Section-at-UTAR-Kampar-Perak-280779535302865', NULL, '2026-11-27'),
('C013', 'Society of Petroleum Engineers (Engineering Society)', 'Course-Based', 'Kampar', NULL, NULL, NULL, NULL, '2026-11-27'),
('C014', 'English Language Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/ELSUTARKAMPAR/', NULL, '2026-11-27'),
('C015', 'Entrepreneurship Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/Entrepreneurship-Society-UTAR-318560124840081/', NULL, '2026-11-27'),
('C016', 'Financial Economics Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarfesociety/', NULL, '2026-11-27'),
('C017', 'Healthcare Management Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/profile.php?id=61560606106788', NULL, '2026-11-27'),
('C018', 'Logistics and International Shipping Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARLIS/', NULL, '2026-11-27'),
('C019', 'Logistic and Supply Chain Management Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://instagram.com/ls_society_utar', NULL, '2026-11-27'),
('C020', 'Marketing Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarMKS/', NULL, '2026-11-27'),
('C021', 'Mass Communication Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARMCS/', NULL, '2026-11-27'),
('C022', 'Advertising Student\'s Chapter (Mass Communication Society)', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarasc', NULL, '2026-11-27'),
('C023', 'IPRMSA – UTAR Chapter (Mass Communication Society)', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/Iprmsa-Utar-Chapter-1637291269877279/', NULL, '2026-11-27'),
('C024', 'MBOT Student Chapter', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.instagram.com/mbotstudentchapter_utar.kpr/', NULL, '2026-11-27'),
('C025', 'Psychology Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTAR.Psychology.Society', NULL, '2026-11-27'),
('C026', 'Statistical Computing and Operations Research Society', 'Course-Based', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarscor', NULL, '2026-11-27'),
('C027', 'AKPK Club', 'General Interest', 'Kampar', NULL, NULL, NULL, NULL, '2026-11-27'),
('C028', 'Asian Cultural Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/ACSUTARKAMPAR', NULL, '2026-11-27'),
('C029', 'Baking and Cooking Club', 'General Interest', 'Kampar', NULL, NULL, 'https://www.instagram.com/bakingxcooking.utar', NULL, '2026-11-27'),
('C030', 'Blockchain Club', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarBlockchainClub', NULL, '2026-11-27'),
('C031', 'Buddhist Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarbsk.pk/', NULL, '2026-11-27'),
('C032', 'Career Development Club', 'General Interest', 'Kampar', NULL, NULL, NULL, NULL, '2026-11-27'),
('C033', 'Catholic Students Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/utar.catholicstudentssociety/', NULL, '2026-11-27'),
('C034', 'Chinese Language Society', 'General Interest', 'Kampar', NULL, NULL, 'https://web.facebook.com/profile.php?id=61564003804521', NULL, '2026-11-27'),
('C035', 'Christian Fellowship Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARCFKAMPARCAMPUS', NULL, '2026-11-27'),
('C036', 'Crime Prevention Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UtarCrimePreventionSociety/', NULL, '2026-11-27'),
('C037', 'E-Sports and Games Development Club', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/ukec2018', NULL, '2026-11-27'),
('C038', 'Finance and Investment Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/fisutar/', NULL, '2026-11-27'),
('C039', 'Indian Cultural and Language Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARICLS/', NULL, '2026-11-27'),
('C040', 'International Friendship Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarifs/', NULL, '2026-11-27'),
('C041', 'Islamic Students\' Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UISSkampar', NULL, '2026-11-27'),
('C042', 'Japanese Culture Club', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UtarJapaneseCultureClub/', NULL, '2026-11-27'),
('C043', 'MathsFun Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARMathsFunSociety/', NULL, '2026-11-27'),
('C044', 'Mindful Peace Tea Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.instagram.com/utar.mindful.p.t.s', NULL, '2026-11-27'),
('C045', 'Minds Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.instagram.com/utar_minds/', NULL, '2026-11-27'),
('C046', 'Nature and Pet Lovers Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/nplsutar/', NULL, '2026-11-27'),
('C047', 'UTAR China Student Association', 'General Interest', 'Kampar', NULL, NULL, 'https://www.instagram.com/utarcsa/', NULL, '2026-11-27'),
('C048', 'Yoga Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARYogaSocietyKamparCampus/', NULL, '2026-11-27'),
('C049', 'Young Entrepreneurs Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UtarYoungEntrepreneursSociety/', NULL, '2026-11-27'),
('C050', 'AIESEC (Young Entrepreneurs Society)', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/AIESECinUTAR/', NULL, '2026-11-27'),
('C051', 'Bursa Young Investor Club (Young Entrepreneurs Society)', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/byicutarkampar/', NULL, '2026-11-27'),
('C052', 'Makers Club', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTAR-Makers-Club-Kampar-109145377518802', NULL, '2026-11-27'),
('C053', 'World History Club', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARWorldHistoryClub/', NULL, '2026-11-27'),
('C054', 'Sustainable Development Society', 'General Interest', 'Kampar', NULL, NULL, 'https://www.facebook.com/Sustainable-Development-Club-Kampar-Campus-110435527521838', NULL, '2026-11-27'),
('C055', 'Arts and Crafts Society', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/ACSUTARKPR/', NULL, '2026-11-27'),
('C056', 'Dance Club', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/utardanceclub/', NULL, '2026-11-27'),
('C057', 'Drama and Public Speaking Society', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/dramaandpublicspeakingsociety/', NULL, '2026-11-27'),
('C058', 'Toastmasters Club (Drama and Public Speaking Society)', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/utartoastmasters/', NULL, '2026-11-27'),
('C059', 'Film Club', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/filmclubkamparcampus/', NULL, '2026-11-27'),
('C060', 'Music Club', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARMusicClubKamparCampus/', NULL, '2026-11-27'),
('C061', 'Chinese Orchestra Club', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarcouprk', NULL, '2026-11-27'),
('C062', 'Photography Society', 'Performing & Creative', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarphotographysocietykampar/', NULL, '2026-11-27'),
('C063', 'Askar Wataniah', 'Voluntary', 'Kampar', NULL, NULL, 'https://www.facebook.com/UtarKamparARU/', NULL, '2026-11-27'),
('C064', 'Community Service Society', 'Voluntary', 'Kampar', NULL, NULL, 'https://www.facebook.com/CommunityServiceSocietyKampar/', NULL, '2026-11-27'),
('C065', 'First Aid Society', 'Voluntary', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarfirstaidsociety/', NULL, '2026-11-27'),
('C066', 'Board Games Club', 'Recreation, Sports & Games', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarbgc/', NULL, '2026-11-27'),
('C067', 'Dodgeball Club', 'Recreation, Sports & Games', 'Kampar', NULL, NULL, 'https://www.instagram.com/cervusdc', NULL, '2026-11-27'),
('C068', 'Sports Club', 'Recreation, Sports & Games', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTAR-Sports-Club-Kampar-Campus-193704744551093', NULL, '2026-11-27'),
('C069', 'Traveler\'s Den', 'Recreation, Sports & Games', 'Kampar', NULL, NULL, 'https://www.facebook.com/tdutarkampar/', NULL, '2026-11-27'),
('C070', 'Frisbee Club', 'Recreation, Sports & Games', 'Kampar', NULL, NULL, 'https://www.instagram.com/axolotls_ultimate', NULL, '2026-11-27'),
('C071', 'Pickleball Club', 'Recreation, Sports & Games', 'Kampar', NULL, NULL, 'https://www.instagram.com/utarpickleball', NULL, '2026-11-27'),
('C072', '24 Festive Drum Club', 'Self-Defence', 'Kampar', NULL, NULL, 'https://www.facebook.com/utarkampar24festivedrum', NULL, '2026-11-27'),
('C073', 'Aikido Club', 'Self-Defence', 'Kampar', NULL, NULL, 'https://www.facebook.com/AikidoClubUTARKamparCampus/', NULL, '2026-11-27'),
('C074', 'Hapkido Club', 'Self-Defence', 'Kampar', NULL, NULL, 'https://www.facebook.com/Hapkido-Club-Kampar-Campus-2104994386411953', NULL, '2026-11-27'),
('C075', 'Karatedo Club', 'Self-Defence', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTAR-Karate-Club-164454553585520/', NULL, '2026-11-27'),
('C076', 'Muay Thai Club', 'Self-Defence', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARMuayThai/', NULL, '2026-11-27'),
('C077', 'Taekwondo Club', 'Self-Defence', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARTaekwondoClubKampar', NULL, '2026-11-27'),
('C078', 'Wushu Club', 'Self-Defence', 'Kampar', NULL, NULL, 'https://www.facebook.com/UTARWushuClub/', NULL, '2026-11-27'),
('C079', 'Accounting Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C080', 'Actuarial Science Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C081', 'Architecture Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C082', 'Building and Property Management Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C083', 'Built Environment Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C084', 'Chinese Medicine Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C085', 'Corporate Communication Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C086', 'Early Childhood Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C087', 'Engineering Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C088', 'Finance Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C089', 'ASHRAE Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C090', 'EMB Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C091', 'ICE Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C092', 'IChemE Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C093', 'IEEE Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C094', 'IEM Student Section', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C095', 'IET Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C096', 'IMECHE Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C097', 'IMM Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C098', 'MBOT Student Chapter', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C099', 'Graphic Design and Multimedia Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C100', 'International Business Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C101', 'Global Economic Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C102', 'Journalism in Chinese Media Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C103', 'Media and Digital Animation Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C104', 'Medical and Health Sciences Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C105', 'Postgraduate Chinese Studies Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C106', 'Physiotherapy Society', 'Course-Based', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C107', 'Buddhist Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C108', 'Career Development Club', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C109', 'Catholic Students Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C110', 'Chinese Language Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C111', 'Crime Prevention Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C112', 'E-Sports and Games Development Club', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C113', 'Finance and Investment Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C114', 'International Friendship Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C115', 'Japanese Culture Club', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C116', 'Makers Club', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C117', 'Sustainable Development Club', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C118', 'Yoga Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C119', 'Astronomy Club', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C120', 'Entrepreneurship and Management Club', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C121', 'Hindu Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C122', 'Information Technology Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C123', 'Mathematics Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C124', 'Mind Development Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C125', 'Robotic Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C126', 'UTAR China Student Association', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C127', 'Broadcasting Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C128', 'Surgical Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C129', 'Taoist Society', 'General Interest', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C130', 'Anime, Manga & Cosplay Society', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C131', 'Arts & Crafts Society', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C132', 'Baking and Cooking Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C133', 'Dance Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C134', 'Drama & Public Speaking Society', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C135', 'Toastmaster Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C136', 'Film Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C137', 'Music Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C138', 'Chinese Orchestra Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C139', 'Choir Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C140', 'Wind Orchestra Club', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C141', 'Photography Society', 'Performing & Creative', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C142', 'Board Games Club', 'Recreation, Sports & Games', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C143', 'Fitness Gym Club', 'Recreation, Sports & Games', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C144', 'Skate & Roller Club', 'Recreation, Sports & Games', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C145', 'Sports Club', 'Recreation, Sports & Games', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C146', 'Traveler\'s Den', 'Recreation, Sports & Games', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C147', 'Aikido Club', 'Self-Defence', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C148', 'Hapkido Club', 'Self-Defence', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C149', 'Karatedo Club', 'Self-Defence', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C150', 'Taekwondo Club (WTF)', 'Self-Defence', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C151', 'Wushu Club', 'Self-Defence', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C152', '24 Festive Drum Unit', 'Self-Defence', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C153', 'Askar Wataniah', 'Voluntary', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C154', 'Community Service Society', 'Voluntary', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C155', 'Leo Club', 'Voluntary', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27'),
('C156', 'First Aid Society', 'Voluntary', 'Sungai Long', NULL, NULL, NULL, 'https://dsa.sl.utar.edu.my/Clubs_-and-_Societies.php', '2026-11-27');

-- --------------------------------------------------------

--
-- 表的结构 `support_contact`
--

CREATE TABLE `support_contact` (
  `contactID` varchar(10) NOT NULL,
  `departmentName` varchar(150) NOT NULL,
  `supportType` varchar(60) NOT NULL,
  `email` varchar(120) DEFAULT NULL,
  `phoneNo` varchar(80) DEFAULT NULL,
  `location` varchar(150) DEFAULT NULL,
  `officeHours` varchar(120) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `sourceURL` varchar(255) DEFAULT NULL,
  `dataCheckedAt` date DEFAULT '2026-11-27'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `support_contact`
--

INSERT INTO `support_contact` (`contactID`, `departmentName`, `supportType`, `email`, `phoneNo`, `location`, `officeHours`, `website`, `sourceURL`, `dataCheckedAt`) VALUES
('S01', 'Department of Student Affairs (DSA), Kampar', 'General Student Support', 'dsa@utar.edu.my', '05-468 8888 · Hotline 016-210 0864', 'Room C113, Student Pavilion I (Block C)', 'Mon–Fri 8:30am–5:30pm', NULL, 'https://dsa.kpr.utar.edu.my/Contact-Us.php', '2026-11-27'),
('S02', 'Student Services Unit (incl. accommodation)', 'Accommodation', 'dsa@utar.edu.my', '05-468 8888 ext 2280', 'DSA, Student Pavilion I', 'Mon–Fri 8:30am–5:30pm', NULL, 'https://dsa.kpr.utar.edu.my/Contact-Us.php', '2026-11-27'),
('S03', 'Clubs & Societies Unit', 'Student Activities', 'dsa@utar.edu.my', '05-468 8888 ext 2570 / 2282', 'DSA, Student Pavilion I', 'Mon–Fri 8:30am–5:30pm', NULL, 'https://dsa.kpr.utar.edu.my/Contact-Us.php', '2026-11-27'),
('S04', 'Sports & Recreation Unit', 'Student Activities', 'dsa@utar.edu.my', '05-468 8888 ext 2281', 'Gym Room C108, Student Pavilion I', 'Mon–Fri', NULL, 'https://dsa.kpr.utar.edu.my/Sports--and--Recreation-Unit.php', '2026-11-27'),
('S05', 'Centre for Healthy Minds and Wellbeing', 'Well-being', 'chmwkpr@utar.edu.my', '05-468 8888 ext 2283 / 2563', 'DSA, Student Pavilion I', 'Mon–Fri 8:30am–5:30pm', NULL, 'https://dsa.kpr.utar.edu.my/Centre-for-Healthy-Minds-and-Wellbeing.php', '2026-11-27'),
('S06', 'Department of Safety and Security (DSS) – Emergency Hotline', 'Safety & Emergency', NULL, '016-210 0863 · ext 2222', 'Kampar Campus', '24 hours, 7 days', NULL, 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('S07', 'International Student Services (DISS), Kampar', 'International', 'diss@utar.edu.my', '05-468 8888 ext 2298 / 2554', 'Upper ground floor, Student Pavilion I', 'Mon–Fri', 'https://diss.utar.edu.my/', 'https://diss.utar.edu.my/', '2026-11-27'),
('S08', 'International Student Services (DISS), Sungai Long', 'International', 'diss-sl@utar.edu.my', '03-9086 0288 ext 717 / 719 / 229', 'Sungai Long Campus', 'Mon–Fri', 'https://diss.utar.edu.my/', 'https://diss.utar.edu.my/', '2026-11-27'),
('S09', 'Hospital UTAR – 24/7 Accident & Emergency', 'Safety & Emergency', NULL, '05-618 1300 · General 05-618 1333', 'Kampar', '24 hours', 'https://utarhospital.org.my/', 'https://dsa.kpr.utar.edu.my/', '2026-11-27'),
('S10', 'Kampar Police', 'Safety & Emergency', NULL, '05-465 2222', 'Kampar', '24 hours', NULL, 'https://dsa.kpr.utar.edu.my/safety-on-campus.php', '2026-11-27'),
('S11', 'Emergency Services (Police / Ambulance / Fire)', 'Safety & Emergency', NULL, '999', 'Malaysia', '24 hours', NULL, NULL, '2026-11-27'),
('S12', 'Befrienders (emotional support)', 'Well-being', NULL, '03-7956 8144 / 03-7956 8145', 'Phone line', '24 hours', NULL, 'https://dsa.kpr.utar.edu.my/Centre-for-Healthy-Minds-and-Wellbeing.php', '2026-11-27'),
('S13', 'Department of Student Affairs (DSA), Sungai Long', 'General Student Support', 'dsa@utar.edu.my', '03-9086 0288 · Hotline 016-210 0862', 'Ground Floor, KB Block, Sungai Long Campus', 'Mon–Fri 8:30am–5:30pm', NULL, 'https://dsa.sl.utar.edu.my/Contact-us.php', '2026-11-27'),
('S14', 'Department of Safety & Security, Sungai Long – 24h line', 'Safety & Emergency', NULL, '016-210 0861', 'Sungai Long Campus', '24 hours', NULL, 'https://dsa.sl.utar.edu.my/Centre_for_Healthy_Minds_-and-_Wellbeing.php', '2026-11-27'),
('S15', 'Centre for Healthy Minds & Wellbeing, Sungai Long', 'Well-being', 'cgusl@utar.edu.my', '03-9086 0288 ext 823 / 824', 'DSA, Ground Floor, KB Block', 'Mon–Fri 8:30am–5:30pm', NULL, 'https://dsa.sl.utar.edu.my/Centre_for_Healthy_Minds_-and-_Wellbeing.php', '2026-11-27');

-- --------------------------------------------------------

--
-- 表的结构 `support_routing`
--

CREATE TABLE `support_routing` (
  `routeID` varchar(10) NOT NULL,
  `intent_key` enum('accommodation','student_activities','wellbeing','international','safety','general') NOT NULL,
  `contactID` varchar(10) NOT NULL,
  `campus` varchar(30) DEFAULT NULL,
  `priority` tinyint(4) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `support_routing`
--

INSERT INTO `support_routing` (`routeID`, `intent_key`, `contactID`, `campus`, `priority`) VALUES
('R01', 'accommodation', 'S02', 'Kampar', 1),
('R02', 'student_activities', 'S03', 'Kampar', 1),
('R03', 'student_activities', 'S04', 'Kampar', 2),
('R04', 'wellbeing', 'S05', 'Kampar', 1),
('R05', 'international', 'S07', 'Kampar', 1),
('R06', 'safety', 'S06', 'Kampar', 1),
('R07', 'safety', 'S09', 'Kampar', 2),
('R08', 'safety', 'S10', 'Kampar', 3),
('R09', 'safety', 'S11', NULL, 1),
('R10', 'accommodation', 'S13', 'Sungai Long', 1),
('R11', 'student_activities', 'S13', 'Sungai Long', 1),
('R12', 'wellbeing', 'S15', 'Sungai Long', 1),
('R13', 'international', 'S08', 'Sungai Long', 1),
('R14', 'safety', 'S14', 'Sungai Long', 1),
('R15', 'safety', 'S11', NULL, 1),
('R16', 'general', 'S01', 'Kampar', 1),
('R17', 'general', 'S13', 'Sungai Long', 1);

--
-- 转储表的索引
--

--
-- 表的索引 `accommodation`
--
ALTER TABLE `accommodation`
  ADD PRIMARY KEY (`accommodationID`),
  ADD KEY `idx_acc_campus` (`campus`),
  ADD KEY `idx_acc_price` (`rentalPrice`),
  ADD KEY `idx_acc_distance` (`distanceFromCampus`),
  ADD KEY `idx_acc_roomtype` (`roomType`);

--
-- 表的索引 `accommodation_amenity`
--
ALTER TABLE `accommodation_amenity`
  ADD PRIMARY KEY (`accommodationID`,`amenityID`),
  ADD KEY `amenityID` (`amenityID`);

--
-- 表的索引 `amenity`
--
ALTER TABLE `amenity`
  ADD PRIMARY KEY (`amenityID`),
  ADD UNIQUE KEY `amenityName` (`amenityName`);

--
-- 表的索引 `campus_edges`
--
ALTER TABLE `campus_edges`
  ADD PRIMARY KEY (`edgeID`),
  ADD KEY `idx_edge_from` (`fromNodeID`),
  ADD KEY `fk_edge_to` (`toNodeID`);

--
-- 表的索引 `campus_event`
--
ALTER TABLE `campus_event`
  ADD PRIMARY KEY (`eventID`),
  ADD KEY `idx_event_date` (`eventDate`),
  ADD KEY `idx_event_club` (`clubID`);

--
-- 表的索引 `campus_facility`
--
ALTER TABLE `campus_facility`
  ADD PRIMARY KEY (`facilityID`),
  ADD KEY `idx_facility_category` (`category`);

--
-- 表的索引 `campus_nodes`
--
ALTER TABLE `campus_nodes`
  ADD PRIMARY KEY (`nodeID`),
  ADD UNIQUE KEY `uq_campus_node` (`campus`,`nodeName`);

--
-- 表的索引 `chat_log`
--
ALTER TABLE `chat_log`
  ADD PRIMARY KEY (`logID`),
  ADD KEY `idx_chat_log_created` (`created_at`),
  ADD KEY `idx_chat_log_intent` (`predicted_intent`);

--
-- 表的索引 `clubs`
--
ALTER TABLE `clubs`
  ADD PRIMARY KEY (`club_id`);

--
-- 表的索引 `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`dept_id`);

--
-- 表的索引 `events`
--
ALTER TABLE `events`
  ADD PRIMARY KEY (`event_id`),
  ADD KEY `club_id` (`club_id`);

--
-- 表的索引 `facilities`
--
ALTER TABLE `facilities`
  ADD PRIMARY KEY (`facility_id`);

--
-- 表的索引 `facility_status`
--
ALTER TABLE `facility_status`
  ADD PRIMARY KEY (`facilityID`);

--
-- 表的索引 `facility_status_history`
--
ALTER TABLE `facility_status_history`
  ADD PRIMARY KEY (`historyID`),
  ADD KEY `idx_status_history_facility_time` (`facilityID`,`updated_at`);

--
-- 表的索引 `faq`
--
ALTER TABLE `faq`
  ADD PRIMARY KEY (`faqID`);

--
-- 表的索引 `faqs`
--
ALTER TABLE `faqs`
  ADD PRIMARY KEY (`faq_id`);

--
-- 表的索引 `programmes`
--
ALTER TABLE `programmes`
  ADD PRIMARY KEY (`programme_id`);

--
-- 表的索引 `scholarships`
--
ALTER TABLE `scholarships`
  ADD PRIMARY KEY (`rule_id`);

--
-- 表的索引 `student_club`
--
ALTER TABLE `student_club`
  ADD PRIMARY KEY (`clubID`);

--
-- 表的索引 `support_contact`
--
ALTER TABLE `support_contact`
  ADD PRIMARY KEY (`contactID`);

--
-- 表的索引 `support_routing`
--
ALTER TABLE `support_routing`
  ADD PRIMARY KEY (`routeID`),
  ADD UNIQUE KEY `uq_support_route` (`intent_key`,`contactID`,`campus`),
  ADD KEY `idx_support_route_intent` (`intent_key`,`campus`,`priority`),
  ADD KEY `fk_support_route_contact` (`contactID`);

--
-- 在导出的表使用AUTO_INCREMENT
--

--
-- 使用表AUTO_INCREMENT `campus_edges`
--
ALTER TABLE `campus_edges`
  MODIFY `edgeID` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- 使用表AUTO_INCREMENT `campus_nodes`
--
ALTER TABLE `campus_nodes`
  MODIFY `nodeID` int(11) NOT NULL AUTO_INCREMENT;

--
-- 使用表AUTO_INCREMENT `chat_log`
--
ALTER TABLE `chat_log`
  MODIFY `logID` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- 使用表AUTO_INCREMENT `facility_status_history`
--
ALTER TABLE `facility_status_history`
  MODIFY `historyID` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- 限制导出的表
--

--
-- 限制表 `accommodation_amenity`
--
ALTER TABLE `accommodation_amenity`
  ADD CONSTRAINT `accommodation_amenity_ibfk_1` FOREIGN KEY (`accommodationID`) REFERENCES `accommodation` (`accommodationID`) ON DELETE CASCADE,
  ADD CONSTRAINT `accommodation_amenity_ibfk_2` FOREIGN KEY (`amenityID`) REFERENCES `amenity` (`amenityID`) ON DELETE CASCADE;

--
-- 限制表 `campus_edges`
--
ALTER TABLE `campus_edges`
  ADD CONSTRAINT `fk_edge_from` FOREIGN KEY (`fromNodeID`) REFERENCES `campus_nodes` (`nodeID`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_edge_to` FOREIGN KEY (`toNodeID`) REFERENCES `campus_nodes` (`nodeID`) ON DELETE CASCADE;

--
-- 限制表 `campus_event`
--
ALTER TABLE `campus_event`
  ADD CONSTRAINT `fk_event_club` FOREIGN KEY (`clubID`) REFERENCES `student_club` (`clubID`) ON DELETE SET NULL;

--
-- 限制表 `events`
--
ALTER TABLE `events`
  ADD CONSTRAINT `events_ibfk_1` FOREIGN KEY (`club_id`) REFERENCES `clubs` (`club_id`) ON DELETE CASCADE;

--
-- 限制表 `facility_status`
--
ALTER TABLE `facility_status`
  ADD CONSTRAINT `fk_status_facility` FOREIGN KEY (`facilityID`) REFERENCES `campus_facility` (`facilityID`) ON DELETE CASCADE;

--
-- 限制表 `facility_status_history`
--
ALTER TABLE `facility_status_history`
  ADD CONSTRAINT `fk_status_history_facility` FOREIGN KEY (`facilityID`) REFERENCES `campus_facility` (`facilityID`) ON DELETE CASCADE;

--
-- 限制表 `support_routing`
--
ALTER TABLE `support_routing`
  ADD CONSTRAINT `fk_support_route_contact` FOREIGN KEY (`contactID`) REFERENCES `support_contact` (`contactID`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
