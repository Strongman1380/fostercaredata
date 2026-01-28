-- Add demographic fields to monthly_metrics table

-- Children demographics by age group
ALTER TABLE monthly_metrics ADD COLUMN IF NOT EXISTS children_under_5 INTEGER DEFAULT 0;
ALTER TABLE monthly_metrics ADD COLUMN IF NOT EXISTS children_6_to_12 INTEGER DEFAULT 0;
ALTER TABLE monthly_metrics ADD COLUMN IF NOT EXISTS children_13_to_19 INTEGER DEFAULT 0;

-- Adult demographics
ALTER TABLE monthly_metrics ADD COLUMN IF NOT EXISTS foster_mothers_with_young_children INTEGER DEFAULT 0;
ALTER TABLE monthly_metrics ADD COLUMN IF NOT EXISTS women_18_plus INTEGER DEFAULT 0;
ALTER TABLE monthly_metrics ADD COLUMN IF NOT EXISTS single_mother_head_of_household INTEGER DEFAULT 0;
ALTER TABLE monthly_metrics ADD COLUMN IF NOT EXISTS single_father_head_of_household INTEGER DEFAULT 0;

-- Comments for documentation
COMMENT ON COLUMN monthly_metrics.children_under_5 IS 'Number of children age 5 and under';
COMMENT ON COLUMN monthly_metrics.children_6_to_12 IS 'Number of children ages 6 to 12';
COMMENT ON COLUMN monthly_metrics.children_13_to_19 IS 'Number of children ages 13 to 19';
COMMENT ON COLUMN monthly_metrics.foster_mothers_with_young_children IS 'Number of foster mothers with young children';
COMMENT ON COLUMN monthly_metrics.women_18_plus IS 'Number of women 18 and older';
COMMENT ON COLUMN monthly_metrics.single_mother_head_of_household IS 'Number of single mother heads of household';
COMMENT ON COLUMN monthly_metrics.single_father_head_of_household IS 'Number of single father heads of household';
