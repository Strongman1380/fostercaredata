# Database Setup - Step by Step

## Quick Setup (3 Steps)

### Step 1: Create the Table

1. Go to **Supabase Dashboard**: https://supabase.com
2. Select your project
3. Click **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy the entire contents of this file:
   ```
   supabase/migrations/001_create_monthly_metrics.sql
   ```
6. Paste into the SQL Editor
7. Click **Run** (bottom right)
8. You should see: "Success. No rows returned"

### Step 2: Load Your 2025 Data (Optional)

1. Still in **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of this file:
   ```
   supabase/migrations/002_seed_2025_data.sql
   ```
4. Paste into the SQL Editor
5. Click **Run**
6. You should see: "Success. 7 rows affected"

### Step 3: Verify

1. Click **Table Editor** (left sidebar)
2. Find the `monthly_metrics` table
3. You should see 7 rows for 2025 (January - July)

**Done!** ✅

## Alternative: Use the UI

If SQL doesn't work, you can skip Step 2 and just:
1. Start the app: `npm run dev`
2. Go to "Data Entry" tab
3. Type in your numbers
4. They autosave!

## Troubleshooting

### Error: "relation already exists"
- The table already exists - you're good!
- Skip to Step 2 to load data

### Error: "function update_updated_at_column() already exists"
- The function already exists - you're good!
- The migration worked previously

### Error: "permission denied"
- Check you're logged into the correct Supabase project
- Verify you're the project owner

### Error: "syntax error"
- Make sure you copied the ENTIRE SQL file
- Don't modify the SQL
- Try copying again

### Can't see the table
- Click the refresh icon in Table Editor
- Or go back to SQL Editor and run: `SELECT * FROM monthly_metrics;`

## What Just Happened?

### Step 1 Created:
- `monthly_metrics` table with all the columns you need
- Indexes for fast queries
- Row Level Security (RLS) policies for access control
- Automatic `updated_at` timestamp

### Step 2 Inserted:
- 7 rows of data from your CSV
- January through July 2025
- All the placement counts and outcomes

## Next Steps

1. **Start the app**: `npm run dev`
2. **Open**: http://localhost:5174
3. **Go to Data Entry tab**
4. **See your data** in the grid!
5. **Add more months** by typing into August-December columns

## Need Help?

If SQL migration doesn't work:
1. Just use the UI to enter data manually
2. The autosave makes it fast and easy
3. It's just like using Excel!

The grid will create database records automatically as you type.
