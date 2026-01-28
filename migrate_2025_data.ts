/**
 * Migration Script: 2025 Monthly Data Import
 *
 * This script imports the 2025 monthly family and youth data into the monthly_metrics table.
 * Run this with: npx tsx migrate_2025_data.ts
 *
 * Or copy the INSERT statements at the bottom and run them directly in your database.
 */

import { createClient } from '@supabase/supabase-js'

// Configure your Supabase connection
const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'your-supabase-url'
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'your-supabase-anon-key'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// 2025 Monthly Data
const monthlyData = [
  {
    month: 1, // January
    year: 2025,
    children_under_5: 7,
    children_6_to_12: 4,
    children_13_to_19: 10,
    foster_mothers_with_young_children: 5,
    women_18_plus: 10,
    single_mother_head_of_household: 4,
    single_father_head_of_household: 1,
    people_below_poverty_level: 6,
    foster_homes: 13, // From placement data
    relative_homes: 5, // From placement data
    kinship_homes: 3, // From placement data
    reunifications: 3,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 18,
    esa_children: 2,
    sesa_children: 7,
    wsa_children: 4,
    nsa_children: 3,
    csa_children: 4,
  },
  {
    month: 2, // February
    year: 2025,
    children_under_5: 5,
    children_6_to_12: 3,
    children_13_to_19: 10,
    foster_mothers_with_young_children: 5,
    women_18_plus: 9,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 5,
    foster_homes: 14,
    relative_homes: 3,
    kinship_homes: 4,
    reunifications: 0,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 21,
    esa_children: 3,
    sesa_children: 5,
    wsa_children: 4,
    nsa_children: 4,
    csa_children: 4,
  },
  {
    month: 3, // March
    year: 2025,
    children_under_5: 7,
    children_6_to_12: 3,
    children_13_to_19: 10,
    foster_mothers_with_young_children: 5,
    women_18_plus: 10,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 5,
    foster_homes: 15,
    relative_homes: 3,
    kinship_homes: 3,
    reunifications: 0,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 21,
    esa_children: 3,
    sesa_children: 5,
    wsa_children: 4,
    nsa_children: 3,
    csa_children: 5,
  },
  {
    month: 4, // April
    year: 2025,
    children_under_5: 7,
    children_6_to_12: 4,
    children_13_to_19: 10,
    foster_mothers_with_young_children: 6,
    women_18_plus: 11,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 5,
    foster_homes: 22,
    relative_homes: 3,
    kinship_homes: 3,
    reunifications: 3,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 25,
    esa_children: 4,
    sesa_children: 5,
    wsa_children: 4,
    nsa_children: 10,
    csa_children: 5,
  },
  {
    month: 5, // May
    year: 2025,
    children_under_5: 8,
    children_6_to_12: 7,
    children_13_to_19: 10,
    foster_mothers_with_young_children: 7,
    women_18_plus: 12,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 5,
    foster_homes: 19,
    relative_homes: 7,
    kinship_homes: 2,
    reunifications: 1,
    adoptions_guardianships: 0,
    placement_changes: 4,
    end_of_month_total: 23,
    esa_children: 4,
    sesa_children: 5,
    wsa_children: 4,
    nsa_children: 10,
    csa_children: 5,
  },
  {
    month: 6, // June
    year: 2025,
    children_under_5: 5,
    children_6_to_12: 9,
    children_13_to_19: 9,
    foster_mothers_with_young_children: 5,
    women_18_plus: 12,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 4,
    foster_homes: 10,
    relative_homes: 10,
    kinship_homes: 2,
    reunifications: 0,
    adoptions_guardianships: 1,
    placement_changes: 0,
    end_of_month_total: 21,
    esa_children: 0,
    sesa_children: 5,
    wsa_children: 3,
    nsa_children: 11,
    csa_children: 5,
  },
  {
    month: 7, // July
    year: 2025,
    children_under_5: 6,
    children_6_to_12: 10,
    children_13_to_19: 8,
    foster_mothers_with_young_children: 5,
    women_18_plus: 13,
    single_mother_head_of_household: 4,
    single_father_head_of_household: 1,
    people_below_poverty_level: 3,
    foster_homes: 12,
    relative_homes: 10,
    kinship_homes: 2,
    reunifications: 2,
    adoptions_guardianships: 3,
    placement_changes: 0,
    end_of_month_total: 19,
    esa_children: 0,
    sesa_children: 5,
    wsa_children: 1,
    nsa_children: 11,
    csa_children: 7,
  },
  {
    month: 8, // August
    year: 2025,
    children_under_5: 3,
    children_6_to_12: 8,
    children_13_to_19: 7,
    foster_mothers_with_young_children: 4,
    women_18_plus: 13,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 3,
    foster_homes: 0, // No placement data for August
    relative_homes: 0,
    kinship_homes: 0,
    reunifications: 0,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 0,
    esa_children: 0, // ESA not provided for Aug-Dec
    sesa_children: 0,
    wsa_children: 0,
    nsa_children: 0,
    csa_children: 0,
  },
  {
    month: 9, // September
    year: 2025,
    children_under_5: 2,
    children_6_to_12: 7,
    children_13_to_19: 4,
    foster_mothers_with_young_children: 3,
    women_18_plus: 13,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 4,
    foster_homes: 0,
    relative_homes: 0,
    kinship_homes: 0,
    reunifications: 0,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 0,
    esa_children: 0,
    sesa_children: 0,
    wsa_children: 0,
    nsa_children: 0,
    csa_children: 0,
  },
  {
    month: 10, // October
    year: 2025,
    children_under_5: 3,
    children_6_to_12: 9,
    children_13_to_19: 5,
    foster_mothers_with_young_children: 0, // FM Child under 5 not provided for Oct-Dec
    women_18_plus: 14,
    single_mother_head_of_household: 3,
    single_father_head_of_household: 1,
    people_below_poverty_level: 4,
    foster_homes: 0,
    relative_homes: 0,
    kinship_homes: 0,
    reunifications: 0,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 0,
    esa_children: 0,
    sesa_children: 0,
    wsa_children: 0,
    nsa_children: 0,
    csa_children: 0,
  },
  {
    month: 11, // November
    year: 2025,
    children_under_5: 5,
    children_6_to_12: 9,
    children_13_to_19: 6,
    foster_mothers_with_young_children: 0,
    women_18_plus: 0, // Not provided for Nov-Dec
    single_mother_head_of_household: 0,
    single_father_head_of_household: 0,
    people_below_poverty_level: 0,
    foster_homes: 0,
    relative_homes: 0,
    kinship_homes: 0,
    reunifications: 0,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 0,
    esa_children: 0,
    sesa_children: 0,
    wsa_children: 0,
    nsa_children: 0,
    csa_children: 0,
  },
  {
    month: 12, // December
    year: 2025,
    children_under_5: 5,
    children_6_to_12: 9,
    children_13_to_19: 6,
    foster_mothers_with_young_children: 0,
    women_18_plus: 0,
    single_mother_head_of_household: 0,
    single_father_head_of_household: 0,
    people_below_poverty_level: 0,
    foster_homes: 0,
    relative_homes: 0,
    kinship_homes: 0,
    reunifications: 0,
    adoptions_guardianships: 0,
    placement_changes: 0,
    end_of_month_total: 0,
    esa_children: 0,
    sesa_children: 0,
    wsa_children: 0,
    nsa_children: 0,
    csa_children: 0,
  },
]

/**
 * Main migration function
 */
async function migrateData() {
  console.log('🚀 Starting migration of 2025 monthly data...')
  console.log(`📊 Total records to migrate: ${monthlyData.length}`)

  let successCount = 0
  let errorCount = 0

  for (const data of monthlyData) {
    try {
      const { error } = await supabase
        .from('monthly_metrics')
        .upsert(data, {
          onConflict: 'year,month'
        })

      if (error) {
        console.error(`❌ Error migrating ${data.year}-${data.month}:`, error.message)
        errorCount++
      } else {
        console.log(`✅ Successfully migrated ${data.year}-${data.month}`)
        successCount++
      }
    } catch (error) {
      console.error(`❌ Exception migrating ${data.year}-${data.month}:`, error)
      errorCount++
    }
  }

  console.log('\n📈 Migration Complete!')
  console.log(`✅ Success: ${successCount}`)
  console.log(`❌ Errors: ${errorCount}`)
}

// Run migration if executed directly
if (require.main === module) {
  migrateData()
    .then(() => {
      console.log('✨ Migration finished')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Migration failed:', error)
      process.exit(1)
    })
}

export { monthlyData, migrateData }

/*
 * ============================================================================
 * SQL INSERT STATEMENTS (Alternative Method)
 * ============================================================================
 *
 * If you prefer to run SQL directly, copy and execute the INSERT statements below
 * in your Supabase SQL Editor or database client:
 */

/*
-- 2025 Monthly Data Import
INSERT INTO monthly_metrics (
  year, month,
  children_under_5, children_6_to_12, children_13_to_19,
  foster_mothers_with_young_children, women_18_plus,
  single_mother_head_of_household, single_father_head_of_household,
  people_below_poverty_level,
  foster_homes, relative_homes, kinship_homes,
  reunifications, adoptions_guardianships, placement_changes,
  end_of_month_total,
  esa_children, sesa_children, wsa_children, nsa_children, csa_children
) VALUES
-- January 2025
(2025, 1, 7, 4, 10, 5, 10, 4, 1, 6, 13, 5, 3, 3, 0, 0, 18, 2, 7, 4, 3, 4),
-- February 2025
(2025, 2, 5, 3, 10, 5, 9, 3, 1, 5, 14, 3, 4, 0, 0, 0, 21, 3, 5, 4, 4, 4),
-- March 2025
(2025, 3, 7, 3, 10, 5, 10, 3, 1, 5, 15, 3, 3, 0, 0, 0, 21, 3, 5, 4, 3, 5),
-- April 2025
(2025, 4, 7, 4, 10, 6, 11, 3, 1, 5, 22, 3, 3, 3, 0, 0, 25, 4, 5, 4, 10, 5),
-- May 2025
(2025, 5, 8, 7, 10, 7, 12, 3, 1, 5, 19, 7, 2, 1, 0, 4, 23, 4, 5, 4, 10, 5),
-- June 2025
(2025, 6, 5, 9, 9, 5, 12, 3, 1, 4, 10, 10, 2, 0, 1, 0, 21, 0, 5, 3, 11, 5),
-- July 2025
(2025, 7, 6, 10, 8, 5, 13, 4, 1, 3, 12, 10, 2, 2, 3, 0, 19, 0, 5, 1, 11, 7),
-- August 2025
(2025, 8, 3, 8, 7, 4, 13, 3, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0),
-- September 2025
(2025, 9, 2, 7, 4, 3, 13, 3, 1, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0),
-- October 2025
(2025, 10, 3, 9, 5, 0, 14, 3, 1, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0),
-- November 2025
(2025, 11, 5, 9, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0),
-- December 2025
(2025, 12, 5, 9, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)
ON CONFLICT (year, month)
DO UPDATE SET
  children_under_5 = EXCLUDED.children_under_5,
  children_6_to_12 = EXCLUDED.children_6_to_12,
  children_13_to_19 = EXCLUDED.children_13_to_19,
  foster_mothers_with_young_children = EXCLUDED.foster_mothers_with_young_children,
  women_18_plus = EXCLUDED.women_18_plus,
  single_mother_head_of_household = EXCLUDED.single_mother_head_of_household,
  single_father_head_of_household = EXCLUDED.single_father_head_of_household,
  people_below_poverty_level = EXCLUDED.people_below_poverty_level,
  foster_homes = EXCLUDED.foster_homes,
  relative_homes = EXCLUDED.relative_homes,
  kinship_homes = EXCLUDED.kinship_homes,
  reunifications = EXCLUDED.reunifications,
  adoptions_guardianships = EXCLUDED.adoptions_guardianships,
  placement_changes = EXCLUDED.placement_changes,
  end_of_month_total = EXCLUDED.end_of_month_total,
  esa_children = EXCLUDED.esa_children,
  sesa_children = EXCLUDED.sesa_children,
  wsa_children = EXCLUDED.wsa_children,
  nsa_children = EXCLUDED.nsa_children,
  csa_children = EXCLUDED.csa_children;
*/
