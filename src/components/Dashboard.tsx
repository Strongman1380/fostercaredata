import { Users, Home, Baby, TrendingUp, Sparkles } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import type { FosterCareMetrics } from '../types'
import type { AIInsights } from '../lib/ai'

interface DashboardProps {
  metrics: FosterCareMetrics
  childrenCount: number
  adultsCount: number
  homesCount: number
  aiInsights: AIInsights | null
  aiInsightsLabel: string | null
}

export function Dashboard({ metrics, childrenCount, adultsCount, homesCount, aiInsights, aiInsightsLabel }: DashboardProps) {
  // Get the year and month from the data
  const monthlyData = (metrics as any).monthlyData
  const dataYear = monthlyData?.year || new Date().getFullYear()
  const dataMonth = monthlyData?.month || new Date().getMonth() + 1
  const monthName = new Date(dataYear, dataMonth - 1).toLocaleDateString('en-US', { month: 'long' })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#1B3B5E]">Dashboard</h2>
        <p className="text-gray-600">
          Current Month: {monthName} {dataYear}
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-l-4 border-[#1B3B5E]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#1B3B5E]">Total Children</CardTitle>
            <Baby className="h-5 w-5 text-[#1B3B5E]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#1B3B5E]">{metrics.totalChildren}</div>
            <p className="text-xs text-gray-600">Currently in care</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-[#E59323]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#1B3B5E]">Total Adults</CardTitle>
            <Users className="h-5 w-5 text-[#E59323]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#1B3B5E]">{metrics.totalAdults}</div>
            <p className="text-xs text-gray-600">Active in system</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-[#1B3B5E]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#1B3B5E]">Total Homes</CardTitle>
            <Home className="h-5 w-5 text-[#1B3B5E]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#1B3B5E]">{metrics.totalFosterFamilies}</div>
            <p className="text-xs text-gray-600">Current month</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-[#E59323]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-[#1B3B5E]">Outcomes</CardTitle>
            <TrendingUp className="h-5 w-5 text-[#E59323]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#1B3B5E]">
              {metrics.adoptions + metrics.guardianships + metrics.reunifications}
            </div>
            <p className="text-xs text-gray-600">
              {metrics.adoptions} adoptions/guardianships, {metrics.reunifications} reunifications
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Breakdown */}
      <div className="grid gap-6 md:grid-cols-2">
        {aiInsights && (
          <Card className="md:col-span-2">
            <CardHeader className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-2 text-[#1B3B5E]">
                <Sparkles className="h-5 w-5 text-[#E59323]" />
                AI Report Preview {aiInsightsLabel ? `(${aiInsightsLabel})` : ''}
              </CardTitle>
              <p className="text-sm text-gray-600">This mirrors the latest AI-generated report and is print-friendly.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-gray-800">{aiInsights.summary}</div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-md border border-gray-200 p-3">
                  <div className="text-sm font-semibold text-gray-900 mb-2">Key Findings</div>
                  <table className="w-full text-sm">
                    <tbody>
                      {aiInsights.keyFindings.map((text, idx) => (
                        <tr key={idx} className="border-b last:border-b-0 align-top">
                          <td className="py-1 pr-2 text-gray-400 w-6">{idx + 1}.</td>
                          <td className="py-1 text-gray-800">{text}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="rounded-md border border-gray-200 p-3">
                  <div className="text-sm font-semibold text-gray-900 mb-2">Recommendations</div>
                  <table className="w-full text-sm">
                    <tbody>
                      {aiInsights.recommendations.map((text, idx) => (
                        <tr key={idx} className="border-b last:border-b-0 align-top">
                          <td className="py-1 pr-2 text-gray-400 w-6">{idx + 1}.</td>
                          <td className="py-1 text-gray-800">{text}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {aiInsights.trends && (
                <div className="rounded-md border border-gray-200 p-3">
                  <div className="text-sm font-semibold text-gray-900 mb-1">Trends & Areas of Concern</div>
                  <p className="text-sm text-gray-800 leading-relaxed">{aiInsights.trends}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Children by Age Group</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>5 & under</span>
                  <span className="font-medium">{metrics.femaleChildren5Under + metrics.maleChildren5Under}</span>
                </div>
                <div className="flex gap-1 text-xs text-gray-500">
                  <span>{metrics.femaleChildren5Under} female</span>
                  <span>|</span>
                  <span>{metrics.maleChildren5Under} male</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>6 - 12</span>
                  <span className="font-medium">{metrics.femaleChildren6to12 + metrics.maleChildren6to12}</span>
                </div>
                <div className="flex gap-1 text-xs text-gray-500">
                  <span>{metrics.femaleChildren6to12} female</span>
                  <span>|</span>
                  <span>{metrics.maleChildren6to12} male</span>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>13 - 19</span>
                  <span className="font-medium">{metrics.femaleChildren13to19 + metrics.maleChildren13to19}</span>
                </div>
                <div className="flex gap-1 text-xs text-gray-500">
                  <span>{metrics.femaleChildren13to19} female</span>
                  <span>|</span>
                  <span>{metrics.maleChildren13to19} male</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Homes by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#1B3B5E]"></div>
                  <span className="text-sm">Foster Homes</span>
                </div>
                <span className="font-medium text-[#1B3B5E]">{metrics.fosterHomesSupported}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#E59323]"></div>
                  <span className="text-sm">Kinship Homes</span>
                </div>
                <span className="font-medium text-[#1B3B5E]">{metrics.kinshipHomesSupported}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-epworth-navy-light"></div>
                  <span className="text-sm">Relative Homes</span>
                </div>
                <span className="font-medium text-[#1B3B5E]">{metrics.relativeHomesSupported}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-3 pt-3 border-t">
              {monthName} {dataYear}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Adult Demographics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Women 19+</span>
                <span className="font-medium">{metrics.women19Plus}</span>
              </div>
              <div className="flex justify-between">
                <span>Foster Mothers (children under 5)</span>
                <span className="font-medium">{metrics.fosterMothersWithYoungChildren}</span>
              </div>
              <div className="flex justify-between">
                <span>Single Mother Heads of Household</span>
                <span className="font-medium">{metrics.singleMotherHeadOfHousehold}</span>
              </div>
              <div className="flex justify-between">
                <span>Single Father Heads of Household</span>
                <span className="font-medium">{metrics.singleFatherHeadOfHousehold}</span>
              </div>
              <div className="flex justify-between">
                <span>Below Poverty Level</span>
                <span className="font-medium">{metrics.peopleBelowPovertyLevel}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Total Records in System</span>
                <span className="font-medium">{childrenCount + adultsCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Children Records</span>
                <span className="font-medium">{childrenCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Adult Records</span>
                <span className="font-medium">{adultsCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Home Records</span>
                <span className="font-medium">{homesCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
