import * as XLSX from 'xlsx'
import fs from 'fs'

const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)
const workbook = XLSX.read(buffer, { type: 'buffer' })

// Simulate the readExcelFile function
const sheetsData = []
workbook.SheetNames.forEach((sheetName) => {
  const worksheet = workbook.Sheets[sheetName]
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
  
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

console.log('=== Sheets Found ===')
sheetsData.forEach(sheet => {
  console.log(`Sheet: ${sheet.sheetName}`)
  console.log(`  Headers (first 5):`, sheet.headers.slice(0, 5))
  console.log(`  Data rows:`, sheet.data.length)
})

// Simulate processWideFormatSheet for Sheet1
const sheet1 = sheetsData[0]
console.log('\n=== Processing Sheet1 (Wide Format) ===')
console.log('Headers:', sheet1.headers)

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

// Map month columns
const monthColumns = []
sheet1.headers.forEach((header, index) => {
  const month = parseMonth(header)
  if (month) {
    monthColumns.push({ month, columnIndex: index })
  }
})

console.log('Month columns:', monthColumns)

// Initialize metrics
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

// Process each row
sheet1.data.forEach((row, rowIndex) => {
  if (!row || row.length === 0) return
  
  const rowLabel = String(row[0] || '').toLowerCase().trim()
  if (!rowLabel) return
  
  console.log(`\nRow ${rowIndex}: label="${rowLabel}", data:`, row)
  
  // Determine field name
  let fieldName = null
  
  if (/foster.*home/i.test(rowLabel) || /^foster/i.test(rowLabel)) {
    fieldName = 'foster_homes'
  } else if (/relative.*home/i.test(rowLabel) || /^relative/i.test(rowLabel)) {
    fieldName = 'relative_homes'
  } else if (/kinship.*home/i.test(rowLabel) || /^kinship/i.test(rowLabel)) {
    fieldName = 'kinship_homes'
  } else if (/reunification/i.test(rowLabel)) {
    fieldName = 'reunifications'
  } else if (/total/i.test(rowLabel) || /end.*month/i.test(rowLabel)) {
    fieldName = 'end_of_month_total'
  }
  
  console.log(`  Matched field: ${fieldName}`)
  
  if (fieldName) {
    monthColumns.forEach(({ month, columnIndex }) => {
      const value = parseNumber(row[columnIndex])
      monthlyData[month][fieldName] = value
      console.log(`    Month ${month} (col ${columnIndex}): row[${columnIndex}] = ${row[columnIndex]} => parsed: ${value}`)
    })
  }
})

console.log('\n=== Final Monthly Data ===')
Object.values(monthlyData).forEach(metric => {
  console.log(`${metric.year}-${metric.month}: Foster=${metric.foster_homes}, Relative=${metric.relative_homes}, Kinship=${metric.kinship_homes}, Total=${metric.end_of_month_total}`)
})
