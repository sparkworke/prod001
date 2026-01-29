-- Create tables for the Company Panel & Workforce Management System

-- 1. Profiles (extending Supabase Auth users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  avatar_url text,
  updated_at timestamp with time zone default now()
);

-- 2. Companies
create table companies (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  company_id text unique not null, -- e.g., "SPARK-001"
  owner_id uuid references auth.users not null,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 3. Company Memberships
create type user_role as enum ('OWNER', 'MANAGER', 'ADMIN', 'DEVELOPER', 'DESIGNER', 'SALES', 'EMPLOYEE');

create table company_members (
  id uuid default gen_random_uuid() primary key,
  company_id uuid references companies on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  role user_role default 'EMPLOYEE',
  internal_username text,
  internal_password text, -- hashed
  is_approved boolean default false,
  joined_at timestamp with time zone default now(),
  unique(company_id, user_id),
  unique(company_id, internal_username)
);

-- 4. Projects
create table projects (
  id uuid default gen_random_uuid() primary key,
  company_id uuid references companies on delete cascade not null,
  name text not null,
  description text,
  total_value decimal default 0,
  client_paid decimal default 0,
  status text default 'ACTIVE',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 5. Tasks
create table tasks (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references projects on delete cascade not null,
  title text not null,
  description text,
  status text default 'PENDING',
  deadline timestamp with time zone,
  assignee_id uuid references auth.users,
  creator_id uuid references auth.users,
  employee_commission decimal default 0,
  manager_commission decimal default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 6. Activity Logs
create table activity_logs (
  id uuid default gen_random_uuid() primary key,
  task_id uuid references tasks on delete cascade not null,
  user_id uuid references auth.users not null,
  action text not null,
  details text,
  created_at timestamp with time zone default now()
);

-- RLS Policies (Basic Structure)
alter table profiles enable row level security;
alter table companies enable row level security;
alter table company_members enable row level security;
alter table projects enable row level security;
alter table tasks enable row level security;
alter table activity_logs enable row level security;

-- Example policy: Users can view their own profile
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

-- Example policy: Members can view their company's projects
-- (Complex policies will be added during implementation)
