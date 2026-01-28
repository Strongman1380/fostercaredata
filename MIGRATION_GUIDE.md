# Migration Guide: Simplified Monthly Data Entry System

## Overview

The Foster Care Data Tracker has been redesigned to use a simplified monthly data entry system. Instead of tracking individual children, adults, and homes, the new system uses an Excel-like grid to enter aggregated monthly numbers.

## What Changed?

### Old System ❌
- Individual child records (name, DOB, gender, entry/exit dates)
- Individual adult records (demographics, household info)
- Individual home records (foster, kinship, relative)
- Complex metrics calculation from individual records

### New System ✅
- Simple monthly grid with aggregated numbers
- Excel-like interface for quick data entry
- Autosave on every cell change
- Focus on placement counts and outcomes
- Same powerful reporting and AI insights

## Data Migration Required

### Step 1: Run SQL Migration

1. **Open Supabase Dashboard**
   - Go to https://supabase.com
   - Open your project
   - Navigate to SQL Editor

2. **Run the Migration**
   - Copy the contents of `supabase/monthly_metrics_schema.sql`
   - Paste into the SQL Editor
   - Click "Run"

3. **Verify Tables**
   - Go to Table Editor
   - You should see the new `monthly_metrics` table
   - It will be pre-populated with 2025 data from your CSV

### Step 2: (Optional) Export Old Data

If you had data in the old system:

```sql
-- Export children data
SELECT * FROM children;

-- Export adults data
SELECT * FROM adults;

-- Export homes data
SELECT * FROM homes;
```

Save these exports as CSV files for your records.

## New Data Structure

### Monthly Metrics Table

| Field | Type | Description |
|-------|------|-------------|
| year | integer | Year (e.g., 2025) |
| month | integer | Month (1-12) |
| foster_homes | integer | Foster placements this month |
| relative_homes | integer | Relative placements this month |
| kinship_homes | integer | Kinship placements this month |
| reunifications | integer | Reunifications this month |
| placement_changes | integer | Placement changes this month |
| adoptions_guardianships | integer | Adoptions + Guardianships this month |
| end_of_month_total | integer | Total youth at month end |

## Using the New System

### 1. Data Entry Tab

- **Grid Interface**: Excel-like spreadsheet
- **Columns**: January through December
- **Rows**:
  - Foster, Relative, Kinship (placements)
  - Total (auto-calculated)
  - Reunification, Placement Change, Adoption/Guardianship (outcomes)
  - End of Month (total youth)

### 2. Autosave

- Type a number in any cell
- Saving indicator (spinner) appears
- Checkmark confirms save
- No "Save" button needed!

### 3. Year Selection

- Dropdown at top-right
- Switch between years (2015-2025)
- Each year has its own 12-month grid

### 4. Reports

- Same Monthly/Yearly reports
- AI insights still available
- Print and Excel export unchanged

## Features Removed

The following features from the old system are **no longer available**:

### Individual Tracking
- ❌ Individual child records
- ❌ Individual adult records
- ❌ Individual home records
- ❌ Child demographics by age/gender
- ❌ Adult demographics

### Why?
The simplified system focuses on what you actually need: **aggregated monthly numbers** for reporting and grant applications, not detailed individual tracking.

## Features Retained

✅ **Dashboard**: Overview of current month
✅ **Monthly Reports**: Generate reports for any month
✅ **Yearly Reports**: Generate annual summaries
✅ **AI Insights**: GPT-4o-mini analysis
✅ **Excel Export**: Download reports as spreadsheets
✅ **Print Reports**: PDF-ready printing
✅ **Epworth Branding**: Navy & gold color scheme

## Simplified Metrics

The new system tracks these metrics:

### Home Counts
- Foster homes (placements)
- Relative homes (placements)
- Kinship homes (placements)
- Total homes

### Outcomes
- Reunifications
- Placement changes
- Adoptions/Guardianships combined
- Total youth at month end

### Not Tracked (Placeholders)
- Individual child demographics (age/gender breakdowns)
- Individual adult demographics
- Detailed household information

**Note**: Reports will show zeros for demographics fields. This is expected in the simplified system.

## Benefits of New System

1. **Faster Data Entry**: Type numbers directly into grid
2. **No Complex Forms**: No individual record forms
3. **Autosave**: Never lose work
4. **Excel-Like**: Familiar spreadsheet interface
5. **Same Reports**: All reporting features preserved
6. **Easier Maintenance**: Less complex codebase

## Troubleshooting

### "Table doesn't exist" error
- Run the SQL migration from Step 1 above
- Refresh the page

### Data not saving
- Check browser console for errors
- Verify Supabase connection in `.env`
- Check Row Level Security policies

### Logo not showing
- Verify `public/epworth-logo.png` exists
- Check browser console for 404 errors

### Reports showing zeros
- Normal for child/adult demographics
- The simplified system only tracks placement counts
- Home counts and outcomes will show correct values

## Rollback (If Needed)

If you need to revert to the old system:

1. The old code is still in git history
2. Run `git log` to find the commit before migration
3. Run `git checkout <commit-hash>`
4. Reinstall dependencies: `npm install`

**Note**: You'll lose the new monthly_metrics data if you rollback.

## Questions?

The new system is designed to match your existing workflow (CSV/Excel) while adding:
- Cloud storage (Supabase)
- Autosave
- AI insights
- Professional reports

If you have questions or need the old system back, let me know!
