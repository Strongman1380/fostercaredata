import * as XLSX from 'xlsx'
import fs from 'fs'

const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)
const workbook = XLSX.read(buffer, { type: 'buffer' })

// Test Sheet1 processing
const worksheet = workbook.Sheets['Sheet1']
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

console.log('=== Sheet1 Processing ===')
console.log('Total rows:', jsonData.length)
console.log('\nRow 0 (headers):', jsonData[0])
console.log('\nRow 1:', jsonData[1])
console.log('\nRow 2 (Foster):', jsonData[2])
console.log('\nRow 3 (Relative):', jsonData[3])
console.log('\nRow 4 (Kinship):', jsonData[4])
console.log('\nRow 6 (Total):', jsonData[6])

// Process headers
const headers = jsonData[0]?.map(h => String(h || '').trim()) || []
console.log('\n=== Processed Headers ===')
headers.forEach((h, i) => {
  console.log(`Header[${i}]: "${h}"`)
})

// Test month parsing
const monthNames = ['january', 'february', 'march', 'april', 'may', 'june',
                    'july', 'august', 'september', 'october', 'november', 'december']

const monthColumns = []
headers.forEach((header, index) => {
  const headerLower = header.toLowerCase().trim()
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
  
  const month = months[headerLower]
  if (month) {
    monthColumns.push({ month, columnIndex: index })
    console.log(`Found month: ${header} (${month}) at index ${index}`)
  }
})

console.log('\n=== Month Columns Detected ===')
console.log(monthColumns)

// Test data extraction for Foster row
const fosterRow = jsonData[2]
console.log('\n=== Foster Row Data Extraction ===')
console.log('Row label:', fosterRow[0])
monthColumns.forEach(({ month, columnIndex }) => {
  const value = fosterRow[columnIndex]
  console.log(`Month ${month}: value at index ${columnIndex} = ${value}`)
})
