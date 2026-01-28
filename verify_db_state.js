import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

const { data } = await supabase
  .from('monthly_metrics')
  .select('*')
  .eq('year', 2025)
  .order('month')

console.log('Current 2025 data in database ('+data.length+' records):')
data?.forEach(r => {
  console.log('Month '+r.month+': Foster='+r.foster_homes+', Relative='+r.relative_homes+', Kinship='+r.kinship_homes+', Total='+r.end_of_month_total)
})
