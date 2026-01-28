import { useMemo } from 'react'
import type { MonthlyMetric } from '../types/monthlyMetrics'
import type { FosterCareMetrics } from '../types'

interface UseSimplifiedMetricsParams {
  metrics: MonthlyMetric[]
  reportType: 'monthly' | 'yearly'
  selectedMonth?: number // 1-12, only used for monthly reports
}

/**
 * Calculate foster care metrics from monthly aggregated data
 * Note: This simplified version doesn't track individual children/adults demographics
 * It focuses on home counts and outcomes from monthly aggregate data
 */
export function useSimplifiedMetrics({
  metrics,
  reportType,
  selectedMonth,
}: UseSimplifiedMetricsParams): FosterCareMetrics {
  return useMemo(() => {
    const relevantMetrics =
      reportType === 'monthly' && selectedMonth
        ? metrics.filter((m) => m.month === selectedMonth)
        : metrics // For yearly, use all 12 months

    // Sum up all values across relevant months
    const totals = relevantMetrics.reduce(
      (acc, m) => ({
        fosterHomes: acc.fosterHomes + m.foster_homes,
        relativeHomes: acc.relativeHomes + m.relative_homes,
        kinshipHomes: acc.kinshipHomes + m.kinship_homes,
        reunifications: acc.reunifications + m.reunifications,
        placementChanges: acc.placementChanges + m.placement_changes,
        adoptionsGuardianships: acc.adoptionsGuardianships + m.adoptions_guardianships,
        endOfMonthTotal: m.end_of_month_total, // Use latest value
      }),
      {
        fosterHomes: 0,
        relativeHomes: 0,
        kinshipHomes: 0,
        reunifications: 0,
        placementChanges: 0,
        adoptionsGuardianships: 0,
        endOfMonthTotal: 0,
      }
    )

    // For monthly reports, use the single month's end-of-month total
    // For yearly reports, use December's end-of-month total
    const currentTotal =
      reportType === 'monthly'
        ? relevantMetrics[0]?.end_of_month_total || 0
        : metrics.find((m) => m.month === 12)?.end_of_month_total || 0

    return {
      // Child Demographics - Not tracked in simplified model
      // Using zeros as placeholders
      femaleChildren5Under: 0,
      maleChildren5Under: 0,
      femaleChildren6to12: 0,
      maleChildren6to12: 0,
      femaleChildren13to19: 0,
      maleChildren13to19: 0,
      totalChildren: currentTotal,

      // Adult Demographics - Not tracked in simplified model
      fosterMothersWithYoungChildren: 0,
      women19Plus: 0,
      singleMotherHeadOfHousehold: 0,
      singleFatherHeadOfHousehold: 0,
      peopleBelowPovertyLevel: 0,
      totalAdults: 0,

      // Home Counts - from monthly data
      relativeHomesSupported: totals.relativeHomes,
      kinshipHomesSupported: totals.kinshipHomes,
      fosterHomesSupported: totals.fosterHomes,
      totalFosterFamilies: totals.fosterHomes + totals.relativeHomes + totals.kinshipHomes,

      // Outcomes - from monthly data
      // Note: adoptions_guardianships combined in source data
      adoptions: Math.floor(totals.adoptionsGuardianships / 2), // Split evenly as approximation
      guardianships: Math.ceil(totals.adoptionsGuardianships / 2),
      reunifications: totals.reunifications,
    }
  }, [metrics, reportType, selectedMonth])
}
