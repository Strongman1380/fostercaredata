-- Epworth Family Resources - Foster Care Data Tracker
-- Database Schema for Supabase

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Homes table (foster, kinship, relative homes)
create table homes (
  id uuid default uuid_generate_v4() primary key,
  home_name text not null,
  home_type text not null check (home_type in ('foster', 'kinship', 'relative')),
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Children table
create table children (
  id uuid default uuid_generate_v4() primary key,
  first_name text not null,
  last_name text not null,
  date_of_birth date not null,
  gender text not null check (gender in ('male', 'female')),
  entry_date date not null,
  exit_date date,
  placement_type text not null check (placement_type in ('foster', 'kinship', 'relative')),
  home_id uuid references homes(id) on delete set null,
  outcome text check (outcome in ('adoption', 'guardianship', 'reunification')),
  outcome_date date,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Adults table
create table adults (
  id uuid default uuid_generate_v4() primary key,
  first_name text not null,
  last_name text not null,
  date_of_birth date not null,
  gender text not null check (gender in ('male', 'female')),
  is_foster_mother_with_young_children boolean default false,
  is_single_head_of_household boolean default false,
  is_below_poverty_level boolean default false,
  home_id uuid references homes(id) on delete set null,
  entry_date date not null,
  exit_date date,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Monthly snapshots table (for historical data)
create table monthly_snapshots (
  id uuid default uuid_generate_v4() primary key,
  snapshot_month date not null,
  data jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(snapshot_month)
);

-- Create indexes for common queries
create index idx_children_entry_date on children(entry_date);
create index idx_children_exit_date on children(exit_date);
create index idx_children_home_id on children(home_id);
create index idx_adults_entry_date on adults(entry_date);
create index idx_adults_exit_date on adults(exit_date);
create index idx_adults_home_id on adults(home_id);
create index idx_homes_type on homes(home_type);
create index idx_homes_active on homes(is_active);

-- Enable Row Level Security (RLS) - adjust policies based on your auth needs
alter table homes enable row level security;
alter table children enable row level security;
alter table adults enable row level security;
alter table monthly_snapshots enable row level security;

-- Create policies for public access (adjust as needed for your auth setup)
create policy "Enable all access for authenticated users" on homes for all using (true);
create policy "Enable all access for authenticated users" on children for all using (true);
create policy "Enable all access for authenticated users" on adults for all using (true);
create policy "Enable all access for authenticated users" on monthly_snapshots for all using (true);

-- Function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Triggers for updated_at
create trigger update_homes_updated_at before update on homes
  for each row execute function update_updated_at_column();

create trigger update_children_updated_at before update on children
  for each row execute function update_updated_at_column();

create trigger update_adults_updated_at before update on adults
  for each row execute function update_updated_at_column();
