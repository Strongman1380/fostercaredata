/**
 * Creates an Excel file with 2025 monthly data
 * Run with: node create_2025_excel.js
 */

const XLSX = require('xlsx');

// Create data in the format the import system expects
// Using "wide format" with metrics as rows and months as columns
const data = [
  // Row headers followed by monthly values (Jan-Dec)
  ['Metric', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],

  // Children demographics
  ['Children Under 5', 7, 5, 7, 7, 8, 5, 6, 3, 2, 3, 5, 5],
  ['Children 6 to 12', 4, 3, 3, 4, 7, 9, 10, 8, 7, 9, 9, 9],
  ['Children 13 to 19', 10, 10, 10, 10, 10, 9, 8, 7, 4, 5, 6, 6],

  // Home placements
  ['Foster', 13, 14, 15, 22, 19, 10, 12, 0, 0, 0, 0, 0],
  ['Relative', 5, 3, 3, 3, 7, 10, 10, 0, 0, 0, 0, 0],
  ['Kinship', 3, 4, 3, 3, 2, 2, 2, 0, 0, 0, 0, 0],

  // Outcomes
  ['Reunification', 3, 0, 0, 3, 1, 0, 2, 0, 0, 0, 0, 0],
  ['Adoption/Guardianship', 0, 0, 0, 0, 0, 1, 3, 0, 0, 0, 0, 0],
  ['Placement Change', 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0],

  // End of month total
  ['Total', 18, 21, 21, 25, 23, 21, 19, 0, 0, 0, 0, 0],

  // Adult demographics
  ['FM Child under 5', 5, 5, 5, 6, 7, 5, 5, 4, 3, 0, 0, 0],
  ['Women 18 plus', 10, 9, 10, 11, 12, 12, 13, 13, 13, 14, 0, 0],
  ['Single Mother HOH', 4, 3, 3, 3, 3, 3, 4, 3, 3, 3, 0, 0],
  ['Single Father HOH', 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
  ['Below Poverty Level', 6, 5, 5, 5, 5, 4, 3, 3, 4, 4, 0, 0],

  // Service areas
  ['ESA', 2, 3, 3, 4, 4, 0, 0, 0, 0, 0, 0, 0],
  ['SESA', 7, 5, 5, 5, 5, 5, 5, 0, 0, 0, 0, 0],
  ['WSA', 4, 4, 4, 4, 4, 3, 1, 0, 0, 0, 0, 0],
  ['NSA', 3, 4, 3, 10, 10, 11, 11, 0, 0, 0, 0, 0],
  ['CSA', 4, 4, 5, 5, 5, 5, 7, 0, 0, 0, 0, 0],
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.aoa_to_sheet(data);

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, '2025 Data');

// Write to file
const filename = '2025_Monthly_Data.xlsx';
XLSX.writeFile(wb, filename);

console.log('✅ Excel file created successfully!');
console.log(`📁 File: ${filename}`);
console.log('\n📖 Instructions:');
console.log('1. Open your Foster Care Data app');
console.log('2. Go to the "Import" tab');
console.log('3. Select year: 2025');
console.log('4. Upload this Excel file');
console.log('5. Click "Import to Database"');
console.log('\n🎉 Done!');
