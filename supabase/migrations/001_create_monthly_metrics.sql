-- Create monthly_metrics table
CREATE TABLE IF NOT EXISTS monthly_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),

  -- New placements by type
  foster_homes INTEGER DEFAULT 0,
  relative_homes INTEGER DEFAULT 0,
  kinship_homes INTEGER DEFAULT 0,

  -- Outcomes/Exits
  reunifications INTEGER DEFAULT 0,
  placement_changes INTEGER DEFAULT 0,
  adoptions_guardianships INTEGER DEFAULT 0,

  -- End of month snapshot
  end_of_month_total INTEGER DEFAULT 0,

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Ensure one record per month/year
  UNIQUE(year, month)
);

-- Index for quick lookups
CREATE INDEX IF NOT EXISTS idx_monthly_metrics_year_month ON monthly_metrics(year, month);

-- Enable RLS
ALTER TABLE monthly_metrics ENABLE ROW LEVEL SECURITY;

-- Policy for access (adjust as needed)
DROP POLICY IF EXISTS "Enable all access" ON monthly_metrics;
CREATE POLICY "Enable all access" ON monthly_metrics FOR ALL USING (true);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_monthly_metrics_updated_at ON monthly_metrics;
CREATE TRIGGER update_monthly_metrics_updated_at
  BEFORE UPDATE ON monthly_metrics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
