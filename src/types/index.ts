export * from './database'

export interface FosterCareMetrics {
  // Child Demographics
  femaleChildren5Under: number
  maleChildren5Under: number
  femaleChildren6to12: number
  maleChildren6to12: number
  femaleChildren13to19: number
  maleChildren13to19: number
  totalChildren: number

  // Adult Demographics
  fosterMothersWithYoungChildren: number
  women19Plus: number
  singleMotherHeadOfHousehold: number
  singleFatherHeadOfHousehold: number
  peopleBelowPovertyLevel: number
  totalAdults: number

  // Home Counts
  relativeHomesSupported: number
  kinshipHomesSupported: number
  fosterHomesSupported: number
  totalFosterFamilies: number

  // Outcomes
  adoptions: number
  guardianships: number
  reunifications: number
}

export interface MonthlyReport {
  month: string
  year: number
  metrics: FosterCareMetrics
  generatedAt: string
}

export type TabType = 'dashboard' | 'data-entry' | 'quick-add' | 'import' | 'reports' | 'monthly-editor'

export * from './monthlyMetrics'
