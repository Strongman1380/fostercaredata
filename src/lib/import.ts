import * as XLSX from 'xlsx'
import type { MonthlyMetricInput } from '../types/monthlyMetrics'

export interface ImportResult {
  success: boolean
  data: MonthlyMetricInput[]
  errors: string[]
  warnings: string[]
  sheetsProcessed: string[]
}

export interface SheetData {
  sheetName: string
  data: any[][]
  headers: string[]
}

/**
 * Reads an Excel file and extracts data from all sheets
 */
export async function readExcelFile(file: File): Promise<SheetData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: 'array' })

        const sheetsData: SheetData[] = []

        // Process each sheet
        workbook.SheetNames.forEach((sheetName) => {
          const worksheet = workbook.Sheets[sheetName]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

          if (jsonData.length > 0) {
            const headers = jsonData[0]?.map(h => String(h || '').trim()) || []
            const rows = jsonData.slice(1)

            sheetsData.push({
              sheetName,
              data: rows,
              headers
            })
          }
        })

        resolve(sheetsData)
      } catch (error) {
        reject(new Error(`Failed to read Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`))
      }
    }

    reader.onerror = () => {
      reject(new Error('Failed to read file'))
    }

    reader.readAsArrayBuffer(file)
  })
}

/**
 * Converts month name or number to month index (1-12)
 */
function parseMonth(value: string | number): number | null {
  if (typeof value === 'number') {
    return value >= 1 && value <= 12 ? value : null
  }

  const monthStr = String(value).toLowerCase().trim()
  const months: Record<string, number> = {
    'january': 1, 'jan': 1,
    'february': 2, 'feb': 2,
    'march': 3, 'mar': 3,
    'april': 4, 'apr': 4,
    'may': 5,
    'june': 6, 'jun': 6,
    'july': 7, 'jul': 7,
    'august': 8, 'aug': 8,
    'september': 9, 'sep': 9, 'sept': 9,
    'october': 10, 'oct': 10,
    'november': 11, 'nov': 11,
    'december': 12, 'dec': 12
  }

  return months[monthStr] || null
}

/**
 * Attempts to parse a numeric value from various formats
 */
function parseNumber(value: any): number {
  if (typeof value === 'number') return Math.round(value)
  if (!value) return 0

  const str = String(value).trim().replace(/,/g, '')
  const num = parseFloat(str)
  return isNaN(num) ? 0 : Math.round(num)
}

/**
 * Attempts to detect and map column headers to database fields
 */
function detectColumnMapping(headers: string[]): Record<string, number> {
  const mapping: Record<string, number> = {}

  const patterns: Record<string, RegExp[]> = {
    year: [/year/i],
    month: [/month/i],
    foster_homes: [/foster\s*home/i, /foster\s*fam/i, /foster/i],
    relative_homes: [/relative\s*home/i, /relative/i],
    kinship_homes: [/kinship\s*home/i, /kinship/i],
    reunifications: [/reunification/i, /reunif/i],
    placement_changes: [/placement\s*change/i, /change/i],
    adoptions_guardianships: [/adoption/i, /guardianship/i, /adoption.*guardian/i],
    end_of_month_total: [/end\s*of\s*month/i, /total/i, /eom/i]
  }

  headers.forEach((header, index) => {
    const headerLower = header.toLowerCase().trim()

    for (const [field, regexList] of Object.entries(patterns)) {
      if (regexList.some(regex => regex.test(headerLower))) {
        if (!mapping[field]) { // Use first match
          mapping[field] = index
        }
      }
    }
  })

  return mapping
}

/**
 * Detects if the sheet is in "wide format" (months as columns)
 */
function isWideFormat(headers: string[]): boolean {
  const monthNames = ['january', 'february', 'march', 'april', 'may', 'june',
                      'july', 'august', 'september', 'october', 'november', 'december']

  // Count headers that are JUST month names (not "January Carry Over" etc)
  const pureMonthCount = headers.filter(h => {
    const headerLower = h.toLowerCase().trim()
    // Check if it's exactly a month name or very close to it
    return monthNames.some(month => {
      const cleanHeader = headerLower.replace(/[^a-z]/g, '')
      return cleanHeader === month || cleanHeader === month.substring(0, 3)
    })
  }).length

  // If we have 3+ pure month columns, it's wide format
  return pureMonthCount >= 3
}

/**
 * Checks if sheet has complex structure (like "January Carry Over, New, Left")
 */
function hasComplexMonthStructure(headers: string[]): boolean {
  const complexPatterns = ['carry over', 'new', 'left', 'carryover']
  return headers.some(h => {
    const headerLower = h.toLowerCase()
    return complexPatterns.some(pattern => headerLower.includes(pattern))
  })
}

/**
 * Processes sheet with "Carry Over, New, Left" structure
 */
function processCarryOverSheet(sheet: SheetData, year: number): {
  metrics: MonthlyMetricInput[]
  errors: string[]
  warnings: string[]
} {
  const metrics: MonthlyMetricInput[] = []
  const errors: string[] = []
  const warnings: string[] = []

  // Map month column groups (each month has 3 columns: Carry Over, New, Left)
  const monthData: Record<number, { carryOverIdx: number; newIdx: number; leftIdx: number }> = {}

  // Parse headers to find month groups
  // Format: "January Carry Over", "New", "Left", "February Carry Over", "New", "Left", etc.
  sheet.headers.forEach((header, index) => {
    const headerLower = header.toLowerCase().trim()

    // Try to extract month from header
    const monthNames = ['january', 'february', 'march', 'april', 'may', 'june',
                        'july', 'august', 'september', 'october', 'november', 'december']

    for (let i = 0; i < monthNames.length; i++) {
      const monthName = monthNames[i]
      if (headerLower.includes(monthName) && (headerLower.includes('carry') || headerLower.includes('over'))) {
        const monthNum = i + 1

        if (!monthData[monthNum]) {
          monthData[monthNum] = { carryOverIdx: -1, newIdx: -1, leftIdx: -1 }
        }

        // Found "Month Carry Over" - next two columns should be "New" and "Left"
        monthData[monthNum].carryOverIdx = index
        if (index + 1 < sheet.headers.length) {
          monthData[monthNum].newIdx = index + 1
        }
        if (index + 2 < sheet.headers.length) {
          monthData[monthNum].leftIdx = index + 2
        }
        break
      }
    }
  })

  if (Object.keys(monthData).length === 0) {
    warnings.push(`Sheet "${sheet.sheetName}": No month data found in carry-over format`)
    return { metrics, errors, warnings }
  }

  warnings.push(`Sheet "${sheet.sheetName}": Detected carry-over format (Carry Over, New, Left). Using year: ${year}`)

  // Initialize metrics for each month
  const monthlyMetrics: Record<number, MonthlyMetricInput> = {}
  Object.keys(monthData).forEach(monthStr => {
    const month = parseInt(monthStr)
    monthlyMetrics[month] = {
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
      single_father_head_of_household: 0
    }
  })

  // Process each row (each row is a different metric type)
  sheet.data.forEach((row) => {
    if (!row || row.length === 0) return

    const rowLabel = String(row[0] || '').toLowerCase().trim()
    if (!rowLabel) return

    // DEBUG: Log EVERY row label being processed
    console.log(`🔍 Processing row label: "${rowLabel}"`)

    // Determine which field this row represents
    type FieldName = 'foster_homes' | 'relative_homes' | 'kinship_homes' | 'end_of_month_total' |
                     'children_under_5' | 'children_6_to_12' | 'children_13_to_19' |
                     'foster_mothers_with_young_children' | 'women_18_plus' |
                     'single_mother_head_of_household' | 'single_father_head_of_household'
    let fieldName: FieldName | null = null

    // Home types - check most specific patterns FIRST
    // Check kinship and relative before foster to avoid false matches
    if (/^kinship/i.test(rowLabel) || /kinship.*home/i.test(rowLabel)) {
      fieldName = 'kinship_homes'
      console.log(`✅ Row "${rowLabel}" → kinship_homes`)
    } else if (/^relative/i.test(rowLabel) || /relative.*home/i.test(rowLabel)) {
      fieldName = 'relative_homes'
      console.log(`✅ Row "${rowLabel}" → relative_homes`)
    } else if (/^foster$/i.test(rowLabel) || (/foster/i.test(rowLabel) && !/kinship|relative/i.test(rowLabel))) {
      fieldName = 'foster_homes'
      console.log(`✅ Row "${rowLabel}" → foster_homes`)
    } else if (/^total$/i.test(rowLabel)) {
      fieldName = 'end_of_month_total'
      console.log(`✅ Row "${rowLabel}" → end_of_month_total`)
    }
    // Children demographics
    else if (/children.*under.*5/i.test(rowLabel) || /children.*5.*under/i.test(rowLabel)) {
      fieldName = 'children_under_5'
    } else if (/children.*6.*12/i.test(rowLabel) || /children.*6.*to.*12/i.test(rowLabel)) {
      fieldName = 'children_6_to_12'
    } else if (/children.*13.*19/i.test(rowLabel) || /children.*12.*19/i.test(rowLabel)) {
      fieldName = 'children_13_to_19'
    }
    // Adult demographics
    else if (/fm.*child.*under.*5/i.test(rowLabel) || /foster.*mother.*young/i.test(rowLabel)) {
      fieldName = 'foster_mothers_with_young_children'
    } else if (/women.*18/i.test(rowLabel) || /women.*plus/i.test(rowLabel)) {
      fieldName = 'women_18_plus'
    } else if (/single.*mother.*hoh/i.test(rowLabel) || /single.*mother.*head/i.test(rowLabel)) {
      fieldName = 'single_mother_head_of_household'
    } else if (/single.*father.*hoh/i.test(rowLabel) || /single.*father.*head/i.test(rowLabel)) {
      fieldName = 'single_father_head_of_household'
    }

    // DEBUG: Log if row didn't match any pattern
    if (!fieldName) {
      console.log(`❌ Row "${rowLabel}" did NOT match any pattern`)
    }

    if (fieldName) {
      // Extract values for each month
      Object.keys(monthData).forEach(monthStr => {
        const month = parseInt(monthStr)
        const indices = monthData[month]

        // Calculate: Carry Over + New - Left = End of Month Total
        // But for "new placements", we use just the "New" column
        let value = 0

        if (indices.carryOverIdx >= 0 && indices.newIdx >= 0) {
          const carryOver = parseNumber(row[indices.carryOverIdx])
          const newCount = parseNumber(row[indices.newIdx])
          const leftCount = indices.leftIdx >= 0 ? parseNumber(row[indices.leftIdx]) : 0

          // For home counts (foster, relative, kinship), use Carry Over + New - Left
          if (fieldName === 'foster_homes' || fieldName === 'relative_homes' ||
              fieldName === 'kinship_homes' || fieldName === 'end_of_month_total') {
            value = carryOver + newCount - leftCount
          } else {
            // For demographic counts (children, adults), use the "Carry Over" column
            // which represents the total count for that month
            value = carryOver
          }
        }

        monthlyMetrics[month][fieldName!] = value
      })
    }

    // Also check for specific outcome rows
    if (/reunification/i.test(rowLabel) && /new/i.test(rowLabel)) {
      Object.keys(monthData).forEach(monthStr => {
        const month = parseInt(monthStr)
        const indices = monthData[month]
        if (indices.newIdx >= 0) {
          monthlyMetrics[month].reunifications = parseNumber(row[indices.newIdx])
        }
      })
    }

    if ((/adoption/i.test(rowLabel) || /guardianship/i.test(rowLabel)) && /new/i.test(rowLabel)) {
      Object.keys(monthData).forEach(monthStr => {
        const month = parseInt(monthStr)
        const indices = monthData[month]
        if (indices.newIdx >= 0) {
          monthlyMetrics[month].adoptions_guardianships = parseNumber(row[indices.newIdx])
        }
      })
    }

    if (/placement.*change/i.test(rowLabel)) {
      Object.keys(monthData).forEach(monthStr => {
        const month = parseInt(monthStr)
        const indices = monthData[month]
        if (indices.newIdx >= 0) {
          monthlyMetrics[month].placement_changes = parseNumber(row[indices.newIdx])
        }
      })
    }
  })

  // Convert to array
  Object.values(monthlyMetrics).forEach(metric => {
    metrics.push(metric)
  })

  if (metrics.length === 0) {
    warnings.push(`Sheet "${sheet.sheetName}": No data extracted`)
  }

  return { metrics, errors, warnings }
}

/**
 * Processes wide format data (months as columns, metrics as rows)
 */
function processWideFormatSheet(sheet: SheetData, year: number): {
  metrics: MonthlyMetricInput[]
  errors: string[]
  warnings: string[]
} {
  const metrics: MonthlyMetricInput[] = []
  const errors: string[] = []
  const warnings: string[] = []

  // Map month column indexes
  const monthColumns: { month: number; columnIndex: number }[] = []

  sheet.headers.forEach((header, index) => {
    const month = parseMonth(header)
    if (month) {
      monthColumns.push({ month, columnIndex: index })
    }
  })

  if (monthColumns.length === 0) {
    errors.push(`Sheet "${sheet.sheetName}": No month columns found`)
    return { metrics, errors, warnings }
  }

  // Initialize metrics for each month
  const monthlyData: Record<number, MonthlyMetricInput> = {}
  monthColumns.forEach(({ month }) => {
    monthlyData[month] = {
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
      single_father_head_of_household: 0
    }
  })

  // Process each row (each row is a different metric)
  sheet.data.forEach((row) => {
    if (!row || row.length === 0) return

    const rowLabel = String(row[0] || '').toLowerCase().trim()
    if (!rowLabel) return

    // DEBUG: Log EVERY row label being processed (WIDE FORMAT)
    console.log(`🔍 [WIDE FORMAT] Processing row label: "${rowLabel}"`)

    // Determine which field this row represents
    type WideFieldName = 'foster_homes' | 'relative_homes' | 'kinship_homes' | 'reunifications' |
                         'placement_changes' | 'adoptions_guardianships' | 'end_of_month_total' |
                         'children_under_5' | 'children_6_to_12' | 'children_13_to_19' |
                         'foster_mothers_with_young_children' | 'women_18_plus' |
                         'single_mother_head_of_household' | 'single_father_head_of_household'
    let fieldName: WideFieldName | null = null

    // Home types - check most specific patterns FIRST
    // Check kinship and relative before foster to avoid false matches
    if (/^kinship/i.test(rowLabel) || /kinship.*home/i.test(rowLabel)) {
      fieldName = 'kinship_homes'
    } else if (/^relative/i.test(rowLabel) || /relative.*home/i.test(rowLabel)) {
      fieldName = 'relative_homes'
    } else if (/^foster$/i.test(rowLabel) || (/foster/i.test(rowLabel) && !/kinship|relative/i.test(rowLabel))) {
      fieldName = 'foster_homes'
    } else if (/reunification/i.test(rowLabel)) {
      fieldName = 'reunifications'
    } else if (/placement.*change/i.test(rowLabel)) {
      fieldName = 'placement_changes'
    } else if (/adoption/i.test(rowLabel) || /guardianship/i.test(rowLabel)) {
      fieldName = 'adoptions_guardianships'
    } else if (/^total$/i.test(rowLabel) || /end.*month/i.test(rowLabel)) {
      fieldName = 'end_of_month_total'
    }
    // Children demographics
    else if (/children.*under.*5/i.test(rowLabel) || /children.*5.*under/i.test(rowLabel)) {
      fieldName = 'children_under_5'
    } else if (/children.*6.*12/i.test(rowLabel) || /children.*6.*to.*12/i.test(rowLabel)) {
      fieldName = 'children_6_to_12'
    } else if (/children.*13.*19/i.test(rowLabel) || /children.*12.*19/i.test(rowLabel)) {
      fieldName = 'children_13_to_19'
    }
    // Adult demographics
    else if (/fm.*child.*under.*5/i.test(rowLabel) || /foster.*mother.*young/i.test(rowLabel)) {
      fieldName = 'foster_mothers_with_young_children'
    } else if (/women.*18/i.test(rowLabel) || /women.*plus/i.test(rowLabel)) {
      fieldName = 'women_18_plus'
    } else if (/single.*mother.*hoh/i.test(rowLabel) || /single.*mother.*head/i.test(rowLabel)) {
      fieldName = 'single_mother_head_of_household'
    } else if (/single.*father.*hoh/i.test(rowLabel) || /single.*father.*head/i.test(rowLabel)) {
      fieldName = 'single_father_head_of_household'
    }

    // DEBUG: Log if row didn't match any pattern
    if (!fieldName) {
      console.log(`❌ [WIDE FORMAT] Row "${rowLabel}" did NOT match any pattern`)
    }

    if (fieldName) {
      // Extract values for each month
      monthColumns.forEach(({ month, columnIndex }) => {
        const value = parseNumber(row[columnIndex])
        monthlyData[month][fieldName!] = value
      })
    }
  })

  // Convert to array
  Object.values(monthlyData).forEach(metric => {
    metrics.push(metric)
  })

  if (metrics.length === 0) {
    warnings.push(`Sheet "${sheet.sheetName}": No data extracted`)
  }

  return { metrics, errors, warnings }
}

/**
 * Processes sheet data and converts it to MonthlyMetricInput format
 */
function processSheetToMetrics(sheet: SheetData, providedYear?: number): {
  metrics: MonthlyMetricInput[]
  errors: string[]
  warnings: string[]
} {
  const metrics: MonthlyMetricInput[] = []
  const errors: string[] = []
  const warnings: string[] = []

  // Use provided year, or try to detect from sheet name, or use current year
  let year = providedYear || new Date().getFullYear()
  if (!providedYear) {
    const yearMatch = sheet.sheetName.match(/20\d{2}/)
    if (yearMatch) {
      year = parseInt(yearMatch[0])
    }
  }

  // Check if this has carry-over structure (Carry Over, New, Left)
  if (hasComplexMonthStructure(sheet.headers)) {
    return processCarryOverSheet(sheet, year)
  }

  // Check if this is wide format (months as columns)
  if (isWideFormat(sheet.headers)) {
    warnings.push(`Sheet "${sheet.sheetName}": Detected wide format (months as columns). Using year: ${year}`)
    return processWideFormatSheet(sheet, year)
  }

  // Original tall format processing
  // Detect column mapping
  const mapping = detectColumnMapping(sheet.headers)

  // Validate required fields
  if (mapping.year === undefined) {
    errors.push(`Sheet "${sheet.sheetName}": Could not find "year" column. Found headers: ${sheet.headers.join(', ')}`)
  }
  if (mapping.month === undefined) {
    errors.push(`Sheet "${sheet.sheetName}": Could not find "month" column. Found headers: ${sheet.headers.join(', ')}`)
  }

  if (errors.length > 0) {
    return { metrics, errors, warnings }
  }

  // Process each row
  sheet.data.forEach((row, rowIndex) => {
    // Skip empty rows
    if (!row || row.every(cell => !cell)) return

    try {
      const year = parseNumber(row[mapping.year!])
      const monthValue = row[mapping.month!]
      const month = parseMonth(monthValue)

      if (!year || year < 2000 || year > 2100) {
        warnings.push(`Sheet "${sheet.sheetName}", Row ${rowIndex + 2}: Invalid year "${year}"`)
        return
      }

      if (!month) {
        warnings.push(`Sheet "${sheet.sheetName}", Row ${rowIndex + 2}: Invalid month "${monthValue}"`)
        return
      }

      const metric: MonthlyMetricInput = {
        year,
        month,
        foster_homes: mapping.foster_homes !== undefined ? parseNumber(row[mapping.foster_homes]) : 0,
        relative_homes: mapping.relative_homes !== undefined ? parseNumber(row[mapping.relative_homes]) : 0,
        kinship_homes: mapping.kinship_homes !== undefined ? parseNumber(row[mapping.kinship_homes]) : 0,
        reunifications: mapping.reunifications !== undefined ? parseNumber(row[mapping.reunifications]) : 0,
        placement_changes: mapping.placement_changes !== undefined ? parseNumber(row[mapping.placement_changes]) : 0,
        adoptions_guardianships: mapping.adoptions_guardianships !== undefined ? parseNumber(row[mapping.adoptions_guardianships]) : 0,
        end_of_month_total: mapping.end_of_month_total !== undefined ? parseNumber(row[mapping.end_of_month_total]) : 0
      }

      metrics.push(metric)
    } catch (error) {
      errors.push(`Sheet "${sheet.sheetName}", Row ${rowIndex + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  })

  return { metrics, errors, warnings }
}

/**
 * Main import function - reads Excel file and converts to database format
 */
export async function importExcelFile(file: File, year?: number): Promise<ImportResult> {
  try {
    // Read all sheets from Excel file
    const sheets = await readExcelFile(file)

    if (sheets.length === 0) {
      return {
        success: false,
        data: [],
        errors: ['No sheets found in the Excel file'],
        warnings: [],
        sheetsProcessed: []
      }
    }

    // Process all sheets and combine results
    const allMetrics: MonthlyMetricInput[] = []
    const allErrors: string[] = []
    const allWarnings: string[] = []
    const sheetsProcessed: string[] = []

    // Process sheets in REVERSE order so later sheets (Sheet2) overwrite earlier sheets (Sheet1)
    // This ensures the detailed breakdown (Foster/Kinship/Relative) takes precedence over summary totals
    for (const sheet of [...sheets].reverse()) {
      const { metrics, errors, warnings } = processSheetToMetrics(sheet, year)

      allMetrics.push(...metrics)
      allErrors.push(...errors)
      allWarnings.push(...warnings)

      if (metrics.length > 0) {
        sheetsProcessed.push(sheet.sheetName)
      }
    }

    // Merge metrics by year/month - intelligently combine data from both sheets
    const metricsMap = new Map<string, MonthlyMetricInput>()
    allMetrics.forEach(m => {
      const key = `${m.year}-${m.month}`
      const existing = metricsMap.get(key)

      if (existing) {
        // Check if new data has a full breakdown (foster + relative + kinship)
        const hasNewBreakdown = m.relative_homes > 0 || m.kinship_homes > 0
        const hasExistingBreakdown = existing.relative_homes > 0 || existing.kinship_homes > 0

        // If new data has breakdown, use it entirely for home types
        // If existing has breakdown, keep it
        // Otherwise, merge intelligently
        if (hasNewBreakdown && !hasExistingBreakdown) {
          // New data has breakdown, existing doesn't - use new data for home types
          metricsMap.set(key, {
            ...existing,
            foster_homes: m.foster_homes,
            relative_homes: m.relative_homes,
            kinship_homes: m.kinship_homes,
            // Merge other fields intelligently
            children_under_5: m.children_under_5 > 0 ? m.children_under_5 : existing.children_under_5,
            children_6_to_12: m.children_6_to_12 > 0 ? m.children_6_to_12 : existing.children_6_to_12,
            children_13_to_19: m.children_13_to_19 > 0 ? m.children_13_to_19 : existing.children_13_to_19,
            foster_mothers_with_young_children: m.foster_mothers_with_young_children > 0 ? m.foster_mothers_with_young_children : existing.foster_mothers_with_young_children,
            women_18_plus: m.women_18_plus > 0 ? m.women_18_plus : existing.women_18_plus,
            single_mother_head_of_household: m.single_mother_head_of_household > 0 ? m.single_mother_head_of_household : existing.single_mother_head_of_household,
            single_father_head_of_household: m.single_father_head_of_household > 0 ? m.single_father_head_of_household : existing.single_father_head_of_household,
            reunifications: m.reunifications > 0 ? m.reunifications : existing.reunifications,
            placement_changes: m.placement_changes > 0 ? m.placement_changes : existing.placement_changes,
            adoptions_guardianships: m.adoptions_guardianships > 0 ? m.adoptions_guardianships : existing.adoptions_guardianships,
            end_of_month_total: m.end_of_month_total > 0 ? m.end_of_month_total : existing.end_of_month_total,
          })
        } else {
          // Standard merge: prefer non-zero values from new data
          metricsMap.set(key, {
            ...existing,
            foster_homes: m.foster_homes > 0 ? m.foster_homes : existing.foster_homes,
            relative_homes: m.relative_homes > 0 ? m.relative_homes : existing.relative_homes,
            kinship_homes: m.kinship_homes > 0 ? m.kinship_homes : existing.kinship_homes,
            children_under_5: m.children_under_5 > 0 ? m.children_under_5 : existing.children_under_5,
            children_6_to_12: m.children_6_to_12 > 0 ? m.children_6_to_12 : existing.children_6_to_12,
            children_13_to_19: m.children_13_to_19 > 0 ? m.children_13_to_19 : existing.children_13_to_19,
            foster_mothers_with_young_children: m.foster_mothers_with_young_children > 0 ? m.foster_mothers_with_young_children : existing.foster_mothers_with_young_children,
            women_18_plus: m.women_18_plus > 0 ? m.women_18_plus : existing.women_18_plus,
            single_mother_head_of_household: m.single_mother_head_of_household > 0 ? m.single_mother_head_of_household : existing.single_mother_head_of_household,
            single_father_head_of_household: m.single_father_head_of_household > 0 ? m.single_father_head_of_household : existing.single_father_head_of_household,
            reunifications: m.reunifications > 0 ? m.reunifications : existing.reunifications,
            placement_changes: m.placement_changes > 0 ? m.placement_changes : existing.placement_changes,
            adoptions_guardianships: m.adoptions_guardianships > 0 ? m.adoptions_guardianships : existing.adoptions_guardianships,
            end_of_month_total: m.end_of_month_total > 0 ? m.end_of_month_total : existing.end_of_month_total,
          })
        }
      } else {
        metricsMap.set(key, m)
      }
    })

    const uniqueMetrics = Array.from(metricsMap.values())

    return {
      success: allErrors.length === 0 && uniqueMetrics.length > 0,
      data: uniqueMetrics,
      errors: allErrors,
      warnings: allWarnings,
      sheetsProcessed
    }
  } catch (error) {
    return {
      success: false,
      data: [],
      errors: [error instanceof Error ? error.message : 'Unknown error occurred'],
      warnings: [],
      sheetsProcessed: []
    }
  }
}
