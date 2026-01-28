import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Label } from './ui/label'
import { useMonthlyMetrics } from '../hooks/useMonthlyMetrics'
import { Loader2, Save, Check } from 'lucide-react'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

const ROW_LABELS = [
  { key: 'foster_homes', label: 'Foster' },
  { key: 'relative_homes', label: 'Relative' },
  { key: 'kinship_homes', label: 'Kinship' },
  { key: 'total', label: 'Total', isCalculated: true },
  { key: 'separator1', label: '', isSeparator: true },
  { key: 'left_placement', label: 'Left Placement', isHeader: true },
  { key: 'reunifications', label: 'Reunification' },
  { key: 'placement_changes', label: 'Placement Change' },
  { key: 'adoptions_guardianships', label: 'Adoption/Guardianship' },
  { key: 'exit_total', label: 'Total', isCalculated: true },
  { key: 'separator2', label: '', isSeparator: true },
  { key: 'end_of_month_total', label: 'End of Month' },
]

export function DataEntryGrid() {
  // Default to 2025 since that's where the imported data is
  const [selectedYear, setSelectedYear] = useState(2025)
  const { metrics, loading, updateMetric } = useMonthlyMetrics(selectedYear)
  const [savingCell, setSavingCell] = useState<string | null>(null)
  const [savedCell, setSavedCell] = useState<string | null>(null)

  const handleCellChange = async (month: number, field: string, value: string) => {
    const numValue = parseInt(value) || 0
    const cellKey = `${month}-${field}`

    try {
      setSavingCell(cellKey)
      await updateMetric(month, { [field]: numValue })
      setSavingCell(null)
      setSavedCell(cellKey)
      setTimeout(() => setSavedCell(null), 2000)
    } catch (error) {
      setSavingCell(null)
      console.error('Failed to save:', error)
    }
  }

  const getCalculatedValue = (month: number, rowKey: string): number => {
    const metric = metrics.find((m) => m.month === month)
    if (!metric) return 0

    if (rowKey === 'total') {
      return metric.foster_homes + metric.relative_homes + metric.kinship_homes
    }
    if (rowKey === 'exit_total') {
      return metric.reunifications + metric.placement_changes + metric.adoptions_guardianships
    }
    return 0
  }

  const getValue = (month: number, rowKey: string): number => {
    const metric = metrics.find((m) => m.month === month)
    if (!metric) return 0
    return metric[rowKey as keyof typeof metric] as number || 0
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-[#E59323]" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#1B3B5E]">Monthly Data Entry</h2>
          <p className="text-gray-600">Enter monthly placement and outcome numbers</p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="year">Year:</Label>
          <select
            id="year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E59323]"
          >
            {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i).map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-[#1B3B5E]">{selectedYear} Monthly Family and Youth Numbers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border border-gray-300 bg-[#1B3B5E] text-white p-2 text-left font-semibold min-w-[150px]">
                    Metric
                  </th>
                  {MONTHS.map((month) => (
                    <th
                      key={month}
                      className="border border-gray-300 bg-[#E59323] text-white p-2 text-center font-semibold min-w-[80px]"
                    >
                      {month}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROW_LABELS.map((row) => {
                  if (row.isSeparator) {
                    return (
                      <tr key={row.key}>
                        <td colSpan={13} className="h-2 bg-gray-100"></td>
                      </tr>
                    )
                  }

                  if (row.isHeader) {
                    return (
                      <tr key={row.key}>
                        <td
                          colSpan={13}
                          className="border border-gray-300 bg-gray-200 p-2 font-semibold text-gray-700"
                        >
                          {row.label}
                        </td>
                      </tr>
                    )
                  }

                  return (
                    <tr key={row.key}>
                      <td className="border border-gray-300 bg-gray-50 p-2 font-medium text-gray-700">
                        {row.label}
                      </td>
                      {MONTHS.map((_, monthIdx) => {
                        const month = monthIdx + 1
                        const cellKey = `${month}-${row.key}`
                        const isCalculated = row.isCalculated
                        const value = isCalculated
                          ? getCalculatedValue(month, row.key)
                          : getValue(month, row.key)

                        return (
                          <td
                            key={month}
                            className={`border border-gray-300 p-0 relative ${
                              isCalculated ? 'bg-gray-100' : 'bg-white'
                            }`}
                          >
                            {isCalculated ? (
                              <div className="px-2 py-1.5 text-center font-semibold text-[#1B3B5E]">
                                {value}
                              </div>
                            ) : (
                              <div className="relative">
                                <input
                                  type="number"
                                  min="0"
                                  value={value}
                                  onChange={(e) => handleCellChange(month, row.key, e.target.value)}
                                  className="w-full px-2 py-1.5 text-center border-0 focus:outline-none focus:ring-2 focus:ring-[#E59323] focus:ring-inset"
                                />
                                {savingCell === cellKey && (
                                  <div className="absolute right-1 top-1/2 -translate-y-1/2">
                                    <Loader2 className="h-3 w-3 animate-spin text-[#E59323]" />
                                  </div>
                                )}
                                {savedCell === cellKey && (
                                  <div className="absolute right-1 top-1/2 -translate-y-1/2">
                                    <Check className="h-3 w-3 text-green-600" />
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
            <Save className="h-4 w-4" />
            <span>Data autosaves as you type</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
