import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

const { data, error } = await supabase
  .from('monthly_metrics')
  .select('*')
  .eq('year', 2025)
  .order('month', { ascending: true })

if (error) {
  console.error('Error:', error)
} else {
  console.log('2025 data records:', data.length)
  console.log('\n2025 Monthly Data:')
  data.forEach(record => {
    console.log(`Month ${record.month}: Foster=${record.foster_homes}, Relative=${record.relative_homes}, Kinship=${record.kinship_homes}, Total=${record.end_of_month_total}`)
  })
}
