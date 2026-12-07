// RE OS Pilot — Pinkwall project data.
// Source: pinkwall/vault/ (fetched from pinkwallgroup.com on 29 Nov 2026). Everything here is
// their website's claim — not independently verified by us. No price appears anywhere on their
// site — hence "Price on Request" everywhere until a verified price is entered in the admin.
// RERA: numbers are shown only where verified (pinkwall/PRICE_AND_RERA_RESEARCH.md, 4 Dec 2026);
// where there is a problem (Shyam Vatika placeholder, Ganesh Vihar agent-type number, Maharaja
// has no number) the wording is honest — a placeholder number will never be published.
// Gallery (5 Dec 2026 enrichment): images selected per research Section 5.2. kind "render" =
// 3D render (labelled "Artist's Impression (3D Render)"), "photo" = real photograph (no label),
// "layout" = layout plan (labelled "Layout Plan"). Shared stock renders that are identical
// across Vrindavan City / Shyam Vatika / Maharaja Themed Mansion are never used.
export type GalleryKind = "render" | "photo" | "layout";
export interface GalleryItem {
  n: number; // asset index -> /assets/<slug>-g<n>-480.webp + -<big>.webp
  kind: GalleryKind;
  big: number; // width of the large variant (1024, or layout-plan width)
  caption: string;
  tag?: string; // optional label override (e.g. "Location Map" for a layout-kind map)
}
export interface Project {
  slug: string;
  name: string;
  tagline: string;
  type: string;
  typeShort: string;
  category: "plots" | "villas" | "farm";
  location: string;
  corridor: string;
  rera: string; // public wording
  reraNumber?: string; // only where a real RAJ/P number exists
  reraNote?: string;
  imageBase: string; // /assets/<base> -> <base>-480/768/1024.webp + <base>.jpg
  imageW: number;
  imageH: number;
  heroKind: GalleryKind; // "photo" only where the banner is a confirmed real photograph
  gallery: GalleryItem[];
  sizes: string[];
  overview: string;
  reasons: string[];
  amenities: string[];
  nearby: string[];
  featured?: boolean;
}

export const projects: Project[] = [
  {
    slug: "vedic-villa",
    name: "Vedic Villa",
    tagline: "Holistic Living — modern architecture, Vastu principles.",
    type: "46 × 3 BHK Villas + Commercial Shops",
    typeShort: "3 BHK Villas",
    category: "villas",
    location: "Gandhi Path (W), Vaishali Nagar, Jaipur",
    corridor: "Vaishali Nagar",
    rera: "RAJ/P/2020/1198",
    reraNumber: "RAJ/P/2020/1198",
    imageBase: "/assets/vedicvilla",
    imageW: 900,
    imageH: 493,
    heroKind: "render",
    gallery: [
      { n: 2, kind: "render", big: 1024, caption: "Kids play area and park" },
      { n: 3, kind: "render", big: 1024, caption: "Aerial view of villa rows" },
      { n: 4, kind: "render", big: 1024, caption: "Villa exteriors" },
      { n: 5, kind: "render", big: 1024, caption: "Internal street with villa rows" },
      { n: 6, kind: "render", big: 1024, caption: "Bedroom interior" },
      { n: 7, kind: "layout", big: 1024, caption: "Layout plan" },
    ],
    sizes: ["71 sq. yd.", "75 sq. yd.", "83 sq. yd.", "87 sq. yd.", "100 sq. yd.", "110 sq. yd."],
    overview:
      "A secured township of 46 luxurious 3 BHK villas blending modern architecture with Vastu principles in Gandhi Path (W), Vaishali Nagar — swimming pool, clubhouse, indoor gym, temple and a separate commercial zone.",
    reasons: ["Vaishali Nagar Prime Location", "Mansarovar Metro Station Nearby", "Close to Major Markets", "Top Schools Nearby", "Hospitals Nearby"],
    amenities: ["Club House", "24×7 Security Guard", "Community Hall", "Landscape Garden", "Vastu Friendly", "Senior Citizen Space", "Power Backup", "Convenience Store", "CCTV", "GYM", "Optical Fiber Connectivity", "Cafe", "Swimming Pool", "Temple", "Kids Play Area"],
    nearby: ["Mansarovar Metro Station", "International Airport", "Major Markets", "Top Schools", "Hospitals"],
    featured: true,
  },
  {
    slug: "swarn-nagari-vistar",
    name: "Swarn Nagari Vistar",
    tagline: "Where your future turns golden.",
    type: "Residential + Commercial Plots & Shops",
    typeShort: "Plots & Shops",
    category: "plots",
    location: "Near Jagannath University, NH-52 (Tonk Road), Chaksu, Jaipur",
    corridor: "Tonk Road",
    rera: "RAJ/P/2026/4939",
    reraNumber: "RAJ/P/2026/4939",
    imageBase: "/assets/swarnnagrivistar",
    imageW: 1024,
    imageH: 561,
    heroKind: "render",
    gallery: [
      { n: 1, kind: "render", big: 1024, caption: "Entrance gate at dusk" },
      { n: 2, kind: "render", big: 1024, caption: "Entrance gate — daytime view" },
      { n: 4, kind: "render", big: 1024, caption: "Internal road with water tank" },
      { n: 5, kind: "render", big: 1024, caption: "Sports and facility area — aerial view" },
      { n: 6, kind: "render", big: 1024, caption: "Entrance gate — evening lighting" },
      { n: 7, kind: "layout", big: 960, caption: "Proposed layout plan" },
    ],
    sizes: ["Residential: 50–251 sq. yd.", "Commercial: 80–210 sq. yd.", "Shops: 10 × 10 ft"],
    overview:
      "A residential and commercial plotting township near Jagannath University on NH-52 (Tonk Road), Chaksu, Jaipur — premium plots, excellent connectivity and world-class amenities in one of Jaipur's fastest-growing corridors.",
    reasons: ["University Zone Advantage", "Jaipur's Emerging Growth Corridor", "Planned Township Living", "Residential + Commercial Mix", "Premium Gated Community", "200-Ft Main Road Location", "Ring Road Connectivity"],
    amenities: ["Temple", "Sports Arena", "Ayurveda Resort", "Fully Gated Township", "Wide Internal Roads", "Underground Water Line", "Road Lighting", "Underground Electrification", "Landscaped Garden", "Overhead Water Tank", "Open Gym", "Walking Track", "Senior Citizen Sitting Area", "Planned Commercial Zone", "Community Open Spaces", "Underground Sewerage", "Modern Township Infrastructure"],
    nearby: ["Jagannath University — Nearby", "Jaipur Ring Road — Approx. 10 Minutes", "Chokhi Dhani — Approx. 16 Minutes", "NH-52 — Direct Access", "Jaipur International Airport — Approx. 25–30 Minutes"],
    featured: true,
  },
  {
    slug: "maharaja-themed-mansion",
    name: "Maharaja Themed Mansion",
    tagline: "Live Like Royalty in Maharaja.",
    type: "Premium Villas — 3 / 4 / 5 BHK",
    typeShort: "Premium Villas",
    category: "villas",
    location: "Mahindra SEZ Road, Ajmer Road, Jaipur",
    corridor: "Ajmer Road",
    rera: "JDA Approved",
    reraNote:
      "This project is listed as JDA Approved; no RERA registration number is shown. For verified details, please check the RERA Authority website or contact us.",
    imageBase: "/assets/maharajathemedmansion",
    imageW: 1024,
    imageH: 561,
    heroKind: "photo",
    gallery: [
      { n: 1, kind: "photo", big: 1024, caption: "Built villas" },
      { n: 2, kind: "photo", big: 1024, caption: "Villa interior — staircase" },
      { n: 3, kind: "photo", big: 1024, caption: "Villa interior — kitchen" },
      { n: 4, kind: "photo", big: 1024, caption: "Villa interior — living room" },
      { n: 5, kind: "layout", big: 1200, caption: "Layout plan" },
    ],
    sizes: ["3 BHK: 111 sq. yd.", "4 BHK: 125–200 sq. yd.", "5 BHK: 222–300 sq. yd."],
    overview:
      "Premium themed villas on Mahindra SEZ Road, Ajmer Road — royal-inspired architecture with modern comfort, near DPS School and Mahindra SEZ.",
    reasons: ["Near Mahindra SEZ", "Near DPS School", "On the Jaipur–Ajmer Highway", "Themed premium architecture"],
    amenities: ["Park", "Kids Play Area", "Temple", "Open GYM", "Underground Water Lane", "24×7 Security"],
    nearby: ["DPS School", "Mahindra SEZ", "Jaipur–Ajmer Highway"],
    featured: true,
  },
  {
    slug: "pari-nature-farms",
    name: "Pari Nature Farms",
    tagline: "Built like a destination, felt like an experience.",
    type: "Premium Farm Plots",
    typeShort: "Farm Plots",
    category: "farm",
    location: "Ajmer Road – Jobner, Jaipur",
    corridor: "Ajmer Road",
    rera: "RAJ/P/2026/4925",
    reraNumber: "RAJ/P/2026/4925",
    imageBase: "/assets/parinaturefarms",
    imageW: 1024,
    imageH: 561,
    heroKind: "render",
    gallery: [
      { n: 1, kind: "render", big: 1024, caption: "Grand entrance at dusk" },
      { n: 2, kind: "render", big: 1024, caption: "Master plan view" },
      { n: 3, kind: "render", big: 1024, caption: "Clubhouse dining interior" },
      { n: 4, kind: "render", big: 1024, caption: "Clubhouse exterior and garden" },
      { n: 5, kind: "render", big: 1024, caption: "Entrance roundabout with fountain" },
      { n: 6, kind: "render", big: 1024, caption: "Aerial view of entrance and parking" },
      { n: 7, kind: "layout", big: 1600, caption: "Layout plan" },
    ],
    sizes: ["100 sq. yd.", "177–260 sq. yd.", "261–500 sq. yd."],
    overview:
      "A premium farm plot community at Ajmer Road–Jobner for those who seek a peaceful retreat amidst nature without compromising on comfort — spacious farm plots where nature, leisure and modern living come together.",
    reasons: ["Private Farm Living", "Premium Community Development", "Nature-Centric Lifestyle", "Weekend Home Opportunity", "Wellness & Recreation", "Peaceful Nature Living"],
    amenities: ["Grand Heritage Entrance", "Clubhouse", "Fitness Zone", "Sports Arena", "Kids Play Area", "Bird Watching Point", "Sunset View Point", "Lotus Pond", "Nature Walk Trails", "Banquet & Open Lawn", "Wellness Spa & Therapy", "Premium Dining Spaces", "Swimming Pool with Sundeck", "Landscaped Green Areas", "Community Gathering Spaces"],
    nearby: ["Jobner Railway Station — Approx. 15 Minutes", "Vaishali Nagar — Approx. 40 Minutes", "Kishangarh Airport — Approx. 45 Minutes", "Jaipur Railway Station — Approx. 60 Minutes"],
  },
  {
    slug: "vrindavan-city",
    name: "Vrindavan City",
    tagline: "Where Connectivity Meets Opportunity.",
    type: "Residential + Commercial Plots",
    typeShort: "Plots",
    category: "plots",
    location: "Mothu Ka Bas, Main Jaipur–Sikar Express Highway, Jaipur",
    corridor: "Sikar Road",
    rera: "RAJ/P/2024/3035",
    reraNumber: "RAJ/P/2024/3035",
    imageBase: "/assets/vrindavancity",
    imageW: 900,
    imageH: 493,
    heroKind: "photo",
    gallery: [
      { n: 1, kind: "photo", big: 1024, caption: "Aerial view of the site" },
      { n: 2, kind: "layout", big: 1600, caption: "Layout plan" },
    ],
    sizes: ["Residential: 53–100 sq. yd.", "Residential: Above 100 sq. yd.", "Commercial: 597 sq. yd."],
    overview:
      "Residential and commercial plots at Mothu Ka Bas on the Main Jaipur–Sikar Express Highway — modern amenities for both living and business needs, with excellent connectivity.",
    reasons: ["Peaceful Nature Living", "Jaipur–Sikar Highway Frontage", "14 Number Bridge Nearby", "Modern Facilities"],
    amenities: ["Damar Roads", "Plantation", "Park", "Kids Play Area", "Meditation Area", "Temple", "Underground Sewerage Lane", "Underground Water Lane", "Underground Electricity Lane"],
    nearby: ["Jaipur–Sikar Express Highway — 500 meters", "14 Number Bridge — 10-minute drive"],
  },
  {
    slug: "ganesh-vihar-vistar",
    name: "Ganesh Vihar Vistar",
    tagline: "A Plot of Land, A World of Possibilities.",
    type: "Plotting Township",
    typeShort: "Plots",
    category: "plots",
    location: "Shivdaspura, Tonk Road, Jaipur",
    corridor: "Tonk Road",
    rera: "RERA number to be confirmed",
    reraNote:
      "The RERA registration number for this project is yet to be confirmed. For verified details, please check the RERA Authority website or contact us.",
    imageBase: "/assets/ganeshviharvistar",
    imageW: 1024,
    imageH: 561,
    heroKind: "render",
    gallery: [
      { n: 1, kind: "render", big: 1024, caption: "Entrance gate" },
      { n: 2, kind: "render", big: 1024, caption: "Entrance gate at night" },
      { n: 3, kind: "render", big: 1024, caption: "Park and temple view" },
      { n: 4, kind: "render", big: 1024, caption: "Open gym and play area" },
      { n: 5, kind: "render", big: 1024, caption: "Kids play area" },
      { n: 6, kind: "render", big: 1024, caption: "Temple walkway" },
      { n: 7, kind: "render", big: 1024, caption: "Temple" },
      { n: 8, kind: "layout", big: 1024, caption: "Layout plan" },
    ],
    sizes: ["100 sq. yd.", "177–260 sq. yd.", "261–500 sq. yd."],
    overview:
      "A plotting township at Shivdaspura on Tonk Road, opposite the Shivdaspura Economic Hub — ready-to-build plots in a fully gated township.",
    reasons: ["Opposite Shivdaspura Economic Hub", "Ring Road — 3 minutes", "Fully Gated Township", "Ready-to-build plots"],
    amenities: ["Fully Gated Township", "Interlock Tile Roads", "Underground Water Line", "Vastu Friendly", "Road Lighting", "Khatu Shyam & Jain Temple", "Underground Electrification", "Landscaped Garden", "Kids Play Area", "CCTV", "Overhead Water Tank", "Open Gym", "Senior Citizen Sitting Area", "Plot Demarcation", "Community Hall", "Water Harvesting", "Walking Track"],
    nearby: ["Shivdaspura Economic Hub — opposite the project", "Ring Road — 3 minutes", "Jaipur Airport — 20 minutes", "Bombay & Mahatma Gandhi Hospitals — 10 minutes", "JECRC & Poornima University — 10 minutes", "Khatu Shyam & Jain Temple, Bada Padampura — a few minutes", "Chokhi Dhani / Pride Amber Vilas — 12 minutes", "Shivdaspura Railway Station — 5 minutes", "Jaipur–Kota Road (300 ft main road) — 30 seconds"],
  },
  {
    slug: "shyam-vatika",
    name: "Shyam Vatika",
    tagline: "The home of your dreams is waiting for you.",
    type: "Residential + Commercial Plots",
    typeShort: "Plots",
    category: "plots",
    location: "Ring Road, Muhana, Sanganer, Jaipur",
    corridor: "Ring Road",
    rera: "RERA number to be confirmed",
    reraNote:
      "The RERA registration number for this project is yet to be confirmed. For verified details, please check the RERA Authority website or contact us.",
    imageBase: "/assets/shyamvatika",
    imageW: 1024,
    imageH: 561,
    heroKind: "photo",
    gallery: [
      { n: 1, kind: "photo", big: 1024, caption: "Entrance gate" },
      { n: 2, kind: "layout", big: 1600, caption: "Location map", tag: "Location Map" },
    ],
    sizes: ["Residential: 75–120 sq. yd.", "Residential: Above 120 sq. yd.", "Commercial: 448 sq. yd."],
    overview:
      "Residential and commercial plots near Ring Road at Muhana, Sanganer — a fully gated township with landscaped gardens and 24×7 security.",
    reasons: ["Ring Road — 800 meters", "Muhana Mandi — 5-minute drive", "Fully Gated Township", "Pollution-Free Environment"],
    amenities: ["Damar Roads", "Landscaped Garden", "Kids Play Area", "Temple", "Fully Gated Township", "24-Hour Water Supply", "Vastu Friendly", "Pollution-Free Environment", "Road Lighting", "24×7 Security"],
    nearby: ["Muhana Mandi — 5-minute drive", "Ring Road — 800 meters", "Jaipur Airport — 15 km"],
  },
];

export const company = {
  name: "Pinkwall Group",
  office: "Pinkwall House, 212, Oriental Arcade, Opp. Akshaypatra Mandir, Mahal Road, Jagatpura, Jaipur",
  email: "info@pinkwallgroup.com",
  // Their website's main published number (click-to-call uses this — it is the real, public number)
  phoneDisplay: "92512 20418",
  phoneTel: "+919251220418",
  // WhatsApp number — their published number is the default (public on their website).
  // The client can set a different lead number from the Connect screen (settings.waNumber override).
  waNumber: "919251220418",
  waLabel: "92512 20418",
  stats: [
    { num: "10+", label: "Years of Experience" },
    { num: "5 Lakh", label: "Sq. Yards Delivered" },
    { num: "1000+", label: "Happy Families" },
    { num: "7", label: "Projects" },
  ],
  team: [
    { name: "Mr. Manoj Srivastava", role: "Chairman" },
    { name: "Mr. Tushar Srivastava", role: "Managing Director" },
    { name: "Ms. Rajnandini Srivastava", role: "Director" },
    { name: "Mr. Ravi Upadhyay", role: "Legal Advisor" },
  ],
  testimonials: [
    { name: "Mr. Gupta", project: "Vedic Villa", text: "Our kids have so much space to play in the villa. It's a safe and happy place for our family." },
    { name: "Mr. Mathur", project: "Maharaja Themed Mansion", text: "Living in this villa like a dream come true. The calm surroundings, spacious rooms, and great design make everyday life enjoyable." },
    { name: "Mrs. Pareek", project: "Shyam Vatika", text: "Buying this land was the finest decision we made. The location is ideal, and we're happy to build our dream home here." },
    { name: "Umesh Joshi", project: "Ganesh Vihar Vistar", text: "Ganesh Vihar Vistar gave me confidence through its transparent process, excellent location, and professional team support." },
  ],
};
