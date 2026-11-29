import { AmenityKey, PGListing, TenantInquiry } from '../types/pg';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_pg_living_space_1795949486228.jpg';

export const PRESET_GALLERY_IMAGES = [
  {
    label: 'Single Studio Suite',
    url: '/src/assets/images/pg_single_studio_koramangala_1795949486668.jpg',
  },
  {
    label: 'Twin Sharing Room',
    url: '/src/assets/images/pg_twin_sharing_hsr_1795949487718.jpg',
  },
  {
    label: 'Sunlit Balcony Suite',
    url: '/src/assets/images/pg_women_residence_baner_1795949486560.jpg',
  },
  {
    label: 'Urban Co-Living Loft',
    url: '/src/assets/images/pg_coliving_loft_bandra_1795949489592.jpg',
  },
  {
    label: 'Student Residence Room',
    url: '/src/assets/images/pg_student_triple_northcampus_1795949490672.jpg',
  },
  {
    label: 'Shared Living Lounge',
    url: HERO_IMAGE_PATH,
  },
] as const;

export const ALL_AMENITIES: AmenityKey[] = [
  'High-Speed Wi-Fi',
  'Air Conditioning',
  'Attached Bathroom',
  'Home-Cooked Meals',
  'Washing Machine',
  'Power Backup',
  '24/7 CCTV Security',
  'Study Desk',
  'Two-Wheeler Parking',
  'Daily Housekeeping',
];

export const CITIES = [
  'Bengaluru',
  'Pune',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Chennai',
] as const;

export const SEED_LISTINGS: PGListing[] = [
  {
    id: 'pg-101',
    title: 'Cedar Grove Residence',
    city: 'Bengaluru',
    locality: 'Koramangala 4th Block',
    address: '42, 8th Cross, 4th Block Koramangala, Bengaluru 560034',
    landmark: '350m from Sony World Signal & Forum Mall bus stop',
    description:
      'Quiet, sunlight-filled residence built for software engineers and remote workers. Each room includes a dedicated solid-wood work desk, orthopedic mattress, full-height wardrobe, and fiber Wi-Fi with dual ISP failover. Fresh South and North Indian breakfast and dinner are served daily in the rooftop dining lounge.',
    genderPolicy: 'Co-ed',
    foodOption: 'Meals Included',
    securityDeposit: 18000,
    noticePeriodDays: 30,
    roomOptions: [
      { type: 'Single', monthlyRent: 17500, availableBeds: 2 },
      { type: 'Double', monthlyRent: 12000, availableBeds: 3 },
    ],
    amenities: [
      'High-Speed Wi-Fi',
      'Air Conditioning',
      'Attached Bathroom',
      'Home-Cooked Meals',
      'Washing Machine',
      'Power Backup',
      '24/7 CCTV Security',
      'Study Desk',
      'Daily Housekeeping',
    ],
    images: [
      '/src/assets/images/pg_single_studio_koramangala_1795949486668.jpg',
      HERO_IMAGE_PATH,
      '/src/assets/images/pg_twin_sharing_hsr_1795949487718.jpg',
    ],
    houseRules: {
      gateTimings: '24/7 biometric access, no curfew',
      visitorsPolicy: 'Daytime visitors allowed in common lounge until 9:00 PM',
      smokingPolicy: 'Non-smoking interiors; designated terrace zone',
    },
    landlord: {
      name: 'Raghavendra Rao',
      phone: '+91 98450 42119',
      email: 'raghavendra.cedar@findyourpg.example',
      responseHours: '9:00 AM – 8:30 PM',
    },
    availableNow: true,
    createdAt: '2026-11-24T09:30:00Z',
  },
  {
    id: 'pg-102',
    title: 'Olive Courtyard Women’s PG',
    city: 'Pune',
    locality: 'Baner High Street',
    address: 'Plot 19, Lane 3, Near Balewadi High Street, Baner, Pune 411045',
    landmark: '600m from Balewadi High Street & IT shuttle corridor',
    description:
      'Calm, residential women-only PG with private sunlit balconies, cross-ventilated rooms, and a resident warden on-site 24/7. Ideal for working professionals commuting to Hinjewadi or Baner tech parks. Includes wholesome vegetarian home-cooked meals and weekly linen changes.',
    genderPolicy: 'Women',
    foodOption: 'Meals Included',
    securityDeposit: 14000,
    noticePeriodDays: 30,
    roomOptions: [
      { type: 'Single', monthlyRent: 15500, availableBeds: 1 },
      { type: 'Double', monthlyRent: 10500, availableBeds: 4 },
      { type: 'Triple', monthlyRent: 8500, availableBeds: 2 },
    ],
    amenities: [
      'High-Speed Wi-Fi',
      'Attached Bathroom',
      'Home-Cooked Meals',
      'Washing Machine',
      'Power Backup',
      '24/7 CCTV Security',
      'Study Desk',
      'Two-Wheeler Parking',
      'Daily Housekeeping',
    ],
    images: [
      '/src/assets/images/pg_women_residence_baner_1795949486560.jpg',
      HERO_IMAGE_PATH,
    ],
    houseRules: {
      gateTimings: 'Main gate closes at 11:00 PM; prior notice for late shifts',
      visitorsPolicy: 'Female guests permitted in rooms; parents welcome anytime',
      smokingPolicy: 'Strictly smoke-free premises',
    },
    landlord: {
      name: 'Meenakshi Deshmukh',
      phone: '+91 98220 77834',
      email: 'meenakshi.olive@findyourpg.example',
      responseHours: '8:30 AM – 8:00 PM',
    },
    availableNow: true,
    createdAt: '2026-11-26T14:15:00Z',
  },
  {
    id: 'pg-103',
    title: 'Veranda House Co-Living',
    city: 'Mumbai',
    locality: 'Bandra West',
    address: '14th Road, Off Pali Hill, Bandra West, Mumbai 400050',
    landmark: '8 min walk to Bandra Station West & Carter Road',
    description:
      'Boutique studio-style PG rooms tucked into a tree-lined Bandra lane. Designed for media, design, and finance professionals who want private space without broker fees or 6-month lock-ins. Features an in-room pantry counter, split AC, and weekly deep cleaning.',
    genderPolicy: 'Co-ed',
    foodOption: 'Self-Cooking Pantry',
    securityDeposit: 30000,
    noticePeriodDays: 30,
    roomOptions: [
      { type: 'Single', monthlyRent: 26000, availableBeds: 2 },
      { type: 'Double', monthlyRent: 17500, availableBeds: 2 },
    ],
    amenities: [
      'High-Speed Wi-Fi',
      'Air Conditioning',
      'Attached Bathroom',
      'Washing Machine',
      'Power Backup',
      '24/7 CCTV Security',
      'Study Desk',
      'Daily Housekeeping',
    ],
    images: [
      '/src/assets/images/pg_coliving_loft_bandra_1795949489592.jpg',
      HERO_IMAGE_PATH,
    ],
    houseRules: {
      gateTimings: '24/7 smart-lock entry',
      visitorsPolicy: 'Visitors allowed 8:00 AM – 10:00 PM with ID check at reception',
      smokingPolicy: 'No smoking inside rooms',
    },
    landlord: {
      name: 'Farhan Merchant',
      phone: '+91 98201 66312',
      email: 'farhan.veranda@findyourpg.example',
      responseHours: '10:00 AM – 9:00 PM',
    },
    availableNow: true,
    createdAt: '2026-11-27T11:00:00Z',
  },
  {
    id: 'pg-104',
    title: 'Maple Avenue Men’s Stay',
    city: 'Bengaluru',
    locality: 'HSR Layout Sector 2',
    address: '27th Main Road, Sector 2, HSR Layout, Bengaluru 560102',
    landmark: '400m from Agara Lake & Outer Ring Road bus corridor',
    description:
      'Spacious twin and single-occupancy rooms built for startup founders, engineers, and interns around HSR and Bellandur. Every bed comes with an independent desk, reading lamp, and lockable wardrobe. Includes basement two-wheeler parking and 200 Mbps fiber broadband.',
    genderPolicy: 'Men',
    foodOption: 'Meals Included',
    securityDeposit: 15000,
    noticePeriodDays: 30,
    roomOptions: [
      { type: 'Single', monthlyRent: 16000, availableBeds: 1 },
      { type: 'Double', monthlyRent: 11000, availableBeds: 5 },
      { type: 'Triple', monthlyRent: 8800, availableBeds: 3 },
    ],
    amenities: [
      'High-Speed Wi-Fi',
      'Air Conditioning',
      'Attached Bathroom',
      'Home-Cooked Meals',
      'Washing Machine',
      'Power Backup',
      '24/7 CCTV Security',
      'Study Desk',
      'Two-Wheeler Parking',
      'Daily Housekeeping',
    ],
    images: [
      '/src/assets/images/pg_twin_sharing_hsr_1795949487718.jpg',
      '/src/assets/images/pg_single_studio_koramangala_1795949486668.jpg',
    ],
    houseRules: {
      gateTimings: '24/7 keypad access',
      visitorsPolicy: 'Daytime visitors welcome in lobby area',
      smokingPolicy: 'Smoking strictly on terrace',
    },
    landlord: {
      name: 'Suresh Gowda',
      phone: '+91 99001 51890',
      email: 'suresh.maple@findyourpg.example',
      responseHours: '8:00 AM – 9:00 PM',
    },
    availableNow: true,
    createdAt: '2026-11-22T16:45:00Z',
  },
  {
    id: 'pg-105',
    title: 'Scholar’s Enclave North Campus',
    city: 'Delhi NCR',
    locality: 'Vijay Nagar, North Campus',
    address: 'Block C-14, Double Storey, Vijay Nagar, Delhi 110009',
    landmark: '5 min walk to GTB Nagar Metro Station & DU North Campus',
    description:
      'Well-lit academic PG tailored for Delhi University undergraduates, postgraduate scholars, and UPSC aspirants. Quiet study-focused environment with individual wall lockers, ergonomic chairs, purified drinking water on every floor, and 3 balanced meals included daily.',
    genderPolicy: 'Men',
    foodOption: 'Meals Included',
    securityDeposit: 10000,
    noticePeriodDays: 30,
    roomOptions: [
      { type: 'Double', monthlyRent: 9800, availableBeds: 4 },
      { type: 'Triple', monthlyRent: 7600, availableBeds: 6 },
    ],
    amenities: [
      'High-Speed Wi-Fi',
      'Air Conditioning',
      'Home-Cooked Meals',
      'Washing Machine',
      'Power Backup',
      '24/7 CCTV Security',
      'Study Desk',
      'Daily Housekeeping',
    ],
    images: [
      '/src/assets/images/pg_student_triple_northcampus_1795949490672.jpg',
      '/src/assets/images/pg_twin_sharing_hsr_1795949487718.jpg',
    ],
    houseRules: {
      gateTimings: 'Entry open until 11:30 PM; study quiet hours after 10:30 PM',
      visitorsPolicy: 'Parents and classmates allowed in reception lounge',
      smokingPolicy: 'Zero smoking or alcohol inside building',
    },
    landlord: {
      name: 'Harpreet Singh Ahluwalia',
      phone: '+91 98112 30945',
      email: 'harpreet.scholars@findyourpg.example',
      responseHours: '9:00 AM – 8:00 PM',
    },
    availableNow: true,
    createdAt: '2026-11-20T10:10:00Z',
  },
  {
    id: 'pg-106',
    title: 'Deccan Terrace Suites',
    city: 'Hyderabad',
    locality: 'Gachibowli Financial District',
    address: 'Plot 88, Telecom Nagar Extension, Gachibowli, Hyderabad 500032',
    landmark: '1.1 km from DLF Cyber City & IIIT Hyderabad Junction',
    description:
      'Contemporary executive PG located minutes from Gachibowli IT campuses. Features large daylight windows, full inverter + DG power backup for uninterrupted remote meetings, optional tiffin meal plan, and covered parking for bikes and scooters.',
    genderPolicy: 'Women',
    foodOption: 'Meals Optional',
    securityDeposit: 12000,
    noticePeriodDays: 30,
    roomOptions: [
      { type: 'Single', monthlyRent: 14800, availableBeds: 2 },
      { type: 'Double', monthlyRent: 9500, availableBeds: 3 },
    ],
    amenities: [
      'High-Speed Wi-Fi',
      'Air Conditioning',
      'Attached Bathroom',
      'Washing Machine',
      'Power Backup',
      '24/7 CCTV Security',
      'Study Desk',
      'Two-Wheeler Parking',
      'Daily Housekeeping',
    ],
    images: [
      '/src/assets/images/pg_single_studio_koramangala_1795949486668.jpg',
      '/src/assets/images/pg_women_residence_baner_1795949486560.jpg',
    ],
    houseRules: {
      gateTimings: '24/7 biometric access with security guard at gate',
      visitorsPolicy: 'Female guests allowed daytime; overnight stay with prior notice',
      smokingPolicy: 'Smoke-free building',
    },
    landlord: {
      name: 'Anitha Reddy',
      phone: '+91 98490 88214',
      email: 'anitha.deccan@findyourpg.example',
      responseHours: '9:00 AM – 7:30 PM',
    },
    availableNow: true,
    createdAt: '2026-11-28T08:00:00Z',
  },
];

export const SEED_INQUIRIES: TenantInquiry[] = [
  {
    id: 'inq-901',
    listingId: 'pg-101',
    listingTitle: 'Cedar Grove Residence',
    listingLocation: 'Koramangala 4th Block, Bengaluru',
    landlordName: 'Raghavendra Rao',
    tenantName: 'Aditi Kulkarni',
    tenantPhone: '+91 97412 88320',
    tenantEmail: 'aditi.k@example.com',
    preferredSharing: 'Single',
    moveInDate: '2026-12-05',
    message:
      'Hi Raghavendra, I am relocating to Koramangala for a product engineering role. Could I visit this Saturday around 11 AM to see the single room?',
    status: 'Visit Scheduled',
    createdAt: '2026-11-27T15:20:00Z',
    replies: [
      {
        id: 'rep-1',
        sender: 'Landlord',
        text: 'Hello Aditi! Saturday 11:00 AM works well. Room 304 is currently ready for inspection. Call me when you reach 8th Cross.',
        sentAt: '2026-11-27T16:05:00Z',
      },
    ],
  },
  {
    id: 'inq-902',
    listingId: 'pg-104',
    listingTitle: 'Maple Avenue Men’s Stay',
    listingLocation: 'HSR Layout Sector 2, Bengaluru',
    landlordName: 'Suresh Gowda',
    tenantName: 'Rohan Malhotra',
    tenantPhone: '+91 98765 44102',
    tenantEmail: 'rohan.malhotra@example.com',
    preferredSharing: 'Double',
    moveInDate: '2026-12-10',
    message:
      'Looking for a twin-sharing AC bed near HSR Sector 2 starting mid-December. Is two-wheeler parking included in the monthly rent?',
    status: 'New',
    createdAt: '2026-11-28T18:40:00Z',
    replies: [],
  },
];

const STORAGE_KEYS = {
  listings: 'findyourpg_listings_v1',
  inquiries: 'findyourpg_inquiries_v1',
  saved: 'findyourpg_saved_v1',
};

export function loadListings(): PGListing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.listings);
    if (!raw) return SEED_LISTINGS;
    const parsed = JSON.parse(raw) as PGListing[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_LISTINGS;
  } catch {
    return SEED_LISTINGS;
  }
}

export function saveListings(listings: PGListing[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadInquiries(): TenantInquiry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.inquiries);
    if (!raw) return SEED_INQUIRIES;
    const parsed = JSON.parse(raw) as TenantInquiry[];
    return Array.isArray(parsed) ? parsed : SEED_INQUIRIES;
  } catch {
    return SEED_INQUIRIES;
  }
}

export function saveInquiries(inquiries: TenantInquiry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.saved);
    if (!raw) return ['pg-101'];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetDummyDatabase(): {
  listings: PGListing[];
  inquiries: TenantInquiry[];
  savedIds: string[];
} {
  try {
    localStorage.removeItem(STORAGE_KEYS.listings);
    localStorage.removeItem(STORAGE_KEYS.inquiries);
    localStorage.removeItem(STORAGE_KEYS.saved);
  } catch {
    // Ignore storage access errors
  }
  return {
    listings: SEED_LISTINGS,
    inquiries: SEED_INQUIRIES,
    savedIds: ['pg-101'],
  };
}

export function getStartingRent(listing: PGListing): number {
  if (!listing.roomOptions.length) return 0;
  return Math.min(...listing.roomOptions.map((r) => r.monthlyRent));
}

export function getTotalAvailableBeds(listing: PGListing): number {
  return listing.roomOptions.reduce((sum, r) => sum + Math.max(0, r.availableBeds), 0);
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
