export type SubRegion =
  | "Islamabad & Potohar"
  | "Central & Upper Punjab"
  | "South Punjab & Thal Belt"
  | "Karachi & Coastal Sindh"
  | "Interior Sindh"
  | "Khyber Pakhtunkhwa"
  | "Balochistan";

export interface RailwayStation {
  city: string;
  station: string;
  province: "Punjab" | "Sindh" | "KPK" | "Balochistan" | "ICT";
  subRegion: SubRegion;
  platforms: number;
  facilities: string[];
  mapUrl: string;
}

const makeMapUrl = (station: string, city: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${station} Railway Station ${city} Pakistan`
  )}`;

const rawStations: Omit<RailwayStation, "mapUrl">[] = [
  // Islamabad & Potohar
  { city: "Islamabad", station: "Margalla Station", province: "ICT", subRegion: "Islamabad & Potohar", platforms: 6, facilities: ["Waiting Lounge", "Ticket Counter", "Parking"] },
  { city: "Golra Sharif", station: "Golra Sharif Junction", province: "ICT", subRegion: "Islamabad & Potohar", platforms: 4, facilities: ["Heritage Museum", "Waiting Area", "Mosque"] },
  { city: "Tarnol", station: "Tarnol Station", province: "ICT", subRegion: "Islamabad & Potohar", platforms: 2, facilities: ["Ticket Booth", "Shaded Platform"] },
  { city: "Rawalpindi", station: "Rawalpindi Station", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 8, facilities: ["AC Lounge", "Food Court", "ATM", "Parking"] },
  { city: "Rawalpindi (Chaklala)", station: "Chaklala Station", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 3, facilities: ["Ticket Counter", "Waiting Area"] },
  { city: "Taxila", station: "Taxila Cantt", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 4, facilities: ["Waiting Room", "Ticket Counter"] },
  { city: "Attock", station: "Attock City", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 4, facilities: ["Waiting Room", "Canteen", "Mosque"] },
  { city: "Hasan Abdal", station: "Hasan Abdal Station", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 3, facilities: ["Waiting Area", "Parking"] },
  { city: "Wah", station: "Wah Station", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 2, facilities: ["Ticket Counter", "Platform Shelter"] },
  { city: "Gujar Khan", station: "Gujar Khan Station", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Jhelum", station: "Jhelum Station", province: "Punjab", subRegion: "Islamabad & Potohar", platforms: 4, facilities: ["Waiting Lounge", "Canteen", "Parking"] },

  // Central & Upper Punjab
  { city: "Lahore", station: "Lahore Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 12, facilities: ["Executive Lounge", "Food Court", "ATM", "Cargo Office", "Parking"] },
  { city: "Lahore (Shahdara)", station: "Shahdara Bagh Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 4, facilities: ["Ticket Counter", "Waiting Area"] },
  { city: "Faisalabad", station: "Faisalabad Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 6, facilities: ["AC Lounge", "Food Stalls", "Parking", "ATM"] },
  { city: "Lala Musa", station: "Lala Musa Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 5, facilities: ["Waiting Room", "Canteen"] },
  { city: "Gujrat", station: "Gujrat Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Room", "Ticket Counter"] },
  { city: "Wazirabad", station: "Wazirabad Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 5, facilities: ["Waiting Area", "Canteen", "Mosque"] },
  { city: "Gujranwala", station: "Gujranwala Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 4, facilities: ["Waiting Lounge", "Ticket Counter", "Parking"] },
  { city: "Eminabad", station: "Eminabad Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Sialkot", station: "Sialkot Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 4, facilities: ["Waiting Room", "Cargo Counter", "Parking"] },
  { city: "Narowal", station: "Narowal Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Sheikhupura", station: "Sheikhupura Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Mosque"] },
  { city: "Raiwind", station: "Raiwind Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 5, facilities: ["Waiting Lounge", "Ticket Counter", "Parking"] },
  { city: "Kasur", station: "Kasur Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Okara", station: "Okara Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Canteen"] },
  { city: "Sahiwal", station: "Sahiwal Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 4, facilities: ["AC Lounge", "Food Stalls", "Parking"] },
  { city: "Chichawatni", station: "Chichawatni Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Sargodha", station: "Sargodha Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 4, facilities: ["Waiting Room", "Canteen", "Parking"] },
  { city: "Bhalwal", station: "Bhalwal Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Mandi Bahauddin", station: "Mandi Bahauddin Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Pind Dadan Khan", station: "Pind Dadan Khan Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Chiniot", station: "Chiniot Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Jhang", station: "Jhang Sadar", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Shorkot", station: "Shorkot Cantt Junction", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Toba Tek Singh", station: "Toba Tek Singh Station", province: "Punjab", subRegion: "Central & Upper Punjab", platforms: 3, facilities: ["Waiting Area", "Parking"] },

  // South Punjab & Thal Belt
  { city: "Multan", station: "Multan Cantt", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 8, facilities: ["Executive Lounge", "Food Court", "ATM", "Parking"] },
  { city: "Khanewal", station: "Khanewal Junction", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 6, facilities: ["Waiting Lounge", "Canteen", "Mosque"] },
  { city: "Mian Channu", station: "Mian Channu Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Mianwali", station: "Mianwali Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Area", "Ticket Counter", "Mosque"] },
  { city: "Daud Khel", station: "Daud Khel Junction", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Area"] },
  { city: "Kundian", station: "Kundian Junction", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Bhakkar", station: "Bhakkar Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Area", "Ticket Counter", "Mosque"] },
  { city: "Darya Khan", station: "Darya Khan Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 2, facilities: ["Ticket Booth", "Shaded Platform"] },
  { city: "Layyah", station: "Layyah Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Area", "Ticket Counter", "Parking"] },
  { city: "Karor Lal Esan", station: "Karor Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Kot Addu", station: "Kot Addu Junction", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Muzaffargarh", station: "Muzaffargarh Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Dera Ghazi Khan", station: "D.G. Khan Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Room", "Parking"] },
  { city: "Rajanpur", station: "Rajanpur Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Jampur", station: "Jampur Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Lodhran", station: "Lodhran Junction", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Dunyapur", station: "Dunyapur Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Bahawalpur", station: "Bahawalpur Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 5, facilities: ["AC Lounge", "Food Stalls", "Parking"] },
  { city: "Samasatta", station: "Samasatta Junction", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 4, facilities: ["Waiting Area", "Mosque"] },
  { city: "Dera Nawab Sahib", station: "Dera Nawab Sahib Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Liaquatpur", station: "Liaquatpur Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Khanpur", station: "Khanpur Junction", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Rahim Yar Khan", station: "Rahim Yar Khan Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 4, facilities: ["AC Lounge", "Food Stalls", "Parking"] },
  { city: "Sadiqabad", station: "Sadiqabad Station", province: "Punjab", subRegion: "South Punjab & Thal Belt", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },

  // Karachi & Coastal Sindh
  { city: "Karachi", station: "Karachi Cantt", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 10, facilities: ["Executive Lounge", "Food Court", "ATM", "Cargo Office", "Parking"] },
  { city: "Karachi (City)", station: "Karachi City Station", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 8, facilities: ["Waiting Lounge", "Ticket Counter", "Cargo Yard"] },
  { city: "Karachi (Drigh Road)", station: "Drigh Road Station", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 4, facilities: ["Ticket Counter", "Waiting Area"] },
  { city: "Karachi (Landhi)", station: "Landhi Junction", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 4, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Karachi (Bin Qasim)", station: "Bin Qasim Station", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 3, facilities: ["Cargo Link", "Ticket Booth"] },
  { city: "Karachi (Baldia)", station: "Baldia Station", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Thatta", station: "Jungshahi / Braudabad", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Badin", station: "Badin Station", province: "Sindh", subRegion: "Karachi & Coastal Sindh", platforms: 2, facilities: ["Waiting Area"] },

  // Interior Sindh
  { city: "Hyderabad", station: "Hyderabad Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 6, facilities: ["AC Lounge", "Food Court", "ATM", "Parking"] },
  { city: "Kotri", station: "Kotri Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 5, facilities: ["Waiting Room", "Canteen"] },
  { city: "Jamshoro", station: "Cadet College Petaro", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Tando Adam", station: "Tando Adam Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Mirpur Khas", station: "Mirpur Khas Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Nawabshah", station: "Nawabshah (Shaheed Benazirabad)", province: "Sindh", subRegion: "Interior Sindh", platforms: 4, facilities: ["AC Lounge", "Ticket Counter", "Parking"] },
  { city: "Matiari", station: "Matiari Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Naushahro Feroze", station: "Bhiria Road / Padidan", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Mehrabpur", station: "Mehrabpur Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Khairpur", station: "Khairpur Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 3, facilities: ["Waiting Area", "Mosque"] },
  { city: "Rohri", station: "Rohri Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 6, facilities: ["Waiting Lounge", "Food Stalls", "ATM", "Parking"] },
  { city: "Sukkur", station: "Sukkur Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 4, facilities: ["Waiting Room", "Ticket Counter", "Parking"] },
  { city: "Ghotki", station: "Ghotki Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Mirpur Mathelo", station: "Mirpur Mathelo Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Daharki", station: "Daharki Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Pano Aqil", station: "Pano Aqil Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 3, facilities: ["Waiting Area"] },
  { city: "Shikarpur", station: "Shikarpur Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Larkana", station: "Larkana Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 4, facilities: ["Waiting Lounge", "Canteen", "Parking"] },
  { city: "Badah", station: "Badah (Mohenjo-daro)", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Heritage Access", "Ticket Booth"] },
  { city: "Dadu", station: "Dadu Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Sehwan Sharif", station: "Sehwan Sharif Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 3, facilities: ["Waiting Area", "Mosque"] },
  { city: "Bhan Sayadabad", station: "Bhan Sayadabad Station", province: "Sindh", subRegion: "Interior Sindh", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Jacobabad", station: "Jacobabad Junction", province: "Sindh", subRegion: "Interior Sindh", platforms: 4, facilities: ["Waiting Room", "Canteen"] },

  // Khyber Pakhtunkhwa
  { city: "Peshawar", station: "Peshawar Cantt", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 6, facilities: ["AC Lounge", "Food Court", "ATM", "Parking"] },
  { city: "Peshawar (City)", station: "Peshawar City Station", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Nowshera", station: "Nowshera Junction", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Akora Khattak", station: "Akora Khattak Station", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Pabbi", station: "Pabbi Station", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Jahangira Road", station: "Jahangira Road Station", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Kohat", station: "Kohat Cantonment", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 3, facilities: ["Waiting Area", "Ticket Counter"] },
  { city: "Haripur", station: "Haripur Hazara", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Havelian", station: "Havelian Station", province: "KPK", subRegion: "Khyber Pakhtunkhwa", platforms: 3, facilities: ["Waiting Room", "Parking"] },

  // Balochistan
  { city: "Quetta", station: "Quetta Station", province: "Balochistan", subRegion: "Balochistan", platforms: 5, facilities: ["AC Lounge", "Canteen", "ATM", "Parking"] },
  { city: "Sibi", station: "Sibi Junction", province: "Balochistan", subRegion: "Balochistan", platforms: 4, facilities: ["Waiting Room", "Canteen"] },
  { city: "Mach", station: "Mach Station", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Kolpur", station: "Kolpur Station", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Spezand", station: "Spezand Junction", province: "Balochistan", subRegion: "Balochistan", platforms: 3, facilities: ["Waiting Area"] },
  { city: "Bostan", station: "Bostan Junction", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Ticket Booth"] },
  { city: "Chaman", station: "Chaman Station", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Waiting Area", "Cargo Yard"] },
  { city: "Nushki", station: "Nushki Station", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Dalbandin", station: "Dalbandin Station", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Waiting Area"] },
  { city: "Taftan", station: "Koh-e-Taftan", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Border Post", "Waiting Area"] },
  { city: "Dera Murad Jamali", station: "Dera Murad Jamali Station", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Ticket Counter"] },
  { city: "Dera Allah Yar", station: "Dera Allah Yar Station", province: "Balochistan", subRegion: "Balochistan", platforms: 2, facilities: ["Ticket Counter"] },
];

export const PAKISTAN_STATIONS: RailwayStation[] = rawStations.map((s) => ({
  ...s,
  mapUrl: makeMapUrl(s.station, s.city),
}));

export const SUB_REGION_ORDER: SubRegion[] = [
  "Islamabad & Potohar",
  "Central & Upper Punjab",
  "South Punjab & Thal Belt",
  "Karachi & Coastal Sindh",
  "Interior Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
];