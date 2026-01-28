import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { Plus, Minus, Save, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { MonthlyMetric } from '../types/monthlyMetrics'

type MetricKey = keyof Omit<MonthlyMetric, 'id' | 'year' | 'month' | 'created_at' | 'updated_at'>

interface MetricConfig {
  key: MetricKey
  label: string
  category: 'Children' | 'Adults' | 'Homes' | 'Outcomes' | 'Service Areas'
}

const METRICS: MetricConfig[] = [
  // Children
  { key: 'children_under_5', label: 'Children Under 5', category: 'Children' },
  { key: 'children_6_to_12', label: 'Children 6-12', category: 'Children' },
  { key: 'children_13_to_19', label: 'Children 13-19', category: 'Children' },

  // Adults
  { key: 'foster_mothers_with_young_children', label: 'Foster Mothers (children under 5)', category: 'Adults' },
  { key: 'women_18_plus', label: 'Women 18+', category: 'Adults' },
  { key: 'single_mother_head_of_household', label: 'Single Mother Head of Household', category: 'Adults' },
  { key: 'single_father_head_of_household', label: 'Single Father Head of Household', category: 'Adults' },
  { key: 'people_below_poverty_level', label: 'People Below Poverty Level', category: 'Adults' },

  // Homes
  { key: 'foster_homes', label: 'Foster Homes', category: 'Homes' },
  { key: 'kinship_homes', label: 'Kinship Homes', category: 'Homes' },
  { key: 'relative_homes', label: 'Relative Homes', category: 'Homes' },

  // Outcomes
  { key: 'adoptions_guardianships', label: 'Adoptions/Guardianships', category: 'Outcomes' },
  { key: 'reunifications', label: 'Reunifications', category: 'Outcomes' },
  { key: 'placement_changes', label: 'Placement Changes', category: 'Outcomes' },
  { key: 'end_of_month_total', label: 'End of Month Total', category: 'Outcomes' },

  // Service Areas
  { key: 'esa_children', label: 'ESA Children', category: 'Service Areas' },
  { key: 'sesa_children', label: 'SESA Children', category: 'Service Areas' },
  { key: 'wsa_children', label: 'WSA Children', category: 'Service Areas' },
  { key: 'nsa_children', label: 'NSA Children', category: 'Service Areas' },
  { key: 'csa_children', label: 'CSA Children', category: 'Service Areas' },
]

export function MonthlyMetricsEditor() {
  const [year, setYear] = useState(2025)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [metrics, setMetrics] = useState<Partial<MonthlyMetric>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    loadMetrics()
  }, [year, month])

  const loadMetrics = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('monthly_metrics')
        .select('*')
        .eq('year', year)
        .eq('month', month)
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }

      if (data) {
        setMetrics(data)
      } else {
        // No data for this month - carry over from previous month
        console.log('⚠️ No data for month', month, '- carrying over from previous month')

        const { data: previousData } = await supabase
          .from('monthly_metrics')
          .select('*')
          .or(`and(year.eq.${year},month.lt.${month}),year.lt.${year}`)
          .order('year', { ascending: false })
          .order('month', { ascending: false })
          .limit(1)
          .single()

        if (previousData) {
          console.log('✅ Carrying over from:', { year: previousData.year, month: previousData.month })
          // Initialize with carried-over data (reset monthly outcomes)
          setMetrics({
            year,
            month,
            children_under_5: previousData.children_under_5,
            children_6_to_12: previousData.children_6_to_12,
            children_13_to_19: previousData.children_13_to_19,
            foster_mothers_with_young_children: previousData.foster_mothers_with_young_children,
            women_18_plus: previousData.women_18_plus,
            single_mother_head_of_household: previousData.single_mother_head_of_household,
            single_father_head_of_household: previousData.single_father_head_of_household,
            people_below_poverty_level: previousData.people_below_poverty_level,
            foster_homes: previousData.foster_homes,
            kinship_homes: previousData.kinship_homes,
            relative_homes: previousData.relative_homes,
            adoptions_guardianships: 0, // Reset monthly outcomes
            reunifications: 0,
            placement_changes: 0,
            end_of_month_total: previousData.end_of_month_total,
            esa_children: previousData.esa_children,
            sesa_children: previousData.sesa_children,
            wsa_children: previousData.wsa_children,
            nsa_children: previousData.nsa_children,
            csa_children: previousData.csa_children,
          })
        } else {
          console.log('⚠️ No previous data found - initializing with zeros')
          // No previous data - initialize empty metrics
          setMetrics({
            year,
            month,
            children_under_5: 0,
            children_6_to_12: 0,
            children_13_to_19: 0,
            foster_mothers_with_young_children: 0,
            women_18_plus: 0,
            single_mother_head_of_household: 0,
            single_father_head_of_household: 0,
            people_below_poverty_level: 0,
            foster_homes: 0,
            kinship_homes: 0,
            relative_homes: 0,
            adoptions_guardianships: 0,
            reunifications: 0,
            placement_changes: 0,
            end_of_month_total: 0,
            esa_children: 0,
            sesa_children: 0,
            wsa_children: 0,
            nsa_children: 0,
            csa_children: 0,
          })
        }
      }
      setHasChanges(false)
    } catch (error) {
      console.error('Error loading metrics:', error)
      alert('Failed to load metrics')
    } finally {
      setLoading(false)
    }
  }

  const updateMetric = (key: MetricKey, delta: number) => {
    setMetrics(prev => {
      const currentValue = (prev[key] as number) || 0
      const newValue = Math.max(0, currentValue + delta)
      return { ...prev, [key]: newValue }
    })
    setHasChanges(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const { error } = await supabase
        .from('monthly_metrics')
        .upsert({
          year,
          month,
          children_under_5: metrics.children_under_5 || 0,
          children_6_to_12: metrics.children_6_to_12 || 0,
          children_13_to_19: metrics.children_13_to_19 || 0,
          foster_mothers_with_young_children: metrics.foster_mothers_with_young_children || 0,
          women_18_plus: metrics.women_18_plus || 0,
          single_mother_head_of_household: metrics.single_mother_head_of_household || 0,
          single_father_head_of_household: metrics.single_father_head_of_household || 0,
          people_below_poverty_level: metrics.people_below_poverty_level || 0,
          foster_homes: metrics.foster_homes || 0,
          kinship_homes: metrics.kinship_homes || 0,
          relative_homes: metrics.relative_homes || 0,
          adoptions_guardianships: metrics.adoptions_guardianships || 0,
          reunifications: metrics.reunifications || 0,
          placement_changes: metrics.placement_changes || 0,
          end_of_month_total: metrics.end_of_month_total || 0,
          esa_children: metrics.esa_children || 0,
          sesa_children: metrics.sesa_children || 0,
          wsa_children: metrics.wsa_children || 0,
          nsa_children: metrics.nsa_children || 0,
          csa_children: metrics.csa_children || 0,
        }, {
          onConflict: 'year,month'
        })

      if (error) throw error

      alert('✅ Metrics saved successfully!')
      setHasChanges(false)
      await loadMetrics()
    } catch (error) {
      console.error('Error saving metrics:', error)
      alert(`Failed to save metrics: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setSaving(false)
    }
  }

  const getMetricsByCategory = (category: string) => {
    return METRICS.filter(m => m.category === category)
  }

  const renderMetricControl = (config: MetricConfig) => {
    const value = (metrics[config.key] as number) || 0

    return (
      <div key={config.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <Label className="text-sm font-medium">{config.label}</Label>
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateMetric(config.key, -1)}
            disabled={value === 0}
            className="h-8 w-8 p-0"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <div className="min-w-[60px] text-center">
            <span className="text-xl font-bold text-[#1B3B5E]">{value}</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateMetric(config.key, 1)}
            className="h-8 w-8 p-0"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-[#1B3B5E]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#1B3B5E]">Monthly Metrics Editor</h2>
          <p className="text-gray-600">Adjust monthly data with easy +/- controls</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={loadMetrics}
            variant="outline"
            disabled={loading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="bg-[#1B3B5E] hover:bg-[#2A5079]"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Month/Year Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4 items-center">
            <div className="space-y-2 flex-1">
              <Label>Month</Label>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1B3B5E] focus:border-[#1B3B5E]"
              >
                {monthNames.map((name, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 flex-1">
              <Label>Year</Label>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#1B3B5E] focus:border-[#1B3B5E]"
              >
                {[2024, 2025, 2026].map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Children */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Children Demographics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {getMetricsByCategory('Children').map(renderMetricControl)}
          </CardContent>
        </Card>

        {/* Adults */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Adult Demographics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {getMetricsByCategory('Adults').map(renderMetricControl)}
          </CardContent>
        </Card>

        {/* Homes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Home Counts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {getMetricsByCategory('Homes').map(renderMetricControl)}
          </CardContent>
        </Card>

        {/* Outcomes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Outcomes & Changes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {getMetricsByCategory('Outcomes').map(renderMetricControl)}
          </CardContent>
        </Card>

        {/* Service Areas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Service Areas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {getMetricsByCategory('Service Areas').map(renderMetricControl)}
          </CardContent>
        </Card>
      </div>

      {/* Summary */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Quick Stats for {monthNames[month - 1]} {year}</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-blue-600 font-medium">Total Children</div>
              <div className="text-2xl font-bold text-blue-900">
                {(metrics.children_under_5 || 0) + (metrics.children_6_to_12 || 0) + (metrics.children_13_to_19 || 0)}
              </div>
            </div>
            <div>
              <div className="text-blue-600 font-medium">Total Homes</div>
              <div className="text-2xl font-bold text-blue-900">
                {(metrics.foster_homes || 0) + (metrics.kinship_homes || 0) + (metrics.relative_homes || 0)}
              </div>
            </div>
            <div>
              <div className="text-blue-600 font-medium">Total Outcomes</div>
              <div className="text-2xl font-bold text-blue-900">
                {(metrics.adoptions_guardianships || 0) + (metrics.reunifications || 0) + (metrics.placement_changes || 0)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
