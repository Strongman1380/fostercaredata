-- Diagnostic script to verify import success
-- Run this in Supabase SQL Editor after import

-- 1. Check total records for 2025
SELECT COUNT(*) as total_2025_records
FROM monthly_metrics
WHERE year = 2025;

-- Expected: 7 records (January through July)

-- 2. Check detailed monthly data
SELECT
  month,
  -- Home counts
  foster_homes,
  relative_homes,
  kinship_homes,
  foster_homes + relative_homes + kinship_homes as total_homes,
  -- Children counts
  children_under_5,
  children_6_to_12,
  children_13_to_19,
  children_under_5 + children_6_to_12 + children_13_to_19 as total_children,
  -- Adult counts
  women_18_plus,
  foster_mothers_with_young_children,
  single_mother_head_of_household,
  single_father_head_of_household,
  -- Outcomes
  adoptions_guardianships,
  reunifications,
  placement_changes
FROM monthly_metrics
WHERE year = 2025
ORDER BY month;

-- Expected results for cumulative (sum of all months):
-- Total Homes: 165 (Foster: 105, Kinship: 19, Relative: 41)
-- Total Children: 149 (Under 5: 41, 6-12: 44, 13-19: 64)
-- Women 18+: 68

-- 3. Calculate cumulative totals (should match dashboard)
SELECT
  SUM(foster_homes) as cumulative_foster,
  SUM(relative_homes) as cumulative_relative,
  SUM(kinship_homes) as cumulative_kinship,
  SUM(foster_homes + relative_homes + kinship_homes) as cumulative_total_homes,
  SUM(children_under_5) as cumulative_children_under_5,
  SUM(children_6_to_12) as cumulative_children_6_to_12,
  SUM(children_13_to_19) as cumulative_children_13_to_19,
  SUM(children_under_5 + children_6_to_12 + children_13_to_19) as cumulative_total_children,
  SUM(women_18_plus) as cumulative_women_18_plus
FROM monthly_metrics
WHERE year = 2025;

-- 4. Check if any fields are null (should all be NOT NULL or 0)
SELECT
  month,
  CASE WHEN foster_homes IS NULL THEN 'NULL' ELSE 'OK' END as foster_check,
  CASE WHEN children_under_5 IS NULL THEN 'NULL' ELSE 'OK' END as children_check,
  CASE WHEN women_18_plus IS NULL THEN 'NULL' ELSE 'OK' END as women_check
FROM monthly_metrics
WHERE year = 2025
ORDER BY month;
