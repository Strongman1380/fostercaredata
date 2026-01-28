import * as XLSX from 'xlsx'
import fs from 'fs'

const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)
const workbook = XLSX.read(buffer, { type: 'buffer' })

function parseNumber(value) {
  if (typeof value === 'number') return Math.round(value)
  if (!value) return 0
  const str = String(value).trim().replace(/,/g, '')
  const num = parseFloat(str)
  return isNaN(num) ? 0 : Math.round(num)
}

const worksheet = workbook.Sheets['Sheet2']
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
const headers = jsonData[0]?.map(h => String(h || '').trim()) || []

// FIXED parsing logic
const monthNames = ['january', 'february', 'march', 'april', 'may', 'june',
                    'july', 'august', 'september', 'october', 'november', 'december']
const monthData = {}

headers.forEach((header, index) => {
  const headerLower = header.toLowerCase().trim()
  
  for (let i = 0; i < monthNames.length; i++) {
    const monthName = monthNames[i]
    if (headerLower.includes(monthName) && (headerLower.includes('carry') || headerLower.includes('over'))) {
      const monthNum = i + 1
      
      if (!monthData[monthNum]) {
        monthData[monthNum] = { carryOverIdx: -1, newIdx: -1, leftIdx: -1 }
      }
      
      // Found "Month Carry Over" - next two columns should be "New" and "Left"
      monthData[monthNum].carryOverIdx = index
      if (index + 1 < headers.length) {
        monthData[monthNum].newIdx = index + 1
      }
      if (index + 2 < headers.length) {
        monthData[monthNum].leftIdx = index + 2
      }
      break
    }
  }
})

console.log('=== Fixed Month Structure ===')
console.log('January:', monthData[1])
console.log('February:', monthData[2])

// Test extraction
const year = 2025
const monthlyMetrics = {}
Object.keys(monthData).forEach(monthStr => {
  const month = parseInt(monthStr)
  monthlyMetrics[month] = {
    year, month,
    children_under_5: 0,
    children_6_to_12: 0,
    children_13_to_19: 0,
    foster_mothers_with_young_children: 0,
    women_18_plus: 0,
    single_mother_head_of_household: 0,
    single_father_head_of_household: 0
  }
})

const dataRows = jsonData.slice(1)
dataRows.forEach((row) => {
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
    Object.keys(monthData).forEach(monthStr => {
      const month = parseInt(monthStr)
      const indices = monthData[month]
      
      if (indices.carryOverIdx >= 0 && indices.newIdx >= 0) {
        const carryOver = parseNumber(row[indices.carryOverIdx])
        const newCount = parseNumber(row[indices.newIdx])
        const leftCount = indices.leftIdx >= 0 ? parseNumber(row[indices.leftIdx]) : 0
        const value = carryOver + newCount - leftCount
        
        monthlyMetrics[month][fieldName] = value
      }
    })
  }
})

console.log('\n=== January 2025 Demographics ===')
console.log(monthlyMetrics[1])

console.log('\n=== July 2025 Demographics ===')
console.log(monthlyMetrics[7])
