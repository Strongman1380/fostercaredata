import { useMemo } from 'react'
import type { Child, Adult, Home, FosterCareMetrics } from '../types'
import { calculateAge } from '../lib/utils'

interface UseMetricsProps {
  children: Child[]
  adults: Adult[]
  homes: Home[]
  asOfDate?: Date
  startDate?: Date
  endDate?: Date
}

export function useMetrics({
  children,
  adults,
  homes,
  asOfDate = new Date(),
  startDate,
  endDate,
}: UseMetricsProps): FosterCareMetrics {
  return useMemo(() => {
    // Filter active children (those in care during the period)
    const activeChildren = children.filter((child) => {
      const entryDate = new Date(child.entry_date)
      const exitDate = child.exit_date ? new Date(child.exit_date) : null

      // Child is active if they entered before or on asOfDate and haven't exited (or exited after asOfDate)
      if (entryDate > asOfDate) return false
      if (exitDate && exitDate < asOfDate) return false
      return true
    })

    // Filter active adults
    const activeAdults = adults.filter((adult) => {
      const entryDate = new Date(adult.entry_date)
      const exitDate = adult.exit_date ? new Date(adult.exit_date) : null

      if (entryDate > asOfDate) return false
      if (exitDate && exitDate < asOfDate) return false
      return true
    })

    // Filter active homes
    const activeHomes = homes.filter((home) => home.is_active)

    // Calculate child demographics
    let femaleChildren5Under = 0
    let maleChildren5Under = 0
    let femaleChildren6to12 = 0
    let maleChildren6to12 = 0
    let femaleChildren13to19 = 0
    let maleChildren13to19 = 0

    activeChildren.forEach((child) => {
      const age = calculateAge(child.date_of_birth, asOfDate)

      if (child.gender === 'female') {
        if (age <= 5) femaleChildren5Under++
        else if (age <= 12) femaleChildren6to12++
        else if (age <= 19) femaleChildren13to19++
      } else {
        if (age <= 5) maleChildren5Under++
        else if (age <= 12) maleChildren6to12++
        else if (age <= 19) maleChildren13to19++
      }
    })

    // Calculate adult demographics
    let fosterMothersWithYoungChildren = 0
    let women19Plus = 0
    let singleMotherHeadOfHousehold = 0
    let singleFatherHeadOfHousehold = 0
    let peopleBelowPovertyLevel = 0

    activeAdults.forEach((adult) => {
      const age = calculateAge(adult.date_of_birth, asOfDate)

      if (adult.is_foster_mother_with_young_children) {
        fosterMothersWithYoungChildren++
      }

      if (adult.gender === 'female' && age >= 19) {
        women19Plus++
      }

      if (adult.is_single_head_of_household) {
        if (adult.gender === 'female') {
          singleMotherHeadOfHousehold++
        } else {
          singleFatherHeadOfHousehold++
        }
      }

      if (adult.is_below_poverty_level) {
        peopleBelowPovertyLevel++
      }
    })

    // Calculate home counts
    const relativeHomesSupported = activeHomes.filter((h) => h.home_type === 'relative').length
    const kinshipHomesSupported = activeHomes.filter((h) => h.home_type === 'kinship').length
    const fosterHomesSupported = activeHomes.filter((h) => h.home_type === 'foster').length

    // Calculate outcomes (within date range if provided)
    let adoptions = 0
    let guardianships = 0
    let reunifications = 0

    const effectiveStartDate = startDate || new Date(asOfDate.getFullYear(), asOfDate.getMonth(), 1)
    const effectiveEndDate = endDate || asOfDate

    children.forEach((child) => {
      if (child.outcome && child.outcome_date) {
        const outcomeDate = new Date(child.outcome_date)
        if (outcomeDate >= effectiveStartDate && outcomeDate <= effectiveEndDate) {
          if (child.outcome === 'adoption') adoptions++
          else if (child.outcome === 'guardianship') guardianships++
          else if (child.outcome === 'reunification') reunifications++
        }
      }
    })

    return {
      // Child Demographics
      femaleChildren5Under,
      maleChildren5Under,
      femaleChildren6to12,
      maleChildren6to12,
      femaleChildren13to19,
      maleChildren13to19,
      totalChildren: activeChildren.length,

      // Adult Demographics
      fosterMothersWithYoungChildren,
      women19Plus,
      singleMotherHeadOfHousehold,
      singleFatherHeadOfHousehold,
      peopleBelowPovertyLevel,
      totalAdults: activeAdults.length,

      // Home Counts
      relativeHomesSupported,
      kinshipHomesSupported,
      fosterHomesSupported,
      totalFosterFamilies: activeHomes.length,

      // Outcomes
      adoptions,
      guardianships,
      reunifications,
    }
  }, [children, adults, homes, asOfDate, startDate, endDate])
}
