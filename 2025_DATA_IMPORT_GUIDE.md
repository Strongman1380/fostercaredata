# 2025 Monthly Data Import Guide

This guide explains how to import your 2025 monthly family and youth data into the Foster Care Data Management System.

## Data Summary

The import includes all 12 months of 2025 with the following metrics for each month:

- **Children Demographics**: Age groups (Under 5, 6-12, 13-19)
- **Adult Demographics**: Foster mothers with young children, Women 18+, Single parent households
- **Home Counts**: Foster, Kinship, and Relative homes
- **Outcomes**: Reunifications, Adoptions/Guardianships, Placement changes
- **Service Areas**: ESA, SESA, WSA, NSA, CSA children counts
- **Poverty Level**: People below poverty level

## Import Methods

You have **three** options to import this data:

### Option 1: Browser Console (Easiest & Recommended)

This is the simplest method and works directly in your browser.

1. **Start your application**
   ```bash
   npm run dev
   ```

2. **Open your app in browser** (usually `http://localhost:5173`)

3. **Open browser console**
   - Chrome/Edge: Press `F12` or `Ctrl+Shift+J` (Windows) / `Cmd+Option+J` (Mac)
   - Firefox: Press `F12` or `Ctrl+Shift+K` (Windows) / `Cmd+Option+K` (Mac)

4. **Copy and paste the import script**
   - Open the file: `browser_import_2025.js`
   - Copy the entire contents (Ctrl+A, Ctrl+C)
   - Paste into the browser console (Ctrl+V)
   - Press Enter

5. **Wait for completion**
   - You'll see progress messages for each month
   - When done, you'll see: "✅ Successfully imported: 12 months"

6. **Refresh the page** to see your data in the dashboard

---

### Option 2: SQL Direct Insert (For Database Access)

If you have direct access to your Supabase database:

1. **Open Supabase Dashboard**
   - Go to your project at [supabase.com](https://supabase.com)
   - Navigate to SQL Editor

2. **Copy the SQL statements**
   - Open `migrate_2025_data.ts`
   - Scroll to the bottom where you see the SQL INSERT statements
   - Copy everything between the `/*` and `*/` markers

3. **Execute in SQL Editor**
   - Paste the SQL into the Supabase SQL Editor
   - Click "Run"

4. **Verify**
   - Run: `SELECT * FROM monthly_metrics WHERE year = 2025 ORDER BY month;`
   - You should see all 12 months

---

### Option 3: TypeScript Migration Script (For Developers)

If you want to run the migration as a standalone script:

1. **Install dependencies** (if not already installed)
   ```bash
   npm install
   ```

2. **Set environment variables**
   - Make sure your `.env` file has:
     ```
     VITE_SUPABASE_URL=your-supabase-url
     VITE_SUPABASE_ANON_KEY=your-anon-key
     ```

3. **Run the migration**
   ```bash
   npx tsx migrate_2025_data.ts
   ```

4. **Check output**
   - You'll see progress for each month
   - Final summary: "✅ Success: 12"

---

## Using the Monthly Metrics Editor (Alternative Manual Entry)

If you prefer to enter data manually through the UI:

1. **Navigate to "Monthly Editor" tab** in your application

2. **Select month and year**
   - Year: 2025
   - Month: January (or any month you want to start with)

3. **Use +/- buttons** to adjust each metric:
   - Children Under 5: 7
   - Children 6-12: 4
   - Children 13-19: 10
   - Foster Homes: 13
   - Relative Homes: 5
   - Kinship Homes: 3
   - ... (and all other fields)

4. **Click "Save Changes"**

5. **Repeat for all 12 months**

This method is more time-consuming but gives you full control and visibility of what's being entered.

---

## Data Verification

After importing, verify your data:

1. **Check Dashboard**
   - Go to "Dashboard" tab
   - You should see current month metrics

2. **View Data Entry Grid**
   - Go to "Data Entry" tab
   - Select year: 2025
   - Verify all months have data

3. **Generate Reports**
   - Go to "Reports" tab
   - Select year: 2025
   - Review monthly and yearly reports

---

## Troubleshooting

### "Supabase client not found" error
- Make sure you're running the browser script on your actual app page
- Don't run it on this documentation page

### Import shows errors
- Check your Supabase connection in `.env` file
- Verify table permissions in Supabase
- Check browser console for detailed error messages

### Some months show zero values
- This is expected for August-December where some metrics weren't provided
- You can manually update these later using the Monthly Editor

### Data doesn't appear after import
- Refresh your browser (F5 or Ctrl+R)
- Clear cache if needed (Ctrl+Shift+R)
- Check that you're viewing year 2025 in the filters

---

## Monthly Data Summary

Here's what gets imported for each month:

| Month | Children | Homes (F/R/K) | Outcomes | Service Areas |
|-------|----------|---------------|----------|---------------|
| Jan   | 21       | 13/5/3        | 3/0/0    | Full data     |
| Feb   | 18       | 14/3/4        | 0/0/0    | Full data     |
| Mar   | 20       | 15/3/3        | 0/0/0    | Full data     |
| Apr   | 21       | 22/3/3        | 3/0/0    | Full data     |
| May   | 25       | 19/7/2        | 1/0/4    | Full data     |
| Jun   | 23       | 10/10/2       | 0/1/0    | Full data     |
| Jul   | 24       | 12/10/2       | 2/3/0    | Full data     |
| Aug   | 18       | 0/0/0*        | 0/0/0    | Partial data  |
| Sep   | 13       | 0/0/0*        | 0/0/0    | Partial data  |
| Oct   | 17       | 0/0/0*        | 0/0/0    | Partial data  |
| Nov   | 20       | 0/0/0*        | 0/0/0    | Partial data  |
| Dec   | 20       | 0/0/0*        | 0/0/0    | Partial data  |

\* Placement data not available for these months - can be updated later

---

## Next Steps After Import

1. **Review and Complete Data**
   - Update any missing values for Aug-Dec
   - Add any notes or corrections needed

2. **Generate Reports**
   - Create monthly reports for stakeholders
   - Use AI insights for trend analysis

3. **Set Up Regular Updates**
   - Plan monthly data entry workflow
   - Train staff on using the Monthly Editor

4. **Backup Your Data**
   - Export data regularly
   - Keep backups of your Supabase database

---

## Questions or Issues?

If you encounter any problems:

1. Check the browser console for error messages (F12)
2. Verify your Supabase connection is working
3. Make sure you have the necessary permissions in Supabase
4. Review the application logs for detailed error information

---

**Happy importing! 🚀**

*All data has been carefully mapped from your Excel sheets to match the Foster Care Data Management System schema.*
