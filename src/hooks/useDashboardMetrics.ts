import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { FosterCareMetrics } from '../types'
import type { MonthlyMetric } from '../types/monthlyMetrics'

export function useDashboardMetrics(year: number, month?: number) {
  const [metrics, setMetrics] = useState<FosterCareMetrics & { monthlyData: MonthlyMetric | null }>({
    // Children demographics (totals from monthly_metrics)
    femaleChildren5Under: 0,
    maleChildren5Under: 0,
    femaleChildren6to12: 0,
    maleChildren6to12: 0,
    femaleChildren13to19: 0,
    maleChildren13to19: 0,
    totalChildren: 0,

    // Adult demographics
    fosterMothersWithYoungChildren: 0,
    women19Plus: 0,
    singleMotherHeadOfHousehold: 0,
    singleFatherHeadOfHousehold: 0,
    peopleBelowPovertyLevel: 0,
    totalAdults: 0,

    // Home counts
    relativeHomesSupported: 0,
    kinshipHomesSupported: 0,
    fosterHomesSupported: 0,
    totalFosterFamilies: 0,

    // Outcomes
    adoptions: 0,
    guardianships: 0,
    reunifications: 0,

    monthlyData: null
  })
  const [childrenCount, setChildrenCount] = useState(0)
  const [adultsCount, setAdultsCount] = useState(0)
  const [homesCount, setHomesCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [year, month])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Fetch monthly metrics for the current month
      const targetMonth = month || new Date().getMonth() + 1
      const { data: monthlyData, error: monthlyError } = await supabase
        .from('monthly_metrics')
        .select('*')
        .eq('year', year)
        .eq('month', targetMonth)
        .single()

      // If current month doesn't exist, carry over from previous month
      let dataToDisplay = monthlyData

      if (!monthlyData && !monthlyError) {
        console.log('⚠️ No data for current month - carrying over from previous month')

        // Find the most recent month with data (could be from previous year)
        const { data: allPreviousData } = await supabase
          .from('monthly_metrics')
          .select('*')
          .or(`and(year.eq.${year},month.lt.${targetMonth}),year.lt.${year}`)
          .order('year', { ascending: false })
          .order('month', { ascending: false })
          .limit(1)
          .single()

        if (allPreviousData) {
          console.log('✅ Carrying over from:', { year: allPreviousData.year, month: allPreviousData.month })

          // Create new record for current month with carried-over data
          const carriedOverData = {
            year,
            month: targetMonth,
            foster_homes: allPreviousData.foster_homes,
            relative_homes: allPreviousData.relative_homes,
            kinship_homes: allPreviousData.kinship_homes,
            children_under_5: allPreviousData.children_under_5,
            children_6_to_12: allPreviousData.children_6_to_12,
            children_13_to_19: allPreviousData.children_13_to_19,
            foster_mothers_with_young_children: allPreviousData.foster_mothers_with_young_children,
            women_18_plus: allPreviousData.women_18_plus,
            single_mother_head_of_household: allPreviousData.single_mother_head_of_household,
            single_father_head_of_household: allPreviousData.single_father_head_of_household,
            people_below_poverty_level: allPreviousData.people_below_poverty_level,
            adoptions_guardianships: 0, // Reset monthly outcomes
            reunifications: 0,
            placement_changes: 0,
            end_of_month_total: allPreviousData.end_of_month_total,
            esa_children: allPreviousData.esa_children,
            sesa_children: allPreviousData.sesa_children,
            wsa_children: allPreviousData.wsa_children,
            nsa_children: allPreviousData.nsa_children,
            csa_children: allPreviousData.csa_children,
          }

          // Insert the carried-over data
          const { data: newData, error: insertError } = await supabase
            .from('monthly_metrics')
            .insert(carriedOverData)
            .select()
            .single()

          if (!insertError && newData) {
            dataToDisplay = newData
            console.log('✅ Created new month with carried-over data')
          }
        } else {
          console.log('⚠️ No previous data found - showing empty metrics')
        }
      }

      // Fetch counts from individual tables
      const { count: childrenTotal } = await supabase
        .from('children')
        .select('*', { count: 'exact', head: true })

      const { count: adultsTotal } = await supabase
        .from('adults')
        .select('*', { count: 'exact', head: true })

      const { count: homesTotal } = await supabase
        .from('homes')
        .select('*', { count: 'exact', head: true })

      // Use the month's data (current month or carried over)
      console.log('📅 Displaying data for:', { year, month: targetMonth })

      if (dataToDisplay) {
        console.log('✅ Month data:', {
          month: dataToDisplay.month,
          foster: dataToDisplay.foster_homes,
          kinship: dataToDisplay.kinship_homes,
          relative: dataToDisplay.relative_homes
        })
      } else {
        console.log('⚠️ No data available')
      }

      if (dataToDisplay) {
        // Use current month's data (or carried-over data)
        // The Excel data represents static monthly snapshots, not values to be summed
        const currentChildren5 = dataToDisplay.children_under_5 || 0
        const currentChildren612 = dataToDisplay.children_6_to_12 || 0
        const currentChildren1319 = dataToDisplay.children_13_to_19 || 0

        setMetrics({
          // Children - from current month with gender split
          femaleChildren5Under: Math.floor(currentChildren5 / 2),
          maleChildren5Under: Math.ceil(currentChildren5 / 2),
          femaleChildren6to12: Math.floor(currentChildren612 / 2),
          maleChildren6to12: Math.ceil(currentChildren612 / 2),
          femaleChildren13to19: Math.floor(currentChildren1319 / 2),
          maleChildren13to19: Math.ceil(currentChildren1319 / 2),
          totalChildren: currentChildren5 + currentChildren612 + currentChildren1319,

          // Adults - from current month
          fosterMothersWithYoungChildren: dataToDisplay.foster_mothers_with_young_children || 0,
          women19Plus: dataToDisplay.women_18_plus || 0,
          singleMotherHeadOfHousehold: dataToDisplay.single_mother_head_of_household || 0,
          singleFatherHeadOfHousehold: dataToDisplay.single_father_head_of_household || 0,
          peopleBelowPovertyLevel: dataToDisplay.people_below_poverty_level || 0,
          totalAdults: dataToDisplay.women_18_plus || 0,

          // Homes - from current month (these are static counts, not cumulative)
          relativeHomesSupported: dataToDisplay.relative_homes || 0,
          kinshipHomesSupported: dataToDisplay.kinship_homes || 0,
          fosterHomesSupported: dataToDisplay.foster_homes || 0,
          totalFosterFamilies: (dataToDisplay.foster_homes || 0) + (dataToDisplay.kinship_homes || 0) + (dataToDisplay.relative_homes || 0),

          // Outcomes - from current month
          adoptions: dataToDisplay.adoptions_guardianships || 0,
          guardianships: 0,
          reunifications: dataToDisplay.reunifications || 0,

          monthlyData: dataToDisplay
        })
      }

      setChildrenCount(childrenTotal || 0)
      setAdultsCount(adultsTotal || 0)
      setHomesCount(homesTotal || 0)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  return {
    metrics,
    childrenCount,
    adultsCount,
    homesCount,
    loading,
    refresh: fetchDashboardData
  }
}
