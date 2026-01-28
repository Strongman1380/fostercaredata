/**
 * Browser Console Import Script for 2025 Data
 *
 * HOW TO USE:
 * 1. Open your Foster Care Data application in the browser
 * 2. Open browser console (F12 or Right-click → Inspect → Console)
 * 3. Copy and paste this entire file into the console
 * 4. Press Enter to run
 *
 * The script will import all 12 months of 2025 data into your monthly_metrics table.
 */

(async function import2025Data() {
  console.log('🚀 Starting 2025 Data Import...')

  // Check if supabase is available
  if (typeof supabase === 'undefined') {
    console.error('❌ Supabase client not found. Make sure you are running this on your app page.')
    return
  }

  const monthlyData = [
    {
      month: 1, year: 2025,
      children_under_5: 7, children_6_to_12: 4, children_13_to_19: 10,
      foster_mothers_with_young_children: 5, women_18_plus: 10,
      single_mother_head_of_household: 4, single_father_head_of_household: 1,
      people_below_poverty_level: 6,
      foster_homes: 13, relative_homes: 5, kinship_homes: 3,
      reunifications: 3, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 18,
      esa_children: 2, sesa_children: 7, wsa_children: 4, nsa_children: 3, csa_children: 4,
    },
    {
      month: 2, year: 2025,
      children_under_5: 5, children_6_to_12: 3, children_13_to_19: 10,
      foster_mothers_with_young_children: 5, women_18_plus: 9,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 5,
      foster_homes: 14, relative_homes: 3, kinship_homes: 4,
      reunifications: 0, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 21,
      esa_children: 3, sesa_children: 5, wsa_children: 4, nsa_children: 4, csa_children: 4,
    },
    {
      month: 3, year: 2025,
      children_under_5: 7, children_6_to_12: 3, children_13_to_19: 10,
      foster_mothers_with_young_children: 5, women_18_plus: 10,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 5,
      foster_homes: 15, relative_homes: 3, kinship_homes: 3,
      reunifications: 0, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 21,
      esa_children: 3, sesa_children: 5, wsa_children: 4, nsa_children: 3, csa_children: 5,
    },
    {
      month: 4, year: 2025,
      children_under_5: 7, children_6_to_12: 4, children_13_to_19: 10,
      foster_mothers_with_young_children: 6, women_18_plus: 11,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 5,
      foster_homes: 22, relative_homes: 3, kinship_homes: 3,
      reunifications: 3, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 25,
      esa_children: 4, sesa_children: 5, wsa_children: 4, nsa_children: 10, csa_children: 5,
    },
    {
      month: 5, year: 2025,
      children_under_5: 8, children_6_to_12: 7, children_13_to_19: 10,
      foster_mothers_with_young_children: 7, women_18_plus: 12,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 5,
      foster_homes: 19, relative_homes: 7, kinship_homes: 2,
      reunifications: 1, adoptions_guardianships: 0, placement_changes: 4,
      end_of_month_total: 23,
      esa_children: 4, sesa_children: 5, wsa_children: 4, nsa_children: 10, csa_children: 5,
    },
    {
      month: 6, year: 2025,
      children_under_5: 5, children_6_to_12: 9, children_13_to_19: 9,
      foster_mothers_with_young_children: 5, women_18_plus: 12,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 4,
      foster_homes: 10, relative_homes: 10, kinship_homes: 2,
      reunifications: 0, adoptions_guardianships: 1, placement_changes: 0,
      end_of_month_total: 21,
      esa_children: 0, sesa_children: 5, wsa_children: 3, nsa_children: 11, csa_children: 5,
    },
    {
      month: 7, year: 2025,
      children_under_5: 6, children_6_to_12: 10, children_13_to_19: 8,
      foster_mothers_with_young_children: 5, women_18_plus: 13,
      single_mother_head_of_household: 4, single_father_head_of_household: 1,
      people_below_poverty_level: 3,
      foster_homes: 12, relative_homes: 10, kinship_homes: 2,
      reunifications: 2, adoptions_guardianships: 3, placement_changes: 0,
      end_of_month_total: 19,
      esa_children: 0, sesa_children: 5, wsa_children: 1, nsa_children: 11, csa_children: 7,
    },
    {
      month: 8, year: 2025,
      children_under_5: 3, children_6_to_12: 8, children_13_to_19: 7,
      foster_mothers_with_young_children: 4, women_18_plus: 13,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 3,
      foster_homes: 0, relative_homes: 0, kinship_homes: 0,
      reunifications: 0, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 0,
      esa_children: 0, sesa_children: 0, wsa_children: 0, nsa_children: 0, csa_children: 0,
    },
    {
      month: 9, year: 2025,
      children_under_5: 2, children_6_to_12: 7, children_13_to_19: 4,
      foster_mothers_with_young_children: 3, women_18_plus: 13,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 4,
      foster_homes: 0, relative_homes: 0, kinship_homes: 0,
      reunifications: 0, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 0,
      esa_children: 0, sesa_children: 0, wsa_children: 0, nsa_children: 0, csa_children: 0,
    },
    {
      month: 10, year: 2025,
      children_under_5: 3, children_6_to_12: 9, children_13_to_19: 5,
      foster_mothers_with_young_children: 0, women_18_plus: 14,
      single_mother_head_of_household: 3, single_father_head_of_household: 1,
      people_below_poverty_level: 4,
      foster_homes: 0, relative_homes: 0, kinship_homes: 0,
      reunifications: 0, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 0,
      esa_children: 0, sesa_children: 0, wsa_children: 0, nsa_children: 0, csa_children: 0,
    },
    {
      month: 11, year: 2025,
      children_under_5: 5, children_6_to_12: 9, children_13_to_19: 6,
      foster_mothers_with_young_children: 0, women_18_plus: 0,
      single_mother_head_of_household: 0, single_father_head_of_household: 0,
      people_below_poverty_level: 0,
      foster_homes: 0, relative_homes: 0, kinship_homes: 0,
      reunifications: 0, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 0,
      esa_children: 0, sesa_children: 0, wsa_children: 0, nsa_children: 0, csa_children: 0,
    },
    {
      month: 12, year: 2025,
      children_under_5: 5, children_6_to_12: 9, children_13_to_19: 6,
      foster_mothers_with_young_children: 0, women_18_plus: 0,
      single_mother_head_of_household: 0, single_father_head_of_household: 0,
      people_below_poverty_level: 0,
      foster_homes: 0, relative_homes: 0, kinship_homes: 0,
      reunifications: 0, adoptions_guardianships: 0, placement_changes: 0,
      end_of_month_total: 0,
      esa_children: 0, sesa_children: 0, wsa_children: 0, nsa_children: 0, csa_children: 0,
    },
  ]

  console.log(`📊 Importing ${monthlyData.length} monthly records for 2025...`)

  let successCount = 0
  let errorCount = 0

  for (const data of monthlyData) {
    try {
      const { error } = await window.supabase
        .from('monthly_metrics')
        .upsert(data, {
          onConflict: 'year,month'
        })

      if (error) {
        console.error(`❌ Error importing month ${data.month}:`, error.message)
        errorCount++
      } else {
        console.log(`✅ Imported 2025-${String(data.month).padStart(2, '0')}`)
        successCount++
      }
    } catch (error) {
      console.error(`❌ Exception importing month ${data.month}:`, error)
      errorCount++
    }
  }

  console.log('\n' + '='.repeat(50))
  console.log('📈 Import Complete!')
  console.log(`✅ Successfully imported: ${successCount} months`)
  console.log(`❌ Failed: ${errorCount} months`)
  console.log('='.repeat(50))

  if (successCount === monthlyData.length) {
    console.log('\n🎉 All data imported successfully!')
    console.log('💡 Refresh the page to see your data in the dashboard.')
  }
})()
