export type PovertyLevel = 'below' | 'at' | 'above'
export type HouseholdHeadType = 'single_mother' | 'single_father' | 'two_parent' | 'other'

export interface Adult {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string  // ISO date string
  gender: 'male' | 'female'
  poverty_level?: PovertyLevel
  household_head_type?: HouseholdHeadType
  is_foster_mother_with_young_children: boolean
  is_single_head_of_household: boolean
  is_below_poverty_level: boolean
  home_id?: string
  entry_date: string     // ISO date string
  exit_date?: string     // ISO date string
  notes?: string
  created_at: string
  updated_at: string
}

export interface AdultFormData {
  first_name: string
  last_name: string
  date_of_birth: string
  gender: 'male' | 'female'
  poverty_level?: PovertyLevel
  household_head_type?: HouseholdHeadType
  entry_date: string
  notes?: string
}

export interface Home {
  id: string
  home_name: string
  home_type: 'foster' | 'kinship' | 'relative'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface HomeFormData {
  home_name: string
  home_type: 'foster' | 'kinship' | 'relative'
}
