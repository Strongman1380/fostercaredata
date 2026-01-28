import { useState } from 'react'
import { Layout } from './components/Layout'
import { Dashboard } from './components/Dashboard'
import { DataEntryGrid } from './components/DataEntryGrid'
import { QuickAdd } from './components/QuickAdd'
import { ImportData } from './components/ImportData'
import { MonthlyReport } from './components/reports/MonthlyReport'
import { MonthlyMetricsEditor } from './components/MonthlyMetricsEditor'
import { useMonthlyMetrics } from './hooks/useMonthlyMetrics'
import { useDashboardMetrics } from './hooks/useDashboardMetrics'
import { useSimplifiedMetrics } from './hooks/useSimplifiedMetrics'
import type { TabType } from './types'
import type { AIInsights } from './lib/ai'

function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard')
  const [reportDate, setReportDate] = useState(new Date())
  const [reportType, setReportType] = useState<'monthly' | 'yearly'>('monthly')
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(null)
  const [aiInsightsLabel, setAiInsightsLabel] = useState<string | null>(null)

  // Fetch monthly metrics for the current month
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1

  // Fetch dashboard metrics with demographics
  const {
    metrics: dashboardMetrics,
    childrenCount,
    adultsCount,
    homesCount
  } = useDashboardMetrics(currentYear, currentMonth)

  // Fetch metrics for the selected report year
  const reportYear = reportDate.getFullYear()
  const { metrics: reportYearMetrics } = useMonthlyMetrics(reportYear)

  // Calculate metrics for reports
  const reportMetrics = useSimplifiedMetrics({
    metrics: reportYearMetrics,
    reportType,
    selectedMonth: reportType === 'monthly' ? reportDate.getMonth() + 1 : undefined,
  })

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <Dashboard
            metrics={dashboardMetrics}
            childrenCount={childrenCount}
            adultsCount={adultsCount}
            homesCount={homesCount}
            aiInsights={aiInsights}
            aiInsightsLabel={aiInsightsLabel}
          />
        )
      case 'data-entry':
        return <DataEntryGrid />
      case 'monthly-editor':
        return <MonthlyMetricsEditor />
      case 'quick-add':
        return <QuickAdd />
      case 'import':
        return <ImportData />
      case 'reports':
        return (
          <MonthlyReport
            metrics={reportMetrics}
            reportDate={reportDate}
            reportType={reportType}
            onDateChange={setReportDate}
            onReportTypeChange={setReportType}
            onInsightsGenerated={(insights, label) => {
              setAiInsights(insights)
              setAiInsightsLabel(label)
            }}
            latestInsights={aiInsights}
            latestInsightsLabel={aiInsightsLabel || undefined}
          />
        )
      default:
        return null
    }
  }

  return (
    <Layout currentTab={currentTab} onTabChange={setCurrentTab}>
      {renderContent()}
    </Layout>
  )
}

export default App
