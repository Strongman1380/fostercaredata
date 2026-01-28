import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

const { data } = await supabase.from('monthly_metrics').select('*').eq('year', 2025).order('month')

console.log('=== Expected Cumulative Totals ===')
const monthsWithData = data.filter(m => (m.foster_homes + m.relative_homes + m.kinship_homes) > 0)

let totals = { foster: 0, relative: 0, kinship: 0, children5: 0, children612: 0, children1319: 0 }
monthsWithData.forEach(m => {
  totals.foster += m.foster_homes
  totals.relative += m.relative_homes
  totals.kinship += m.kinship_homes
  totals.children5 += m.children_under_5
  totals.children612 += m.children_6_to_12
  totals.children1319 += m.children_13_to_19
})

console.log('Foster Homes (cumulative):', totals.foster)
console.log('Relative Homes (cumulative):', totals.relative)
console.log('Kinship Homes (cumulative):', totals.kinship)
console.log('Total Homes:', totals.foster + totals.relative + totals.kinship)
console.log('Children <5:', totals.children5)
console.log('Children 6-12:', totals.children612)
console.log('Children 13-19:', totals.children1319)
console.log('Total Children:', totals.children5 + totals.children612 + totals.children1319)
