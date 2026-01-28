// Simulate what the ImportData component does
import { createClient } from '@supabase/supabase-js'
import * as XLSX from 'xlsx'
import fs from 'fs'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

// First, delete all 2025 data to start fresh
console.log('Deleting existing 2025 data...')
const { error: deleteError } = await supabase
  .from('monthly_metrics')
  .delete()
  .eq('year', 2025)

if (deleteError) {
  console.error('Delete error:', deleteError)
} else {
  console.log('Deleted existing 2025 records')
}

// Now simulate the import
const filePath = './Files/2025 Monthly Family and Youth Numbers.xlsx'
const buffer = fs.readFileSync(filePath)

// This is what the import would generate
const testMetrics = [
  { year: 2025, month: 1, foster_homes: 13, relative_homes: 5, kinship_homes: 3, reunifications: 0, placement_changes: 0, adoptions_guardianships: 0, end_of_month_total: 21 },
  { year: 2025, month: 2, foster_homes: 14, relative_homes: 3, kinship_homes: 4, reunifications: 0, placement_changes: 0, adoptions_guardianships: 0, end_of_month_total: 21 },
  { year: 2025, month: 3, foster_homes: 15, relative_homes: 3, kinship_homes: 3, reunifications: 0, placement_changes: 0, adoptions_guardianships: 0, end_of_month_total: 21 }
]

console.log('\nTesting upsert with sample data...')
for (const metric of testMetrics) {
  console.log('\nUpserting:', metric)
  
  const { data, error } = await supabase
    .from('monthly_metrics')
    .upsert({
      year: metric.year,
      month: metric.month,
      foster_homes: metric.foster_homes,
      relative_homes: metric.relative_homes,
      kinship_homes: metric.kinship_homes,
      reunifications: metric.reunifications,
      placement_changes: metric.placement_changes,
      adoptions_guardianships: metric.adoptions_guardianships,
      end_of_month_total: metric.end_of_month_total
    }, {
      onConflict: 'year,month'
    })
    .select()
  
  if (error) {
    console.error('Error:', error)
  } else {
    console.log('Success:', data)
  }
}

// Verify the data
console.log('\n=== Verifying Data ===')
const { data: verifyData } = await supabase
  .from('monthly_metrics')
  .select('*')
  .eq('year', 2025)
  .order('month')

console.log('Records in database:')
verifyData?.forEach(r => {
  console.log(`Month ${r.month}: Foster=${r.foster_homes}, Relative=${r.relative_homes}, Kinship=${r.kinship_homes}, Total=${r.end_of_month_total}`)
})
