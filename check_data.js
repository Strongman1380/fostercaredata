import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

const { data, error } = await supabase
  .from('monthly_metrics')
  .select('*')
  .order('year', { ascending: false })
  .order('month', { ascending: true })

if (error) {
  console.error('Error:', error)
} else {
  console.log('Total records:', data.length)
  console.log('Years in database:', [...new Set(data.map(d => d.year))].sort())
  console.log('\nSample data (first 5 records):')
  console.log(data.slice(0, 5))
}
