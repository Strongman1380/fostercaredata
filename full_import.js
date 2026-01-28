import { createClient } from '@supabase/supabase-js'
import * as XLSX from 'xlsx'
import fs from 'fs'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

// Parse numbers
function parseNumber(value) {
  if (typeof value === 'number') return Math.round(value)
  if (!value) return 0
  const str = String(value).trim().replace(/,/g, '')
  const num = parseFloat(str)
  return isNaN(num) ? 0 : Math.round(num)
}

// Parse month
function parseMonth(value) {
  const monthStr = String(value).toLowerCase().trim()
  const months = {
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

console.log('Reading Excel file...')
const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)
const workbook = XLSX.read(buffer, { type: 'buffer' })

const worksheet = workbook.Sheets['Sheet1']
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

const headers = jsonData[0]?.map(h => String(h || '').trim()) || []
const dataRows = jsonData.slice(1)

// Find month columns
const monthColumns = []
headers.forEach((header, index) => {
  const month = parseMonth(header)
  if (month) {
    monthColumns.push({ month, columnIndex: index })
  }
})

// Initialize monthly data
const year = 2025
const monthlyData = {}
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
    end_of_month_total: 0
  }
})

// Process rows
dataRows.forEach((row) => {
  if (!row || row.length === 0) return
  
  const rowLabel = String(row[0] || '').toLowerCase().trim()
  if (!rowLabel) return
  
  let fieldName = null
  
  if (/foster.*home/i.test(rowLabel) || /^foster/i.test(rowLabel)) {
    fieldName = 'foster_homes'
  } else if (/relative.*home/i.test(rowLabel) || /^relative/i.test(rowLabel)) {
    fieldName = 'relative_homes'
  } else if (/kinship.*home/i.test(rowLabel) || /^kinship/i.test(rowLabel)) {
    fieldName = 'kinship_homes'
  } else if (/reunification/i.test(rowLabel)) {
    fieldName = 'reunifications'
  } else if (/placement.*change/i.test(rowLabel)) {
    fieldName = 'placement_changes'
  } else if (/adoption/i.test(rowLabel) || /guardianship/i.test(rowLabel)) {
    fieldName = 'adoptions_guardianships'
  } else if (/total/i.test(rowLabel) || /end.*month/i.test(rowLabel)) {
    fieldName = 'end_of_month_total'
  }
  
  if (fieldName) {
    monthColumns.forEach(({ month, columnIndex }) => {
      const value = parseNumber(row[columnIndex])
      monthlyData[month][fieldName] = value
    })
  }
})

// Delete existing 2025 data
console.log('Deleting existing 2025 data...')
await supabase.from('monthly_metrics').delete().eq('year', 2025)

// Import all months
console.log('Importing 2025 data...')
const metrics = Object.values(monthlyData)
let successCount = 0
let errorCount = 0

for (const metric of metrics) {
  const { data, error } = await supabase
    .from('monthly_metrics')
    .upsert(metric, { onConflict: 'year,month' })
    .select()
  
  if (error) {
    console.error('Error importing month '+metric.month+':', error)
    errorCount++
  } else {
    console.log('Imported '+metric.year+'-'+metric.month+': Foster='+metric.foster_homes+', Relative='+metric.relative_homes+', Kinship='+metric.kinship_homes+', Total='+metric.end_of_month_total)
    successCount++
  }
}

console.log('\n=== Import Summary ===')
console.log('Success: '+successCount)
console.log('Errors: '+errorCount)

// Verify
console.log('\n=== Verification ===')
const { data: verifyData } = await supabase
  .from('monthly_metrics')
  .select('*')
  .eq('year', 2025)
  .order('month')

verifyData?.forEach(r => {
  console.log('Month '+r.month+': Foster='+r.foster_homes+', Relative='+r.relative_homes+', Kinship='+r.kinship_homes+', Total='+r.end_of_month_total)
})
