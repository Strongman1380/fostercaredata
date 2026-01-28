# Yearly Reports Feature

## Overview
The Foster Care Data Tracker now supports both **Monthly** and **Yearly** reports. This allows you to generate comprehensive annual evaluations alongside the existing monthly reports.

## How It Works

### Report Types

#### Monthly Reports
- Analyze data for a single month (e.g., "January 2025")
- Metrics calculated from the 1st through the last day of the selected month
- Outcomes (adoptions, guardianships, reunifications) counted within that month
- AI insights focused on monthly performance

#### Yearly Reports
- Analyze data for an entire year (e.g., "2025")
- Metrics calculated from **January 1st through December 31st** of the selected year
- Outcomes counted across all 12 months
- AI insights focused on annual trends, patterns, and strategic planning

## Using the Feature

### Selecting Report Type

1. **Navigate to Reports Tab**
2. **Choose Report Type:**
   - Select "Monthly" for month-by-month analysis
   - Select "Yearly" for full-year analysis

3. **Select Date:**
   - **Monthly**: Choose month and year (e.g., "January 2025")
   - **Yearly**: Choose year only (e.g., "2025")

### Date Selection

**Monthly Reports:**
- Uses a month picker (dropdown showing "January 2025", "February 2025", etc.)
- Data range: 1st of the month through last day of the month

**Yearly Reports:**
- Uses a year input (number field: 2020, 2021, 2022, etc.)
- Data range: January 1st through December 31st
- Year range: 2000 - Current Year

## Metrics Calculation

### Monthly Reports
```
Start Date: First day of selected month (e.g., January 1, 2025)
End Date: Last day of selected month (e.g., January 31, 2025)
Active Children: Entered care on/before end date, not exited before end date
Active Adults: Same logic as children
Outcomes: Only those with outcome_date within the month
```

### Yearly Reports
```
Start Date: January 1st of selected year (e.g., January 1, 2025)
End Date: December 31st of selected year (e.g., December 31, 2025)
Active Children: Entered care on/before Dec 31, not exited before Dec 31
Active Adults: Same logic as children
Outcomes: All outcomes with outcome_date within the full year
```

## AI Insights Differences

### Monthly AI Insights
- **Executive Summary**: 2-3 sentences
- **Key Findings**: 3-5 findings
- **Recommendations**: 2-4 actionable items
- **Trends**: Focus on monthly patterns and immediate concerns

### Yearly AI Insights
- **Executive Summary**: 3-4 sentences (more comprehensive)
- **Key Findings**: 5-7 findings (includes year-over-year trends)
- **Recommendations**: 4-6 actionable items (strategic, long-term)
- **Trends**: Annual patterns, strategic planning for next year

## Report Titles

- **Monthly**: "Foster Care Monthly Report - [Month Year]"
- **Yearly**: "Foster Care Annual Report - [Year]"

## Export Filenames

- **Monthly**: `FosterCareReport_2025_01.xlsx` (Year_Month)
- **Yearly**: `FosterCareReport_2025_Annual.xlsx` (Year_Annual)

## Use Cases

### When to Use Monthly Reports
- Regular monthly tracking
- Recent month performance
- Short-term trend analysis
- Month-to-month comparisons
- Quick snapshots

### When to Use Yearly Reports
- Annual grant applications
- End-of-year summaries
- Fiscal year reporting
- Strategic planning
- Board presentations
- Stakeholder annual updates
- Long-term trend analysis

## Example Scenarios

### Scenario 1: Monthly Check-In
```
Report Type: Monthly
Date: January 2025
Result: Analysis of January 1-31, 2025
Use: Review current month's performance
```

### Scenario 2: Annual Grant Application
```
Report Type: Yearly
Date: 2024
Result: Analysis of January 1 - December 31, 2024
Use: Submit comprehensive annual data to funders
```

### Scenario 3: Quarterly Review
```
Generate 3 monthly reports:
- October 2024 (Monthly)
- November 2024 (Monthly)
- December 2024 (Monthly)

Then generate:
- 2024 (Yearly) for year-end summary
```

## Technical Details

### Date Storage
- The app stores a single `reportDate` state
- For monthly: Uses month and year from reportDate
- For yearly: Uses only year from reportDate (sets to January 1st)

### Metrics Hook
The `useMetrics` hook receives:
```typescript
{
  startDate: Monthly ? First of month : January 1st
  endDate: Monthly ? Last of month : December 31st
  asOfDate: Same as endDate
}
```

### AI Backend
When generating insights:
- `month = 0` signals yearly report
- `month = 1-12` signals monthly report
- Backend adjusts prompt length and detail level accordingly

## Print & Export

Both report types:
- Print to PDF with appropriate title
- Export to Excel with descriptive filename
- Include all 20 metrics
- Show AI insights if generated
- Hide documentation reminders in print view

## Best Practices

1. **Generate monthly reports regularly** - Track month-to-month progress
2. **Generate yearly reports at year-end** - Comprehensive annual summaries
3. **Compare yearly trends** - Generate reports for multiple years (2023, 2024, 2025)
4. **Export for records** - Save both PDF and Excel versions
5. **Share with stakeholders** - Use yearly reports for board meetings
6. **Submit to funders** - Yearly reports perfect for grant applications

## Notes

- Switching between report types clears AI insights (must regenerate)
- Changing dates clears AI insights (must regenerate)
- Dashboard always shows current month metrics (not affected by report type)
- Historical data is preserved - you can generate reports for past years

## Implementation Date
January 23, 2026

## Files Modified
```
src/
├── App.tsx (report type state and metrics calculation)
└── components/
    └── reports/MonthlyReport.tsx (UI controls and labels)

server/
└── server.js (yearly report detection and prompt adjustment)
```
