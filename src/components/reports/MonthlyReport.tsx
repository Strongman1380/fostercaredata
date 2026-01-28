import { useMemo, useState } from 'react'
import { Printer, Download, Sparkles, Loader2 } from 'lucide-react'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import type { FosterCareMetrics } from '../../types'
import { exportMetricsToExcel } from '../../lib/export'
import { generateReportInsights, type AIInsights } from '../../lib/ai'

interface MonthlyReportProps {
  metrics: FosterCareMetrics
  reportDate: Date
  reportType: 'monthly' | 'yearly'
  onDateChange: (date: Date) => void
  onReportTypeChange: (type: 'monthly' | 'yearly') => void
  onInsightsGenerated?: (insights: AIInsights, label: string) => void
  latestInsights?: AIInsights | null
  latestInsightsLabel?: string
}

export function MonthlyReport({
  metrics,
  reportDate,
  reportType,
  onDateChange,
  onReportTypeChange,
  onInsightsGenerated,
  latestInsights,
  latestInsightsLabel,
}: MonthlyReportProps) {
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(latestInsights ?? null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reportLabel = useMemo(() => {
    if (reportType === 'yearly') {
      return reportDate.getFullYear().toString()
    }
    return reportDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }, [reportDate, reportType])

  const handlePrint = () => {
    window.print()
  }

  const handleExport = () => {
    const filename = reportType === 'yearly'
      ? `FosterCareReport_${reportDate.getFullYear()}_Annual.xlsx`
      : `FosterCareReport_${reportDate.getFullYear()}_${String(reportDate.getMonth() + 1).padStart(2, '0')}.xlsx`

    const title = reportType === 'yearly'
      ? `Annual Report - ${reportDate.getFullYear()}`
      : `Monthly Report - ${reportLabel}`

    exportMetricsToExcel(metrics, title, filename)
  }

  const handleGenerateInsights = async () => {
    setIsGenerating(true)
    setError(null)
    try {
      const insights = await generateReportInsights(
        metrics,
        reportType === 'yearly' ? 0 : reportDate.getMonth() + 1, // 0 indicates yearly
        reportDate.getFullYear()
      )
      setAiInsights(insights)
      onInsightsGenerated?.(insights, reportLabel)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate insights')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (reportType === 'yearly') {
      const year = Number(e.target.value)
      onDateChange(new Date(year, 0, 1))
    } else {
      const [year, month] = e.target.value.split('-').map(Number)
      onDateChange(new Date(year, month - 1, 1))
    }
    setAiInsights(null) // Clear insights when date changes
  }

  const formatInputDate = () => {
    if (reportType === 'yearly') {
      return reportDate.getFullYear().toString()
    }
    return `${reportDate.getFullYear()}-${String(reportDate.getMonth() + 1).padStart(2, '0')}`
  }

  const summaryParagraph = useMemo(() => {
    const label =
      reportType === 'yearly'
        ? reportDate.getFullYear().toString()
        : reportDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    const outcomesTotal = metrics.adoptions + metrics.guardianships + metrics.reunifications
    return `As of ${label}, there are ${metrics.totalChildren} children and ${metrics.totalAdults} adults engaged in foster care services, supported by ${metrics.totalFosterFamilies} active homes. Recent outcomes include ${outcomesTotal} permanency events across adoptions, guardianships, and reunifications.`
  }, [reportType, reportDate, metrics])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Label htmlFor="reportType">Report Type:</Label>
            <select
              id="reportType"
              value={reportType}
              onChange={(e) => {
                onReportTypeChange(e.target.value as 'monthly' | 'yearly')
                setAiInsights(null) // Clear insights when type changes
              }}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#E59323]"
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="reportDate">{reportType === 'yearly' ? 'Year:' : 'Month:'}</Label>
            <Input
              id="reportDate"
              type={reportType === 'yearly' ? 'number' : 'month'}
              value={formatInputDate()}
              onChange={handleDateChange}
              className="w-auto"
              min={reportType === 'yearly' ? '2000' : undefined}
              max={reportType === 'yearly' ? new Date().getFullYear().toString() : undefined}
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleGenerateInsights}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                AI Insights
              </>
            )}
          </Button>
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export to Excel
          </Button>
        </div>
      </div>

      {/* AI Insights Section */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-800">{error}</p>
          </CardContent>
        </Card>
      )}

      {aiInsights && (
        <Card
          className="border-blue-200 bg-blue-50 no-print"
          style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#E59323]" />
              Insights {reportType === 'yearly' ? 'Annual' : 'Monthly'} Preview {latestInsightsLabel ? `(${latestInsightsLabel})` : ''}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Narrative Summary</h4>
              <p className="text-gray-800 leading-relaxed">{aiInsights.summary}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 print:grid-cols-1">
              <div className="rounded-md border border-blue-100 bg-white/70 p-3">
                <h4 className="font-semibold text-gray-900 mb-2">Key Findings</h4>
                <table className="w-full text-sm">
                  <tbody>
                    {aiInsights.keyFindings.map((finding, index) => (
                      <tr key={index} className="border-b last:border-b-0 align-top">
                        <td className="py-1 pr-3 text-blue-500 font-semibold w-6">{index + 1}</td>
                        <td className="py-1 text-gray-800">{finding}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="rounded-md border border-blue-100 bg-white/70 p-3">
                <h4 className="font-semibold text-gray-900 mb-2">Recommendations</h4>
                <table className="w-full text-sm">
                  <tbody>
                    {aiInsights.recommendations.map((rec, index) => (
                      <tr key={index} className="border-b last:border-b-0 align-top">
                        <td className="py-1 pr-3 text-blue-500 font-semibold w-6">{index + 1}</td>
                        <td className="py-1 text-gray-800">{rec}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {aiInsights.trends && (
              <div className="rounded-md border border-blue-100 bg-white/70 p-3">
                <h4 className="font-semibold text-gray-900 mb-2">Trends & Areas of Concern</h4>
                <p className="text-sm text-gray-800 leading-relaxed">{aiInsights.trends}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="print:shadow-none" id="report-content">
        <div className="text-center mb-8 print:mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Epworth Family Resources</h1>
          <h2 className="text-xl text-gray-700">
            {reportType === 'yearly' ? 'Foster Care Annual Report' : 'Foster Care Monthly Report'}
          </h2>
          <p className="text-gray-500">{reportLabel}</p>
        </div>

        <Card style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Executive Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-800 leading-relaxed">{summaryParagraph}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2 font-medium">Total Children</td>
                    <td className="py-2 text-right">{metrics.totalChildren}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 font-medium">Total Adults</td>
                    <td className="py-2 text-right">{metrics.totalAdults}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 font-medium">Active Homes</td>
                    <td className="py-2 text-right">{metrics.totalFosterFamilies}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 font-medium">Outcomes (Total)</td>
                    <td className="py-2 text-right">
                      {metrics.adoptions + metrics.guardianships + metrics.reunifications}
                    </td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pl-4 text-gray-600">Adoptions</td>
                    <td className="py-2 text-right">{metrics.adoptions}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2 pl-4 text-gray-600">Guardianships</td>
                    <td className="py-2 text-right">{metrics.guardianships}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pl-4 text-gray-600">Reunifications</td>
                    <td className="py-2 text-right">{metrics.reunifications}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 print:grid-cols-1 print:gap-4">
          {/* Child Demographics */}
          <Card style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Child Demographics</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2">Female Children 5 & under</td>
                    <td className="py-2 text-right font-medium">{metrics.femaleChildren5Under}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Male Children 5 & under</td>
                    <td className="py-2 text-right font-medium">{metrics.maleChildren5Under}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Female Children 6 - 12</td>
                    <td className="py-2 text-right font-medium">{metrics.femaleChildren6to12}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Male Children 6 - 12</td>
                    <td className="py-2 text-right font-medium">{metrics.maleChildren6to12}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Female Children 13 - 19</td>
                    <td className="py-2 text-right font-medium">{metrics.femaleChildren13to19}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Male Children 13 - 19</td>
                    <td className="py-2 text-right font-medium">{metrics.maleChildren13to19}</td>
                  </tr>
                  <tr className="bg-gray-50 font-semibold">
                    <td className="py-2">Total Children</td>
                    <td className="py-2 text-right">{metrics.totalChildren}</td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Adult Demographics */}
          <Card style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Adult Demographics</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2">Foster Mothers with children under 5</td>
                    <td className="py-2 text-right font-medium">{metrics.fosterMothersWithYoungChildren}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Women 19+</td>
                    <td className="py-2 text-right font-medium">{metrics.women19Plus}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Single Mother head of households</td>
                    <td className="py-2 text-right font-medium">{metrics.singleMotherHeadOfHousehold}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Single Father head of households</td>
                    <td className="py-2 text-right font-medium">{metrics.singleFatherHeadOfHousehold}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">People below poverty level</td>
                    <td className="py-2 text-right font-medium">{metrics.peopleBelowPovertyLevel}</td>
                  </tr>
                  <tr className="bg-gray-50 font-semibold">
                    <td className="py-2">Total Adults</td>
                    <td className="py-2 text-right">{metrics.totalAdults}</td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Home Counts */}
          <Card style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Home Counts</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2">Relative Homes Supported</td>
                    <td className="py-2 text-right font-medium">{metrics.relativeHomesSupported}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Kinship Homes Supported</td>
                    <td className="py-2 text-right font-medium">{metrics.kinshipHomesSupported}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Foster Homes Supported</td>
                    <td className="py-2 text-right font-medium">{metrics.fosterHomesSupported}</td>
                  </tr>
                  <tr className="bg-gray-50 font-semibold">
                    <td className="py-2">Total Foster Families/Homes</td>
                    <td className="py-2 text-right">{metrics.totalFosterFamilies}</td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Outcomes */}
          <Card style={{ breakInside: 'avoid', pageBreakInside: 'avoid' }}>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Outcomes (This Month)</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-b">
                    <td className="py-2">Adoptions</td>
                    <td className="py-2 text-right font-medium">{metrics.adoptions}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Guardianships</td>
                    <td className="py-2 text-right font-medium">{metrics.guardianships}</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-2">Reunifications</td>
                    <td className="py-2 text-right font-medium">{metrics.reunifications}</td>
                  </tr>
                  <tr className="bg-gray-50 font-semibold">
                    <td className="py-2">Total Outcomes</td>
                    <td className="py-2 text-right">
                      {metrics.adoptions + metrics.guardianships + metrics.reunifications}
                    </td>
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500 print:mt-4">
          <p>Generated on {new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
        </div>
      </div>
    </div>
  )
}
