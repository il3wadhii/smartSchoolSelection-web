// Type definitions — ported from the RN app (smartSchoolSelection-RN/src/types)
// so web and app stay in sync with the same API shapes.

export interface User {
  userID: number
  name: string
  lastName: string
  email: string
  phone: string
  gender: string
  createdOn?: string
  modifiedOn?: string
  isAdmin?: boolean
}

export interface School {
  schoolID: number
  schoolName: string
  URL?: string
  location?: {
    latitude: number | null
    longitude: number | null
  }
  address: string
  about: string
  languages: string
  system: string
  coedStatus: string
  // fees and seats are null for anonymous visitors (account-only benefit)
  fees: number | null
  phone: string
  createdOn?: string
  modifiedOn?: string
  'Educational Stage': string
  'Number of Student in class': number
  Area: string
  // English originals: only present when the list is asked with lang=ar (then the fields above are Arabic).
  // Match / filter / group on `xEn ?? x`; show the translated field.
  systemEn?: string
  coedStatusEn?: string
  areaEn?: string
  educationalStageEn?: string
  languagesEn?: string
  schoolImgURL?: string
  totalAvailableSeats?: number | null
  // List-endpoint extras (Roots redesign)
  rating?: number
  reviewCount?: number
  seatsPublished?: boolean
}

// Detail endpoint reshapes `rating` into an object (average + count)
export interface SchoolDetails extends Omit<School, 'rating'> {
  rating?: {
    average: number | string
    totalReviews: number
  }
  gradeFees?: Array<{ feesID?: number; grade: string; fees: number }> | null
  availability?: Array<{ availabilityID?: number; grade: string; availableSpots: number }> | null
  /** Extra charges set by the school (signed-in parents only). */
  extraFees?: Array<{ extraFeeID?: number; label: string; amount: number; frequency: 'yearly' | 'one_time'; mode: 'included' | 'optional' | 'hidden' }>
  siblingDiscountPct?: number
}

export interface Rating {
  ratingID: number
  userID: number
  schoolID?: number
  schoolName?: string
  comment: string
  rating: number
  createdOn?: string
  modifiedOn?: string
  userName?: string
}

export interface RatingStatistics {
  averageRating: number
  totalReviews: number
  ratingBreakdown: {
    [star: string]: number
  }
}

export interface SchoolFilters {
  area?: string
  educationalStage?: string
  language?: string
  feeSort?: 'cheapest' | 'highest'
  classSize?: number
  system?: string
  coedStatus?: string
}

export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  error?: string
}
