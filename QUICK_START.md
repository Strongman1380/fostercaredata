# Quick Start Guide - Simplified Monthly Data Entry System

## 🚀 Get Started in 3 Steps

### Step 1: Database Setup (One Time Only)

1. **Open Supabase**
   ```
   https://supabase.com
   → Your Project
   → SQL Editor
   ```

2. **Run Migration**
   - Open `supabase/monthly_metrics_schema.sql`
   - Copy all the SQL
   - Paste into Supabase SQL Editor
   - Click "Run"

3. **Verify**
   - Go to Table Editor in Supabase
   - See `monthly_metrics` table
   - Should have 7 rows (January-July 2025 pre-loaded)

### Step 2: Start the App

```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend (for AI features)
cd server
npm run dev
```

### Step 3: Enter Data!

1. Open http://localhost:5174
2. Click "Data Entry" tab
3. Start typing numbers into the grid
4. Watch them autosave ✅

## 📊 The Grid Explained

### Columns
- **January** through **December**
- Select year from dropdown (top-right)

### Rows

**New Placements:**
- Foster → # of foster placements this month
- Relative → # of relative placements this month
- Kinship → # of kinship placements this month
- **Total** → Auto-calculated

**Left Placement:**
- Reunification → # reunified this month
- Placement Change → # changed placements
- Adoption/Guardianship → # adopted or guardianship this month
- **Total** → Auto-calculated

**End Status:**
- End of Month → Total youth in care at month end

## 🎯 Example Data Entry

**January 2025:**
- Foster: 13
- Relative: 5
- Kinship: 3
- (Total auto-calculates to 21)
- Reunifications: 3
- Placement Changes: 0
- Adoptions/Guardianships: 0
- (Exit total auto-calculates to 3)
- End of Month: 18

Just type these numbers into the cells!

## 📈 Generate Reports

### Monthly Report
1. Click "Reports" tab
2. Select "Report Type: Monthly"
3. Choose month (e.g., "January 2025")
4. Click "AI Insights" for analysis
5. Click "Print" or "Export to Excel"

### Yearly Report
1. Click "Reports" tab
2. Select "Report Type: Yearly"
3. Choose year (e.g., "2025")
4. Click "AI Insights" for annual analysis
5. Click "Export to Excel" for comprehensive data

## 🤖 AI Insights

The AI will analyze your data and provide:
- **Executive Summary**: 2-3 sentence overview
- **Key Findings**: 3-5 important patterns
- **Recommendations**: 2-4 actionable suggestions
- **Trends**: Areas to watch

**Cost**: ~$0.001-0.002 per report (using GPT-4o-mini)

## ✨ Features

### Autosave
- Type a number
- See spinner (saving...)
- See checkmark (saved!)
- No "Save" button needed

### Calculations
- Total rows auto-calculate
- Can't edit calculated fields
- Instant updates

### Year Switching
- Use dropdown to switch years
- Each year has its own data
- Can enter data for multiple years

### Dashboard
- Shows current month overview
- Home counts
- Outcome totals
- AI insights preview

## 📝 Data You Track

From your CSV, you're tracking:

1. **Monthly Placements**
   - Foster, Relative, Kinship

2. **Monthly Outcomes**
   - Reunifications
   - Placement changes
   - Adoptions + Guardianships (combined)

3. **Month-End Snapshot**
   - Total youth in care

**That's it!** Simple, focused, matches your Excel workflow.

## 🎨 Epworth Branding

The app uses your official colors:
- **Navy Blue** #1B3B5E (primary)
- **Golden Orange** #E59323 (accent)
- Official Epworth logo in header

## ❓ Common Questions

### "Can I still track individual children?"
No, the new system focuses on aggregated monthly numbers. It matches your existing CSV/Excel workflow.

### "What about child demographics by age/gender?"
Not tracked in this simplified system. Reports will show zeros for those fields.

### "Can I export my data?"
Yes! Click "Export to Excel" on any report.

### "Does it work offline?"
No, requires internet for Supabase cloud storage and AI features.

### "How do I add data for a new year?"
Just select the year from the dropdown and start entering data!

## 🐛 Troubleshooting

### Grid is empty
- Check console for errors
- Verify `.env` has correct Supabase credentials
- Run database migration (Step 1)

### Can't save data
- Check Supabase connection
- Verify Row Level Security policies
- Check browser console

### AI insights not working
- Ensure backend server is running
- Check `server/.env` has OpenAI API key
- Verify `http://localhost:3001/health` responds

### Logo not showing
- Check `public/epworth-logo.png` exists
- Clear browser cache
- Check browser console for 404

## 📚 More Documentation

- [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) - Detailed migration steps
- [REDESIGN_SUMMARY.md](REDESIGN_SUMMARY.md) - What changed and why
- [YEARLY_REPORTS.md](YEARLY_REPORTS.md) - Annual reporting features
- [BRAND_IMPLEMENTATION.md](BRAND_IMPLEMENTATION.md) - Epworth branding

## 🎉 You're Ready!

1. ✅ Database migrated
2. ✅ Servers running
3. ✅ App open at localhost:5174
4. ✅ Ready to enter data!

Start with the "Data Entry" tab and begin typing your monthly numbers. It's that easy!

---

**Need Help?** Check [MIGRATION_GUIDE.md](MIGRATION_GUIDE.md) for troubleshooting and detailed setup.
