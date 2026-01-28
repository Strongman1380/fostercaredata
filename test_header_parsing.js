import * as XLSX from 'xlsx'
import fs from 'fs'

const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)
const workbook = XLSX.read(buffer, { type: 'buffer' })

const worksheet = workbook.Sheets['Sheet2']
const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
const headers = jsonData[0]?.map(h => String(h || '').trim()) || []

console.log('=== All Headers ===')
headers.forEach((h, i) => {
  console.log(i + ':', h)
})

// Find January columns more carefully
console.log('\n=== Finding January Columns ===')
headers.forEach((header, index) => {
  const headerLower = header.toLowerCase().trim()
  if (headerLower.includes('january')) {
    console.log(index + ':', header, '-> Type:', 
      headerLower.includes('carry') ? 'CARRY_OVER' :
      headerLower.includes('new') ? 'NEW' :
      headerLower.includes('left') ? 'LEFT' : 'UNKNOWN')
  }
})

// Check nearby columns for January
console.log('\n=== Columns 1-6 (should be January group) ===')
for (let i = 1; i <= 6; i++) {
  console.log(i + ':', headers[i])
}
