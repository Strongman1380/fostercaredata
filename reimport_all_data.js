import { createClient } from '@supabase/supabase-js'
import * as XLSX from 'xlsx'
import fs from 'fs'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

function parseNumber(value) {
  if (typeof value === 'number') return Math.round(value)
  if (!value) return 0
  const str = String(value).trim().replace(/,/g, '')
  const num = parseFloat(str)
  return isNaN(num) ? 0 : Math.round(num)
}

function parseMonth(value) {
  const monthStr = String(value).toLowerCase().trim()
  const months = {
    'january': 1, 'february': 2, 'march': 3, 'april': 4, 'may': 5, 'june': 6,
    'july': 7, 'august': 8, 'september': 9, 'october': 10, 'november': 11, 'december': 12
  }
  return months[monthStr] || null
}

console.log('=== Re-importing All Data Correctly ===\n')

const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)
const workbook = XLSX.read(buffer, { type: 'buffer' })

const year = 2025
const allMetrics = {}

// Initialize all 12 months
for (let month = 1; month <= 12; month++) {
  allMetrics[month] = {
    year, month,
    foster_homes: 0, relative_homes: 0, kinship_homes: 0,
    reunifications: 0, placement_changes: 0, adoptions_guardianships: 0, end_of_month_total: 0,
    children_under_5: 0, children_6_to_12: 0, children_13_to_19: 0,
    foster_mothers_with_young_children: 0, women_18_plus: 0,
    single_mother_head_of_household: 0, single_father_head_of_household: 0
  }
}

// === SHEET 1: Home Counts (Wide Format) ===
console.log('Processing Sheet1 (Home Counts)...')
const sheet1 = workbook.Sheets['Sheet1']
const data1 = XLSX.utils.sheet_to_json(sheet1, { header: 1 })
const headers1 = data1[0]?.map(h => String(h || '').trim()) || []
const rows1 = data1.slice(1)

const monthColumns1 = []
headers1.forEach((header, index) => {
  const month = parseMonth(header)
  if (month) monthColumns1.push({ month, columnIndex: index })
})

rows1.forEach((row) => {
  if (!row || row.length === 0) return
  const rowLabel = String(row[0] || '').toLowerCase().trim()
  if (!rowLabel) return
  
  let fieldName = null
  if (/^foster$/i.test(rowLabel)) fieldName = 'foster_homes'
  else if (/^relative/i.test(rowLabel)) fieldName = 'relative_homes'
  else if (/^kinship/i.test(rowLabel)) fieldName = 'kinship_homes'
  else if (/^total$/i.test(rowLabel)) fieldName = 'end_of_month_total'
  else if (/reunification/i.test(rowLabel)) fieldName = 'reunifications'
  
  if (fieldName) {
    monthColumns1.forEach(({ month, columnIndex }) => {
      const value = parseNumber(row[columnIndex])
      allMetrics[month][fieldName] = value
    })
  }
})

console.log('Sheet1 processed. Sample January:', 
  'Foster=' + allMetrics[1].foster_homes,
  'Relative=' + allMetrics[1].relative_homes,
  'Kinship=' + allMetrics[1].kinship_homes)

// === SHEET 2: Demographics (Carry-Over Format) ===
console.log('\nProcessing Sheet2 (Demographics)...')
const sheet2 = workbook.Sheets['Sheet2']
const data2 = XLSX.utils.sheet_to_json(sheet2, { header: 1 })
const headers2 = data2[0]?.map(h => String(h || '').trim()) || []
const rows2 = data2.slice(1)

const monthNames = ['january', 'february', 'march', 'april', 'may', 'june',
                    'july', 'august', 'september', 'october', 'november', 'december']
const monthData2 = {}

headers2.forEach((header, index) => {
  const headerLower = header.toLowerCase().trim()
  for (let i = 0; i < monthNames.length; i++) {
    const monthName = monthNames[i]
    if (headerLower.includes(monthName) && (headerLower.includes('carry') || headerLower.includes('over'))) {
      const monthNum = i + 1
      if (!monthData2[monthNum]) {
        monthData2[monthNum] = { carryOverIdx: -1, newIdx: -1, leftIdx: -1 }
      }
      monthData2[monthNum].carryOverIdx = index
      if (index + 1 < headers2.length) monthData2[monthNum].newIdx = index + 1
      if (index + 2 < headers2.length) monthData2[monthNum].leftIdx = index + 2
      break
    }
  }
})

rows2.forEach((row) => {
  if (!row || row.length === 0) return
  const rowLabel = String(row[0] || '').toLowerCase().trim()
  if (!rowLabel) return
  
  let fieldName = null
  if (/children.*under.*5/i.test(rowLabel)) fieldName = 'children_under_5'
  else if (/children.*6.*12/i.test(rowLabel)) fieldName = 'children_6_to_12'
  else if (/children.*12.*19/i.test(rowLabel) || /children.*13.*19/i.test(rowLabel)) fieldName = 'children_13_to_19'
  else if (/fm.*child.*under.*5/i.test(rowLabel)) fieldName = 'foster_mothers_with_young_children'
  else if (/women.*18/i.test(rowLabel) || /women.*plus/i.test(rowLabel)) fieldName = 'women_18_plus'
  else if (/single.*mother.*hoh/i.test(rowLabel)) fieldName = 'single_mother_head_of_household'
  else if (/single.*father.*hoh/i.test(rowLabel)) fieldName = 'single_father_head_of_household'
  
  if (fieldName) {
    Object.keys(monthData2).forEach(monthStr => {
      const month = parseInt(monthStr)
      const indices = monthData2[month]
      if (indices.carryOverIdx >= 0 && indices.newIdx >= 0) {
        const carryOver = parseNumber(row[indices.carryOverIdx])
        const newCount = parseNumber(row[indices.newIdx])
        const leftCount = indices.leftIdx >= 0 ? parseNumber(row[indices.leftIdx]) : 0
        const value = carryOver + newCount - leftCount
        allMetrics[month][fieldName] = value
      }
    })
  }
})

console.log('Sheet2 processed. Sample January:',
  'Children<5=' + allMetrics[1].children_under_5,
  'Children6-12=' + allMetrics[1].children_6_to_12,
  'Children13-19=' + allMetrics[1].children_13_to_19)

// Delete existing 2025 data
console.log('\nDeleting old 2025 data...')
await supabase.from('monthly_metrics').delete().eq('year', 2025)

// Import all months
console.log('\nImporting corrected data...')
for (const month of Object.keys(allMetrics)) {
  const metric = allMetrics[month]
  const { error } = await supabase
    .from('monthly_metrics')
    .upsert(metric, { onConflict: 'year,month' })
  
  if (error) {
    console.error('Error importing month ' + month + ':', error.message)
  } else {
    console.log('Imported ' + year + '-' + month + ': Foster=' + metric.foster_homes + 
      ', Relative=' + metric.relative_homes + ', Kinship=' + metric.kinship_homes +
      ', Children<5=' + metric.children_under_5)
  }
}

console.log('\n=== Import Complete! ===')
