-- Delete all 2025 monthly metrics data for fresh import
-- Run this in Supabase SQL Editor before reimporting your Excel file

-- 1. Delete all existing 2025 data
DELETE FROM monthly_metrics WHERE year = 2025;

-- 2. Verify deletion
SELECT
  COUNT(*) as total_records,
  COUNT(CASE WHEN year = 2025 THEN 1 END) as records_2025
FROM monthly_metrics;

-- Expected result: total_records = 0 or only non-2025 data, records_2025 = 0

-- 3. After running this, go to the "Import Data" tab in your app
--    and import the Excel file: "2025 Monthly Family and Youth Numbers.xlsx"
--    with Year: 2025

-- 4. Verify import success by checking the data
SELECT
  year,
  month,
  foster_homes,
  relative_homes,
  kinship_homes,
  children_under_5,
  children_6_to_12,
  children_13_to_19,
  women_18_plus,
  adoptions_guardianships,
  reunifications
FROM monthly_metrics
WHERE year = 2025
ORDER BY month;

-- Expected: 7 rows (January through July 2025) with all demographic fields populated
