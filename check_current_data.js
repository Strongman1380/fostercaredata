import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://hlsotnjmrxlinjkhpowj.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhsc290bmptcnhsaW5qa2hwb3dqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxMzY4NjgsImV4cCI6MjA4NDcxMjg2OH0.jyb9-KNhwJbng3oNXrcFcpqtv-Le1jFl9q3QrgUiYig'
)

console.log('=== Checking Current Database State ===\n')

const { data: sample } = await supabase
  .from('monthly_metrics')
  .select('*')
  .eq('year', 2025)
  .limit(1)

if (sample && sample.length > 0) {
  console.log('Available fields:', Object.keys(sample[0]).join(', '))
}

const { data: allData } = await supabase
  .from('monthly_metrics')
  .select('*')
  .eq('year', 2025)
  .order('month')

console.log('\n=== 2025 Data Summary ===')
if (allData) {
  allData.forEach(record => {
    const cu5 = record.children_under_5 !== undefined ? record.children_under_5 : 'N/A'
    const c612 = record.children_6_to_12 !== undefined ? record.children_6_to_12 : 'N/A'
    const c1319 = record.children_13_to_19 !== undefined ? record.children_13_to_19 : 'N/A'
    const w18 = record.women_18_plus !== undefined ? record.women_18_plus : 'N/A'
    const sm = record.single_mother_head_of_household !== undefined ? record.single_mother_head_of_household : 'N/A'
    const sf = record.single_father_head_of_household !== undefined ? record.single_father_head_of_household : 'N/A'
    
    console.log('Month ' + record.month + ':')
    console.log('  Homes: Foster=' + record.foster_homes + ', Relative=' + record.relative_homes + ', Kinship=' + record.kinship_homes)
    console.log('  Children: <5=' + cu5 + ', 6-12=' + c612 + ', 13-19=' + c1319)
    console.log('  Adults: Women18+=' + w18 + ', SingleMom=' + sm + ', SingleDad=' + sf)
  })
}

const { count: childrenCount } = await supabase
  .from('children')
  .select('*', { count: 'exact', head: true })

const { count: adultsCount } = await supabase
  .from('adults')
  .select('*', { count: 'exact', head: true })

const { count: homesCount } = await supabase
  .from('homes')
  .select('*', { count: 'exact', head: true })

console.log('\n=== System Counts ===')
console.log('Children Records: ' + (childrenCount || 0))
console.log('Adult Records: ' + (adultsCount || 0))
console.log('Home Records: ' + (homesCount || 0))
console.log('Total Records: ' + ((childrenCount || 0) + (adultsCount || 0) + (homesCount || 0)))
