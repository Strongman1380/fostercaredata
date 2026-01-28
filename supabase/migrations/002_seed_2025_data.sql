-- Seed 2025 data from CSV
-- This inserts the data from your 2025_monthly_family_youth_numbers.csv

INSERT INTO monthly_metrics (year, month, foster_homes, relative_homes, kinship_homes, reunifications, placement_changes, adoptions_guardianships, end_of_month_total)
VALUES
  (2025, 1, 13, 5, 3, 3, 0, 0, 18),
  (2025, 2, 14, 3, 4, 0, 0, 0, 21),
  (2025, 3, 15, 3, 3, 0, 0, 0, 21),
  (2025, 4, 22, 3, 3, 3, 0, 0, 25),
  (2025, 5, 19, 7, 2, 1, 4, 0, 23),
  (2025, 6, 10, 10, 2, 0, 0, 1, 21),
  (2025, 7, 12, 10, 2, 2, 0, 3, 19)
ON CONFLICT (year, month) DO UPDATE SET
  foster_homes = EXCLUDED.foster_homes,
  relative_homes = EXCLUDED.relative_homes,
  kinship_homes = EXCLUDED.kinship_homes,
  reunifications = EXCLUDED.reunifications,
  placement_changes = EXCLUDED.placement_changes,
  adoptions_guardianships = EXCLUDED.adoptions_guardianships,
  end_of_month_total = EXCLUDED.end_of_month_total;
