import * as XLSX from 'xlsx'
import type { FosterCareMetrics } from '../types'

export function exportMetricsToExcel(
  metrics: FosterCareMetrics,
  reportTitle: string,
  filename: string
) {
  const data = [
    ['Epworth Family Resources'],
    ['Foster Care Data Report'],
    [reportTitle],
    [''],
    ['CHILD DEMOGRAPHICS', ''],
    ['Female Children 5 & under', metrics.femaleChildren5Under],
    ['Male Children 5 & under', metrics.maleChildren5Under],
    ['Female Children 6 - 12', metrics.femaleChildren6to12],
    ['Male Children 6 - 12', metrics.maleChildren6to12],
    ['Female Children 13 - 19', metrics.femaleChildren13to19],
    ['Male Children 13 - 19', metrics.maleChildren13to19],
    ['Total Children', metrics.totalChildren],
    [''],
    ['ADULT DEMOGRAPHICS', ''],
    ['Foster Mothers with children under 5', metrics.fosterMothersWithYoungChildren],
    ['Women 19+', metrics.women19Plus],
    ['Single Mother head of households', metrics.singleMotherHeadOfHousehold],
    ['Single Father head of households', metrics.singleFatherHeadOfHousehold],
    ['People below poverty level', metrics.peopleBelowPovertyLevel],
    ['Total Adults', metrics.totalAdults],
    [''],
    ['HOME COUNTS', ''],
    ['Relative Homes Supported', metrics.relativeHomesSupported],
    ['Kinship Homes Supported', metrics.kinshipHomesSupported],
    ['Foster Homes Supported', metrics.fosterHomesSupported],
    ['Total Foster Families/Homes', metrics.totalFosterFamilies],
    [''],
    ['OUTCOMES', ''],
    ['Adoptions', metrics.adoptions],
    ['Guardianships', metrics.guardianships],
    ['Reunifications', metrics.reunifications],
  ]

  const ws = XLSX.utils.aoa_to_sheet(data)

  // Set column widths
  ws['!cols'] = [{ wch: 40 }, { wch: 15 }]

  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Foster Care Metrics')

  XLSX.writeFile(wb, filename)
}

export function exportDataToExcel(
  children: { first_name: string; last_name: string; date_of_birth: string; gender: string; entry_date: string; exit_date: string | null; placement_type: string; outcome: string | null }[],
  adults: { first_name: string; last_name: string; date_of_birth: string; gender: string; entry_date: string; exit_date: string | null }[],
  homes: { home_name: string; home_type: string; is_active: boolean }[],
  filename: string
) {
  const wb = XLSX.utils.book_new()

  // Children sheet
  const childrenData = [
    ['First Name', 'Last Name', 'Date of Birth', 'Gender', 'Entry Date', 'Exit Date', 'Placement Type', 'Outcome'],
    ...children.map((c) => [
      c.first_name,
      c.last_name,
      c.date_of_birth,
      c.gender,
      c.entry_date,
      c.exit_date || '',
      c.placement_type,
      c.outcome || '',
    ]),
  ]
  const wsChildren = XLSX.utils.aoa_to_sheet(childrenData)
  wsChildren['!cols'] = [
    { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 10 },
    { wch: 12 }, { wch: 12 }, { wch: 15 }, { wch: 15 },
  ]
  XLSX.utils.book_append_sheet(wb, wsChildren, 'Children')

  // Adults sheet
  const adultsData = [
    ['First Name', 'Last Name', 'Date of Birth', 'Gender', 'Entry Date', 'Exit Date'],
    ...adults.map((a) => [
      a.first_name,
      a.last_name,
      a.date_of_birth,
      a.gender,
      a.entry_date,
      a.exit_date || '',
    ]),
  ]
  const wsAdults = XLSX.utils.aoa_to_sheet(adultsData)
  wsAdults['!cols'] = [
    { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 10 }, { wch: 12 }, { wch: 12 },
  ]
  XLSX.utils.book_append_sheet(wb, wsAdults, 'Adults')

  // Homes sheet
  const homesData = [
    ['Home Name', 'Home Type', 'Active'],
    ...homes.map((h) => [h.home_name, h.home_type, h.is_active ? 'Yes' : 'No']),
  ]
  const wsHomes = XLSX.utils.aoa_to_sheet(homesData)
  wsHomes['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 10 }]
  XLSX.utils.book_append_sheet(wb, wsHomes, 'Homes')

  XLSX.writeFile(wb, filename)
}
