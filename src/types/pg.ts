export type GenderPolicy = 'Men' | 'Women' | 'Co-ed';

export type SharingType = 'Single' | 'Double' | 'Triple';

export type FoodOption = 'Meals Included' | 'Meals Optional' | 'Self-Cooking Pantry';

export type AmenityKey =
  | 'High-Speed Wi-Fi'
  | 'Air Conditioning'
  | 'Attached Bathroom'
  | 'Home-Cooked Meals'
  | 'Washing Machine'
  | 'Power Backup'
  | '24/7 CCTV Security'
  | 'Study Desk'
  | 'Two-Wheeler Parking'
  | 'Daily Housekeeping';

export interface RoomOption {
  type: SharingType;
  monthlyRent: number;
  availableBeds: number;
}

export interface HouseRules {
  gateTimings: string;
  visitorsPolicy: string;
  smokingPolicy: string;
}

export interface LandlordContact {
  name: string;
  phone: string;
  email: string;
  responseHours: string;
}

export interface PGListing {
  id: string;
  title: string;
  city: string;
  locality: string;
  address: string;
  landmark: string;
  description: string;
  genderPolicy: GenderPolicy;
  foodOption: FoodOption;
  securityDeposit: number;
  noticePeriodDays: number;
  roomOptions: RoomOption[];
  amenities: AmenityKey[];
  images: string[];
  houseRules: HouseRules;
  landlord: LandlordContact;
  availableNow: boolean;
  createdAt: string;
}

export type InquiryStatus = 'New' | 'Contacted' | 'Visit Scheduled' | 'Archived';

export interface InquiryReply {
  id: string;
  sender: 'Landlord' | 'Tenant';
  text: string;
  sentAt: string;
}

export interface TenantInquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  listingLocation: string;
  landlordName: string;
  tenantName: string;
  tenantPhone: string;
  tenantEmail: string;
  preferredSharing: SharingType;
  moveInDate: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  replies: InquiryReply[];
}

export type SortOption = 'newest' | 'rent-asc' | 'rent-desc' | 'deposit-asc';

export interface FilterState {
  query: string;
  city: string;
  gender: GenderPolicy | 'All';
  sharing: SharingType | 'All';
  maxRent: number;
  foodIncludedOnly: boolean;
  availableOnly: boolean;
  amenities: AmenityKey[];
  sortBy: SortOption;
}

export type ViewTab = 'browse' | 'saved' | 'landlord' | 'inquiries';
