export type TabId = 'dashboard' | 'map' | 'resorts' | 'itinerary' | 'rv' | 'places' | 'budget';

export type RegionZone =
  | 'calgary'
  | 'bozeman_bigsky'
  | 'driggs_targhee'
  | 'jackson'
  | 'slc_cottonwoods'
  | 'en_route';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface SkiRun {
  name: string;
  sector: string;
  lift: string;
  level: 'Intermédiaire' | 'Avancé' | 'Expert' | 'Légende';
  note: string;
}

export interface ResortGalleryItem {
  url: string;
  caption: string;
}

export interface CommunityTip {
  source:
    | 'Reddit'
    | 'iOverlander'
    | 'SkiTalk'
    | 'Powder.com'
    | 'SnowBrains'
    | 'Campendium'
    | 'The Dyrt'
    | 'UDOT / WYDOT';
  text: string;
}

export type VerificationStatus = 'verified' | 'call' | 'unverified';

export interface VerificationMeta {
  source: string;
  verifiedAt: string;
  status: VerificationStatus;
}

export interface WildlifeSpot {
  species: string;
  where: string;
  februaryChance: string;
}

export interface Resort {
  id: string;
  name: string;
  shortName: string;
  state: string;
  country: 'USA' | 'Canada';
  zone: RegionZone;
  isFavorite: boolean;
  badgeLabel: string;
  coords: Coordinates;
  heroImage: string;
  gallery: ResortGalleryItem[];
  trailMapImage: string;
  phone: string;
  tagline: string;
  description: string;
  elevationBaseM: number;
  elevationBaseFt: number;
  elevationMidM: number;
  elevationTopM: number;
  elevationTopFt: number;
  verticalM: number;
  verticalFt: number;
  skiableAcres: number;
  skiableHectares: number;
  liftsCount: number;
  liftsBreakdown: string;
  terrainSplit: {
    beginner: number;
    intermediate: number;
    advanced: number;
    expert: number;
  };
  snowFebCm: number;
  snowFebIn: number;
  snowAnnualCm: number;
  snowAnnualIn: number;
  avgTempFebC: string;
  snowQuality: string;
  snowboardAllowed: boolean;
  reservationRequired: boolean;
  mcReservation: 'required' | 'none';
  tramIncluded?: boolean;
  reservationNote: string;
  mountainCollectiveRule: string;
  trailMapUrl: string;
  roadConditionUrl: string;
  avalancheUrl: string;
  avalancheCenterName: string;
  officialUrl: string;
  googleMapsUrl: string;
  pros: string[];
  cons: string[];
  signatureRuns: SkiRun[];
  bestRunsByVibe: string;
  powderStrategy: string;
  ipaAndFoodHighlights: {
    beers: string[];
    comfortFood: string[];
  };
  rvAccess: {
    roadSummary: string;
    dayParking: string;
    overnightRule: string;
    shuttleInfo: string;
    criticalAlert?: string;
  };
  communityTips: CommunityTip[];
  wildlifeNearby: WildlifeSpot[];
  whatToSeeNearby: string[];
}

export type RvSpotCategory =
  | 'rv_park'
  | 'overnight_lot'
  | 'boondocking'
  | 'dump_station'
  | 'propane'
  | 'warning_no_camp';

export type WinterStatus =
  | 'open_winter'
  | 'call_ahead'
  | 'limited_winter'
  | 'closed_winter';

export type RvSpotPricingType = 'free' | 'paid' | 'warning';

export interface RvSpot {
  id: string;
  name: string;
  zone: RegionZone;
  category: RvSpotCategory;
  winterStatus: WinterStatus;
  pricingType: RvSpotPricingType;
  isFree: boolean;
  coords: Coordinates;
  image: string;
  address: string;
  phone?: string;
  priceEstimate: string;
  includedAmenities: string[];
  services: string[];
  summary: string;
  ioverlanderNotes: string;
  googleMapsUrl: string;
  isRecommended?: boolean;
  quietHours?: string;
  maxNights?: number;
  requiresOwnChains?: boolean;
  verified?: VerificationMeta;
}

export type PlaceCategory =
  | 'national_park'
  | 'groceries'
  | 'ski_shop'
  | 'ipa_brewery'
  | 'american_food'
  | 'apres_ski'
  | 'restaurant'
  | 'breakfast'
  | 'hot_springs'
  | 'see'
  | 'avoid';

export interface Place {
  id: string;
  name: string;
  zone: RegionZone;
  city: string;
  category: PlaceCategory;
  coords: Coordinates;
  image: string;
  phone?: string;
  priceLevel: '$' | '$$' | '$$$' | 'Gratuit' | 'Piège';
  specialty: string;
  description: string;
  redditVerdict: string;
  rvParkingNote: string;
  wildlife?: string[];
  winterAccessNote?: string;
  googleMapsUrl: string;
  mustDo?: boolean;
  closedDays?: number[];
  verified?: VerificationMeta;
}

export interface ItineraryDay {
  dayNumber: number;
  dateLabel: string;
  title: string;
  from: string;
  to: string;
  distanceKm: number;
  driveTimeLabel: string;
  altRouteLabel?: string;
  altDistanceKm?: number;
  altDriveTimeLabel?: string;
  defaultResortId?: string;
  heroImage: string;
  spotPhotos: { url: string; label: string }[];
  skiSummary: string;
  rvSpotId?: string;
  rvNightLabel: string;
  dumpPropaneReminder?: string;
  foodStopId?: string;
  foodSummary: string;
  seeOnRoute: string;
  avoidOnRoute: string;
  googleMapsDirUrl: string;
  altGoogleMapsDirUrl?: string;
  routePoints: Coordinates[];
}

export interface ScenarioDecisionMatrix {
  mountainCollectiveIncluded: string;
  whatYouDo: string[];
  whatYouSkip: string[];
  bestAdvantage: string;
  mainTradeoff: string;
  maxDriveDayLabel: string;
  driverAdvice: string;
}

export interface ItineraryScenario {
  id: string;
  name: string;
  badge: string;
  subtitle: string;
  totalSkiDays: number;
  summary: string;
  cardImage?: string;
  memeQuote?: string;
  pros: string[];
  decisionMatrix: ScenarioDecisionMatrix;
  days: ItineraryDay[];
}

export interface ChecklistItem {
  id: string;
  category: 'Avant le départ' | 'Prise en main Calgary' | 'Routine Hiver MH-A' | 'Retour Calgary';
  text: string;
  title?: string;
  why?: string;
  when?: string;
  emoji?: string;
  critical?: boolean;
}

export interface WinterRuleVisual {
  id: string;
  title: string;
  severity: 'critical' | 'warning' | 'info';
  summary: string;
  image: string;
  tempBadge: string;
  whatIsIt: string;
  alertThreshold: string;
  actionReflex: string;
}

export interface DayWildlifeSpot {
  emoji: string;
  species: string;
  chance: string;
  where: string;
}

export interface DayRouteSight {
  emoji: string;
  name: string;
  note: string;
  googleMapsUrl?: string;
}

export interface DayLogisticsInfo {
  nightIsFree: boolean;
  nightBadge: string;
  nightDistanceNote: string;
  freeNightAlt?: {
    label: string;
    distanceNote: string;
    spotId?: string;
    googleMapsUrl?: string;
  };
  daySkiParking?: {
    label: string;
    isFree: boolean;
    distanceNote: string;
    shuttleNote?: string;
    googleMapsUrl?: string;
  };
  wildlife: DayWildlifeSpot[];
  sights: DayRouteSight[];
}

export interface WeatherForecast {
  resortId: string;
  fetchedAt: number;
  elevationUsedM: number;
  currentTempC: number;
  currentWindKmh: number;
  currentWeatherCode: number;
  currentSnowfallCm: number;
  next7DaysSnowCm: number;
  daily: {
    date: string;
    weatherCode: number;
    tempMaxC: number;
    tempMinC: number;
    snowfallSumCm: number;
    windMaxKmh: number;
  }[];
}
