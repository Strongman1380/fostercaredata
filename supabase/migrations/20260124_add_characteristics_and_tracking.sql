-- Add characteristics fields to children table
ALTER TABLE children ADD COLUMN IF NOT EXISTS is_on_spectrum BOOLEAN DEFAULT FALSE;
ALTER TABLE children ADD COLUMN IF NOT EXISTS has_mental_health_needs BOOLEAN DEFAULT FALSE;

-- Add poverty and household characteristics to adults table
ALTER TABLE adults ADD COLUMN IF NOT EXISTS poverty_level TEXT CHECK (poverty_level IN ('below', 'at', 'above'));
ALTER TABLE adults ADD COLUMN IF NOT EXISTS household_head_type TEXT CHECK (household_head_type IN ('single_mother', 'single_father', 'two_parent', 'other'));

-- Create change events table for tracking mid-month changes
CREATE TABLE IF NOT EXISTS change_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_type TEXT NOT NULL CHECK (event_type IN ('admission', 'discharge', 'adoption', 'guardianship', 'reunification', 'placement_change')),
  event_date DATE NOT NULL,
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  home_id UUID REFERENCES homes(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create index for change events queries
CREATE INDEX IF NOT EXISTS idx_change_events_date ON change_events(event_date);
CREATE INDEX IF NOT EXISTS idx_change_events_child_id ON change_events(child_id);
CREATE INDEX IF NOT EXISTS idx_change_events_type ON change_events(event_type);

-- Enable RLS on change_events
ALTER TABLE change_events ENABLE ROW LEVEL SECURITY;

-- Create policy for change_events
CREATE POLICY "Enable all access for authenticated users" ON change_events FOR ALL USING (true);

-- Trigger for change_events updated_at
CREATE TRIGGER update_change_events_updated_at BEFORE UPDATE ON change_events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON COLUMN children.is_on_spectrum IS 'Indicates if child is on the autism spectrum';
COMMENT ON COLUMN children.has_mental_health_needs IS 'Indicates if child has mental health needs';
COMMENT ON COLUMN adults.poverty_level IS 'Family poverty level: below, at, or above poverty line';
COMMENT ON COLUMN adults.household_head_type IS 'Type of household head: single_mother, single_father, two_parent, or other';
COMMENT ON TABLE change_events IS 'Tracks all mid-month changes (admissions, discharges, adoptions, etc.) with timestamps';
