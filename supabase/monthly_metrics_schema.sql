-- Monthly Metrics Table for Simple Data Entry
-- Replaces individual child/adult/home tracking with aggregated monthly numbers

create table if not exists monthly_metrics (
  id uuid default uuid_generate_v4() primary key,
  year integer not null,
  month integer not null check (month >= 1 and month <= 12),

  -- New placements by type
  foster_homes integer default 0,
  relative_homes integer default 0,
  kinship_homes integer default 0,

  -- Outcomes/Exits
  reunifications integer default 0,
  placement_changes integer default 0,
  adoptions_guardianships integer default 0,

  -- End of month snapshot
  end_of_month_total integer default 0,

  -- Metadata
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,

  -- Ensure one record per month/year
  unique(year, month)
);

-- Index for quick lookups
create index if not exists idx_monthly_metrics_year_month on monthly_metrics(year, month);

-- Enable RLS
alter table monthly_metrics enable row level security;

-- Policy for public access (adjust as needed)
create policy "Enable all access for authenticated users" on monthly_metrics for all using (true);

-- Trigger for updated_at
create trigger update_monthly_metrics_updated_at before update on monthly_metrics
  for each row execute function update_updated_at_column();

-- Seed data from the provided CSV for 2025
insert into monthly_metrics (year, month, foster_homes, relative_homes, kinship_homes, reunifications, placement_changes, adoptions_guardianships, end_of_month_total)
values
  (2025, 1, 13, 5, 3, 3, 0, 0, 18),
  (2025, 2, 14, 3, 4, 0, 0, 0, 21),
  (2025, 3, 15, 3, 3, 0, 0, 0, 21),
  (2025, 4, 22, 3, 3, 3, 0, 0, 25),
  (2025, 5, 19, 7, 2, 1, 4, 0, 23),
  (2025, 6, 10, 10, 2, 0, 0, 1, 21),
  (2025, 7, 12, 10, 2, 2, 0, 3, 19)
on conflict (year, month) do nothing;
