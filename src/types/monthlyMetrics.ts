export interface MonthlyMetric {
  id: string
  year: number
  month: number // 1-12
  foster_homes: number
  relative_homes: number
  kinship_homes: number
  reunifications: number
  placement_changes: number
  adoptions_guardianships: number
  end_of_month_total: number
  // Children demographics
  children_under_5: number
  children_6_to_12: number
  children_13_to_19: number
  // Adult demographics
  foster_mothers_with_young_children: number
  women_18_plus: number
  single_mother_head_of_household: number
  single_father_head_of_household: number
  people_below_poverty_level: number
  // Service areas (number of children)
  esa_children: number
  sesa_children: number
  wsa_children: number
  nsa_children: number
  csa_children: number
  created_at: string
  updated_at: string
}

export type MonthlyMetricInput = Omit<MonthlyMetric, 'id' | 'created_at' | 'updated_at'>

export type MonthlyMetricUpdate = Partial<Omit<MonthlyMetric, 'id' | 'year' | 'month' | 'created_at' | 'updated_at'>>
