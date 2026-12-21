export type SilhouetteType = 'saree' | 'lehenga' | 'gown' | 'suit' | 'sherwani' | 'trench' | 'jewellery' | 'bag' | 'footwear';

export type PageView =
  | 'auth'
  | 'home'
  | 'about'
  | 'collections'
  | 'accessories'
  | 'models'
  | 'designers'
  | 'atelier'
  | 'trends'
  | 'gallery'
  | 'profile'
  | 'contact'
  | 'admin';

export interface ClothMaterial {
  id: string;
  name: string;
  weave: string;
  swatchHex: string;
  zariHex: string;
  sketchNotes: string;
  grainOpacity: number;
}

export interface DressItem {
  id: string;
  sku: string;
  silhouetteType: SilhouetteType;
  name: string;
  collection: string;
  category: string;
  origin: string;
  craftedBy: string;
  trendFollower: string;
  material: string;
  fabric: string;
  designer: string;
  color: string;
  sizes: string[];
  rating: number;
  reviews: number;
  craftHours: number;
  careSpec: string;
  price: number;
  featured: boolean;
  image: string;
  sketch?: string;
  description: string;
}

export interface AccessoryItem {
  id: string;
  sku: string;
  silhouetteType: SilhouetteType;
  name: string;
  category: string;
  origin: string;
  craftedBy: string;
  material: string;
  designer: string;
  color: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  description: string;
}

export interface ModelProfile {
  id: string;
  name: string;
  age: number;
  height: string;
  measurements: string;
  shoeSize: string;
  location: string;
  gender: 'Female' | 'Male';
  eyeColor: string;
  hairColor: string;
  languages: string;
  availability: string;
  experience: string;
  speciality: string;
  instagram: string;
  photo: string;
  bio: string;
  achievements: string[];
}

export interface DesignerProfile {
  id: string;
  name: string;
  title: string;
  atelier: string;
  experience: string;
  photo: string;
  signatureCollection: string;
  bio: string;
  vision: string;
  finishedImage: string;
}

export interface Showroom {
  id: string;
  city: string;
  state: string;
  address: string;
  specialty: string;
  hours: string;
  phone: string;
}

export interface TopCountry {
  id: string;
  rank: string;
  country: string;
  capitalTitle: string;
  influence: string;
  signatureTextiles: string;
}

export interface TrendItem {
  id: string;
  city: string;
  title: string;
  momentum: number;
  fabric: string;
  note: string;
}

export interface LookbookItem {
  id: string;
  category: string;
  title: string;
  caption: string;
  author: string;
  image: string;
}

export interface UserMeasurements {
  bust?: string;
  waist?: string;
  hips?: string;
  shoulder?: string;
  height?: string;
  fitNote?: string;
}

export interface UserAccount {
  name: string;
  email: string;
  phone: string;
  city: string;
  password: string;
  refNo: string;
  role: string;
  avatar: string;
  measurements: UserMeasurements;
  joined: string;
}

export interface OrderLineItem {
  id: string;
  kind: 'dress' | 'accessory';
  sku: string;
  name: string;
  size: string;
  qty: number;
  price: number;
  image: string;
}

export interface OrderRecord {
  refNo: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  items: OrderLineItem[];
  subtotal: number;
  gst: number;
  total: number;
  deliveryCity: string;
  paymentMethod: string;
  status: string;
  timeline: string[];
  notes: string;
  createdAt: string;
}

export interface AppointmentRecord {
  refNo: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  showroomCity: string;
  showroomAddress: string;
  showroomPhone: string;
  date: string;
  timeSlot: string;
  dressInterest: string;
  notes: string;
  status: string;
  createdAt: string;
}

export interface ModelBookingRecord {
  refNo: string;
  userEmail: string;
  userName: string;
  userPhone: string;
  modelId: string;
  modelName: string;
  modelPhoto: string;
  eventTitle: string;
  city: string;
  eventDate: string;
  durationDays: number;
  fee: number;
  dressPaired: string;
  notes: string;
  status: string;
  createdAt: string;
}

export interface ReferenceBooking {
  refNo: string;
  category: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  details: string;
  status: string;
  createdAt: string;
}

export interface TalentApplication {
  id: string;
  refNo: string;
  role: 'Model' | 'Designer';
  name: string;
  ageOrBrand: string;
  location: string;
  email: string;
  phone: string;
  photo: string;
  bio: string;
  status: string;
  submittedAt: string;
}

export interface BagEntry {
  id: string;
  kind: 'dress' | 'accessory';
  size: string;
  qty: number;
}

export interface SiteConfig {
  brandName: string;
  brandSubline: string;
  domain: string;
  seasonBadge: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  aboutHeroImage: string;
  email: string;
  phones: string[];
  address: string;
  studioHours: string;
  zariHeading: string;
  zariExplanation: string;
  accentGold: string;
  accentGoldDark: string;
  bgSilk: string;
  bgMist: string;
  bgObsidian: string;
  glassTint: string;
  headingFont: string;
  accentFont: string;
  bodyFont: string;
  baseFontSize: number;
  heroTitleScale: number;
  cardRadius: number;
  animationMode: 'standard' | 'slow' | 'fast' | 'paused';
  showFloatingOrbs: boolean;
  enableMagneticCursor: boolean;
  waterfallOpacity: number;
  authLoginSubtitle: string;
  authSignupSubtitle: string;
  authAdminSubtitle: string;
  authSignInBtnText: string;
  authSignUpBtnText: string;
  atelierGuideTitle: string;
  atelierGuideIntro: string;
  atelierGuideSteps: string[];
  radarGuideTitle: string;
  radarGuideIntro: string;
  radarGuideSteps: string[];
  userPageTitle: string;
  userPageWelcome: string;
  adminPageTitle: string;
  adminPageSubtitle: string;
  marqueeItems: string[];
  cloudApiUrl: string;
  ec2ApiUrl?: string;
  backendMode?: 'auto' | 'ec2' | 'lambda';
  cloudSyncEnabled: boolean;
  lastCloudSync: string;
  lastDynamoRecordCount?: number | string;
}

export interface EloraDatabase {
  siteConfig: SiteConfig;
  indianShowrooms: Showroom[];
  topCountries: TopCountry[];
  collections: DressItem[];
  accessories: AccessoryItem[];
  models: ModelProfile[];
  designers: DesignerProfile[];
  trends: TrendItem[];
  lookbookGallery: LookbookItem[];
  wishlist: string[];
  compareList: string[];
  bag: BagEntry[];
  users: UserAccount[];
  orders?: OrderRecord[];
  appointments?: AppointmentRecord[];
  modelBookings?: ModelBookingRecord[];
  references: ReferenceBooking[];
  applications: TalentApplication[];
  editHistory: { time: string; action: string }[];
}

export interface AuthSession {
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'user';
  refNo: string;
}
