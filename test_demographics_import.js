import * as XLSX from 'xlsx'
import fs from 'fs'

const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)
const workbook = XLSX.read(buffer, { type: 'buffer' })

// Parse numbers
function parseNumber(value) {
  if (typeof value === 'number') return Math.round(value)
  if (!value) return 0
  const str = String(value).trim().replace(/,/g, '')
  const num = parseFloat(str)
  return isNaN(num) ? 0 : Math.round(num)
}

console.log('=== Testing Sheet2 (Carry-Over Format) ===\n')

const worksheet = workbook.Sheets['Sheet2']
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

const headers = jsonData[0]?.map(h => String(h || '').trim()) || []
console.log('Headers sample:', headers.slice(0, 10))

// Find month data structure
const monthNames = ['january', 'february', 'march', 'april', 'may', 'june',
                    'july', 'august', 'september', 'october', 'november', 'december']
const monthData = {}

headers.forEach((header, index) => {
  const headerLower = header.toLowerCase().trim()
  for (let i = 0; i < monthNames.length; i++) {
    const monthName = monthNames[i]
    if (headerLower.includes(monthName)) {
      const monthNum = i + 1
      if (!monthData[monthNum]) {
        monthData[monthNum] = { carryOverIdx: -1, newIdx: -1, leftIdx: -1 }
      }
      if (headerLower.includes('carry') || headerLower.includes('over')) {
        monthData[monthNum].carryOverIdx = index
      } else if (headerLower.includes('new')) {
        monthData[monthNum].newIdx = index
      } else if (headerLower.includes('left')) {
        monthData[monthNum].leftIdx = index
      }
      break
    }
  }
})

console.log('\nMonth structure found:', Object.keys(monthData).length, 'months')
console.log('January indices:', monthData[1])

// Initialize metrics
const year = 2025
const monthlyMetrics = {}
Object.keys(monthData).forEach(monthStr => {
  const month = parseInt(monthStr)
  monthlyMetrics[month] = {
    year,
    month,
    foster_homes: 0,
    children_under_5: 0,
    children_6_to_12: 0,
    children_13_to_19: 0,
    foster_mothers_with_young_children: 0,
    women_18_plus: 0,
    single_mother_head_of_household: 0,
    single_father_head_of_household: 0
  }
})

// Process rows
const dataRows = jsonData.slice(1)
console.log('\nProcessing', dataRows.length, 'rows...\n')

dataRows.forEach((row, rowIdx) => {
  if (!row || row.length === 0) return
  
  const rowLabel = String(row[0] || '').toLowerCase().trim()
  if (!rowLabel) return
  
  let fieldName = null
  
  if (/children.*under.*5/i.test(rowLabel)) {
    fieldName = 'children_under_5'
  } else if (/children.*6.*12/i.test(rowLabel)) {
    fieldName = 'children_6_to_12'
  } else if (/children.*12.*19/i.test(rowLabel) || /children.*13.*19/i.test(rowLabel)) {
    fieldName = 'children_13_to_19'
  } else if (/fm.*child.*under.*5/i.test(rowLabel)) {
    fieldName = 'foster_mothers_with_young_children'
  } else if (/women.*18/i.test(rowLabel) || /women.*plus/i.test(rowLabel)) {
    fieldName = 'women_18_plus'
  } else if (/single.*mother.*hoh/i.test(rowLabel) || /single.*mother.*head/i.test(rowLabel)) {
    fieldName = 'single_mother_head_of_household'
  } else if (/single.*father.*hoh/i.test(rowLabel) || /single.*father.*head/i.test(rowLabel)) {
    fieldName = 'single_father_head_of_household'
  }
  
  if (fieldName) {
    console.log('Row', rowIdx+2, ':', rowLabel, '->', fieldName)
    
    // Extract January data as example
    const month = 1
    const indices = monthData[month]
    if (indices.carryOverIdx >= 0 && indices.newIdx >= 0) {
      const carryOver = parseNumber(row[indices.carryOverIdx])
      const newCount = parseNumber(row[indices.newIdx])
      const leftCount = indices.leftIdx >= 0 ? parseNumber(row[indices.leftIdx]) : 0
      const value = carryOver + newCount - leftCount
      
      monthlyMetrics[month][fieldName] = value
      console.log('  January: CarryOver=', carryOver, 'New=', newCount, 'Left=', leftCount, 'Total=', value)
    }
  }
})

console.log('\n=== January 2025 Metrics ===')
console.log(monthlyMetrics[1])
