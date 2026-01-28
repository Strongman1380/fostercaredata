import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { MonthlyMetric, MonthlyMetricUpdate } from '../types/monthlyMetrics'

export function useMonthlyMetrics(year: number) {
  const [metrics, setMetrics] = useState<MonthlyMetric[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch metrics for the selected year
  useEffect(() => {
    fetchMetrics()
  }, [year])

  const fetchMetrics = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('monthly_metrics')
        .select('*')
        .eq('year', year)
        .order('month', { ascending: true })

      if (fetchError) throw fetchError

      // Ensure we have all 12 months (fill missing months with zeros)
      const allMonths: MonthlyMetric[] = []
      for (let month = 1; month <= 12; month++) {
        const existing = data?.find((m) => m.month === month)
        if (existing) {
          allMonths.push(existing)
        } else {
          // Create placeholder for missing month
          allMonths.push({
            id: `temp-${year}-${month}`,
            year,
            month,
            foster_homes: 0,
            relative_homes: 0,
            kinship_homes: 0,
            reunifications: 0,
            placement_changes: 0,
            adoptions_guardianships: 0,
            end_of_month_total: 0,
            children_under_5: 0,
            children_6_to_12: 0,
            children_13_to_19: 0,
            foster_mothers_with_young_children: 0,
            women_18_plus: 0,
            single_mother_head_of_household: 0,
            single_father_head_of_household: 0,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
        }
      }

      setMetrics(allMonths)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch metrics')
      console.error('Error fetching monthly metrics:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateMetric = async (month: number, updates: MonthlyMetricUpdate) => {
    try {
      const existing = metrics.find((m) => m.month === month)

      if (existing && !existing.id.startsWith('temp-')) {
        // Update existing record
        const { error: updateError } = await supabase
          .from('monthly_metrics')
          .update(updates)
          .eq('id', existing.id)

        if (updateError) throw updateError
      } else {
        // Insert new record
        const { error: insertError } = await supabase
          .from('monthly_metrics')
          .insert({
            year,
            month,
            ...updates,
          })

        if (insertError) throw insertError
      }

      // Refresh data
      await fetchMetrics()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update metric')
      console.error('Error updating monthly metric:', err)
      throw err
    }
  }

  return {
    metrics,
    loading,
    error,
    updateMetric,
    refresh: fetchMetrics,
  }
}
