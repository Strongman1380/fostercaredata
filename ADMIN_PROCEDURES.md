# Administrative Procedures Integration

This document outlines how administrative procedures and deadlines have been integrated into the Foster Care Data Tracker.

## Features Implemented

### 1. AI Context Integration ✅

**File Modified:** `server/server.js` (lines 54-58)

The AI system prompt now includes administrative procedures context:

```javascript
ADMINISTRATIVE PROCEDURES:
- Documentation must be completed in a timely manner (not after two weeks)
- Timesheets/invoices due every Saturday or latest Sunday for PayCheck Flex processing
- Staff documentation is critical for completing accurate monthly reports
- Delays in documentation impact the entire reporting and compliance process
```

**Impact:**
- AI-generated insights will now consider documentation completeness
- Recommendations may reference the importance of timely documentation
- Reports can note data quality issues related to documentation delays

### 2. Monthly Report Reminder ✅

**File Modified:** `src/components/reports/MonthlyReport.tsx`

**Features:**
- Documentation reminder card displayed on Reports page
- Yellow-themed alert box (positioned above AI insights)
- Key reminders:
  - Keep client notes and home visit documentation current
  - Complete documentation within the same week
  - Submit timesheets/invoices by Sunday
  - Warning about delayed monthly reports

**Visibility:** Always visible when viewing monthly reports (marked `no-print` so it won't appear in printed PDFs)

## User Experience

### For Staff Members:
1. **Reports Page**: Documentation reminder appears at the top when generating monthly reports
2. **AI Insights**: May receive recommendations related to documentation quality and completeness

### For Administrators:
1. Clear communication of documentation expectations via report reminder
2. AI-generated insights that account for documentation workflow and timing

## Technical Details

### Color Coding:
- **Orange** = Timesheet/Invoice deadlines (urgent, payroll-related)
- **Blue** = Documentation requirements (compliance-related)
- **Yellow** = Reminders/Warnings (informational)

### Print Behavior:
- Monthly report reminder does not print (marked `no-print`)
- Only the actual metrics and AI insights print

### Server Changes:
- Backend server restarted to load updated AI prompt
- No changes to API endpoints or response format
- Backward compatible with existing reports

## Implementation Date
January 23, 2026

## Files Changed
```
src/
└── components/
    └── reports/MonthlyReport.tsx (modified)

server/
└── server.js (modified)
```

## Testing Recommendations
1. Go to Reports tab and confirm documentation reminder appears
2. Generate AI insights and check if recommendations reference documentation
3. Print a report and verify reminder card doesn't appear in printout

## Future Enhancements (Optional)
- Add due date countdown timer for Sunday deadline
- Email/notification system for approaching deadlines
- Documentation completion tracking
- Staff-specific reminders based on their documentation status
