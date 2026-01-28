export type AgeGroup = '5_and_under' | '6_to_12' | '13_to_19'
export type PlacementType = 'foster' | 'kinship' | 'relative'
export type OutcomeType = 'adoption' | 'guardianship' | 'reunification'
export type EventType = 'admission' | 'discharge' | 'adoption' | 'guardianship' | 'reunification' | 'placement_change'

export interface Child {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string  // ISO date string
  gender: 'male' | 'female'
  entry_date: string     // ISO date string
  exit_date?: string     // ISO date string
  placement_type: PlacementType
  home_id?: string
  outcome?: OutcomeType
  outcome_date?: string  // ISO date string
  is_on_spectrum: boolean
  has_mental_health_needs: boolean
  notes?: string
  created_at: string
  updated_at: string
}

export interface ChildFormData {
  first_name: string
  last_name: string
  date_of_birth: string
  gender: 'male' | 'female'
  entry_date: string
  placement_type: PlacementType
  is_on_spectrum: boolean
  has_mental_health_needs: boolean
  notes?: string
}

export interface ChangeEvent {
  id: string
  event_type: EventType
  event_date: string     // ISO date string
  child_id?: string
  home_id?: string
  notes?: string
  created_at: string
  updated_at: string
}

// Helper function to calculate age group from date of birth
export function getAgeGroup(dateOfBirth: string): AgeGroup {
  const birthDate = new Date(dateOfBirth)
  const today = new Date()
  const ageInYears = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  // Adjust age if birthday hasn't occurred this year
  const age = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ? ageInYears - 1
    : ageInYears

  if (age <= 5) return '5_and_under'
  if (age <= 12) return '6_to_12'
  return '13_to_19'
}

// Helper function to get age in years
export function getAge(dateOfBirth: string): number {
  const birthDate = new Date(dateOfBirth)
  const today = new Date()
  const ageInYears = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  return monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ? ageInYears - 1
    : ageInYears
}
